import "server-only";

import { getBaseSquad } from "@/lib/elenco/data";
import { findClub } from "../clubs";
import { COMPETITION_LIST, LEAGUES } from "../competitions";
import {
  formatMatchDay,
  getLastResult,
  getNextFixture,
  isBotafogo,
  kickoffLine,
  nextEdition,
  standingsNote,
  statusNote,
} from "../fixture";
import type { SquadPlayer } from "../lineup";
import { SAMPLE_DATA_ALLOWED } from "../mode";
import type { Fixture } from "../types";
import { apiGet, apiStatus } from "./client";
import { apiFixtures, apiLineup, apiLive, apiSquad, apiStandings, loadSeason, today } from "./index";

/**
 * A conferência da API que aparece em /admin/dados: a chave foi aceita? o plano
 * cobre a temporada? o que ela tem do Paraibano, da Série C e das copas? O
 * resultado sai em português, com o que fazer em cada caso, para não precisar
 * abrir o log do servidor.
 *
 * Usa as mesmas consultas (e as mesmas cópias guardadas) das páginas do site.
 */

export interface Check {
  level: "ok" | "aviso" | "erro";
  title: string;
  detail: string;
  /** O que fazer, quando há o que fazer. */
  help?: string;
}

export interface ApiReport {
  checks: Check[];
  fixtures: Fixture[];
  squad: SquadPlayer[];
}

const HOUR = 60 * 60;

/* ------------------------------ Erros da API ------------------------------ */

const PROBLEMS: [pattern: RegExp, detail: string, help: string][] = [
  [
    /\btoken:/,
    "A API recusou a chave.",
    "Copie a chave de novo no painel da API-Football e salve outra vez em API_FOOTBALL_KEY, no servidor.",
  ],
  [/\baccess:/, "A conta na API-Football está bloqueada ou suspensa.", "Veja o aviso no painel da API-Football."],
  [
    /\brequests:/,
    "As consultas de hoje acabaram.",
    "O limite zera às 21h de Brasília. Até lá, o site mostra a última cópia que guardou.",
  ],
  [/\brateLimit:/, "Foram consultas demais no mesmo minuto.", "Espere um minuto e recarregue esta página."],
  [/\bplan:/, "O plano contratado não inclui esta temporada.", "É preciso um plano pago na API-Football."],
  [
    /sem resposta|respondeu|demorou/,
    "A API não respondeu.",
    "Tente de novo em alguns minutos. Enquanto isso, o site mostra a última cópia que guardou.",
  ],
];

function problem(title: string, error: unknown): Check {
  const message = (error as Error).message;
  const known = PROBLEMS.find(([pattern]) => pattern.test(message));
  return known
    ? { level: "erro", title, detail: known[1], help: known[2] }
    : { level: "erro", title, detail: `A API respondeu com um erro: ${message}` };
}

/* ------------------------------- Conferências ----------------------------- */

const list = new Intl.ListFormat("pt-BR");
const count = (n: number, one: string, many: string) => `${n.toLocaleString("pt-BR")} ${n === 1 ? one : many}`;
const brDate = (iso: string) => iso.split("-").reverse().join("/");
const score = (f: Fixture) => `${f.home.name} ${f.homeGoals ?? "?"} × ${f.awayGoals ?? "?"} ${f.away.name}`;

async function checkAccount(): Promise<Check> {
  const title = "Chave e plano";
  try {
    const { plan, active, until, used, limit } = await apiStatus();
    const detail = `Chave aceita. Plano ${plan}, válido até ${brDate(until)}. Hoje: ${used.toLocaleString("pt-BR")} de ${count(limit, "consulta", "consultas")}.`;
    if (!active) return { level: "erro", title, detail, help: "A assinatura venceu: renove no painel da API-Football." };
    if (/free/i.test(plan)) {
      return {
        level: "aviso",
        title,
        detail,
        help: "O plano gratuito não traz a temporada atual e só dá 100 consultas por dia. Para o site funcionar, é preciso um plano pago.",
      };
    }
    if (limit > 0 && used > limit * 0.8) {
      return { level: "aviso", title, detail, help: "O limite do dia está perto do fim: o site passa a renovar os dados com menos frequência." };
    }
    return { level: "ok", title, detail };
  } catch (error) {
    return problem(title, error);
  }
}

function checkFixtures(fixtures: Fixture[], year: number): Check {
  const title = `Jogos do Belo em ${year}`;
  const season = fixtures.filter((f) => f.season === year);
  const next = getNextFixture(fixtures);
  const upcoming = next
    ? `Próximo: ${next.home.name} × ${next.away.name}, ${kickoffLine(next)}.`
    : "Nenhum próximo jogo marcado.";
  if (season.length === 0) {
    return {
      level: "aviso",
      title,
      detail: `A API ainda não publicou jogos do Belo em ${year}. ${upcoming}`,
      help:
        (next ? "" : "O site mostra os últimos resultados e a barra do topo diz “Próximo jogo a definir”. ") +
        "O Paraibano já está pré-cadastrado em lib/football/api/ajustes.ts: com a data de cada jogo, ele aparece " +
        "antes de a API publicar.",
    };
  }
  const byCompetition = Map.groupBy(season, (f) => f.competition.shortName);
  const each = [...byCompetition].map(([name, games]) => `${name} ${games.length}`).join(", ");
  return { level: next ? "ok" : "aviso", title, detail: `${count(season.length, "jogo", "jogos")} (${each}). ${upcoming}` };
}

interface ApiLeagueItem {
  seasons: {
    year: number;
    coverage: {
      fixtures: { events: boolean; lineups: boolean; statistics_fixtures: boolean };
      standings: boolean;
    };
  }[];
}

/** O que a API promete de cada competição: em estaduais costuma faltar alguma coisa. */
async function checkCoverage(title: string, league: number, needsTable: boolean, year: number): Promise<Check> {
  try {
    const [item] = await apiGet<ApiLeagueItem>("/leagues", { id: league }, 6 * HOUR);
    const seasons = item?.seasons ?? [];
    // Em novembro e dezembro a edição seguinte já pode ter aberto: vale a mais nova.
    const season = seasons.filter((s) => s.year >= year).at(-1);
    if (!season) {
      const latest = Math.max(...seasons.map((s) => s.year));
      return {
        level: "aviso",
        title,
        detail: `A API ainda não abriu a edição de ${year}${seasons.length > 0 ? ` (a última é a de ${latest})` : ""}.`,
        help: "Quando ela abrir, os jogos entram no site sozinhos.",
      };
    }
    const { fixtures, standings } = season.coverage;
    const parts: [string, boolean][] = [
      ["lances", fixtures.events],
      ["escalações", fixtures.lineups],
      ["estatísticas", fixtures.statistics_fixtures],
      ...(needsTable ? [["tabela", standings] as [string, boolean]] : []),
    ];
    const has = parts.filter(([, yes]) => yes).map(([name]) => name);
    const lacks = parts.filter(([, yes]) => !yes).map(([name]) => name);
    return {
      level: lacks.length === 0 ? "ok" : "aviso",
      title,
      detail: [
        `Edição de ${season.year}: jogos e placar`,
        has.length > 0 && `, com ${list.format(has)}`,
        lacks.length > 0 && `. Sem ${list.format(lacks)}`,
        ".",
      ]
        .filter(Boolean)
        .join(""),
      help: lacks.length > 0 ? "O site se adapta: o que a API não tem não aparece na página do jogo." : undefined,
    };
  } catch (error) {
    return problem(title, error);
  }
}

async function checkTables(fixtures: Fixture[]): Promise<Check[]> {
  return Promise.all(
    COMPETITION_LIST.map(async ({ id, shortName }): Promise<Check> => {
      const title = `Tabela: ${shortName}`;
      const standings = await apiStandings(id, fixtures);
      const { rows, closed, competition } = standings;
      if (rows.length === 0) {
        return { level: "aviso", title, detail: "Sem tabela por enquanto: a página avisa que ela ainda não saiu." };
      }
      const groups = standings.stages ? ` Mais ${count(standings.stages.length, "grupo", "grupos")} da fase seguinte.` : "";
      const detail = `${count(rows.length, "clube", "clubes")} em ${competition.season}. ${standingsNote(standings)}.${groups}`;
      if (!closed) return { level: "ok", title, detail };
      const next = nextEdition(standings);
      return next
        ? {
            level: "ok",
            title,
            detail: `${detail} A de ${next.season} ${next.verb} ${next.day}.`,
            help: `A tabela de ${next.season} entra sozinha depois da primeira rodada.`,
          }
        : {
            level: "aviso",
            title,
            detail,
            help: "Troca sozinha depois da primeira rodada da nova edição. A data de início entra em SEASON_START, em lib/football/api/ajustes.ts.",
          };
    }),
  );
}

/** O elenco do site é o da página "Elenco" do painel; o da API fica só no relatório. */
async function checkSquad(fromApi: SquadPlayer[]): Promise<Check> {
  const title = "Elenco";
  const { players, source } = await getBaseSquad();
  const listed = players.filter((p) => !p.departed);
  const detail = `O site usa a lista ${source === "painel" ? "da página Elenco do painel" : "de partida"} (${count(listed.length, "jogador", "jogadores")}), e não a da API, que mandou ${fromApi.length.toLocaleString("pt-BR")}.`;
  if (source === "partida") {
    return {
      level: "aviso",
      title,
      detail,
      help: "Para mudar o elenco pelo painel, rode supabase/migrations/0005_squad.sql no SQL Editor do Supabase.",
    };
  }
  if (listed.length < 11) {
    return { level: "aviso", title, detail, help: "O “Monte sua escalação” fica fechado até a lista ter onze jogadores." };
  }
  return { level: "ok", title, detail, help: "O que for confirmado no Mercado da Bola continua valendo por cima." };
}

/** O último jogo mostra, na prática, o que esperar dos próximos. */
async function checkLastMatch(fixtures: Fixture[]): Promise<Check> {
  const title = "Último jogo, de perto";
  const last = getLastResult(fixtures);
  if (!last) return { level: "aviso", title, detail: "Nenhum jogo encerrado para conferir." };
  const [live, lineup] = await Promise.all([apiLive(last), apiLineup(last)]);
  const found = [
    live && live.events.length > 0 && count(live.events.length, "lance", "lances"),
    lineup && `escalação do técnico (${lineup.formation})`,
    live?.stats && "estatísticas",
  ].filter((part) => typeof part === "string");
  return {
    level: found.length === 3 ? "ok" : "aviso",
    title,
    detail: `${score(last)}, ${formatMatchDay(last.kickoff)} (${last.competition.shortName}): ${found.length > 0 ? list.format(found) : "só o placar"}.`,
  };
}

function checkClubs(names: string[]): Check {
  const unknown = [...new Set(names)].filter((name) => !findClub(name)).sort();
  return unknown.length === 0
    ? { level: "ok", title: "Clubes", detail: "Todos os adversários têm nome, sigla, cor e escudo no cadastro do site." }
    : {
        level: "aviso",
        title: "Clubes",
        detail: `Fora do cadastro: ${unknown.join(", ")}.`,
        help: "Aparecem com o escudo da API e uma sigla automática. Para acertar nome, cor e escudo, mande o relatório abaixo.",
      };
}

const SAMPLE_CHECK: Check = SAMPLE_DATA_ALLOWED
  ? {
      level: "aviso",
      title: "Dados de exemplo",
      detail: "Desligados agora, mas voltam se a chave sumir do servidor.",
      help: "Com tudo conferido, mude SAMPLE_DATA_ALLOWED para false em lib/football/mode.ts: sem a chave, o site passa a mostrar telas vazias em vez de jogos inventados.",
    }
  : { level: "ok", title: "Dados de exemplo", detail: "Desligados de vez." };

/** Roda a conferência inteira. Sem chave ou sem plano, para no que impede o resto. */
export async function inspectApi(now = Date.now()): Promise<ApiReport> {
  const { year, month } = today(now);
  const account = await checkAccount();
  if (account.level === "erro") return { checks: [account], fixtures: [], squad: [] };

  const loaded = await loadSeason(year, now).then(
    (items) => ({ items, failure: null }),
    (error) => ({ items: [], failure: problem(`Jogos do Belo em ${year}`, error) }),
  );
  if (loaded.failure) return { checks: [account, loaded.failure], fixtures: [], squad: [] };

  const fixtures = await apiFixtures(now);
  const squad = await apiSquad();
  const [coverage, tables, roster, last] = await Promise.all([
    Promise.all(LEAGUES.map(([apiId, c]) => checkCoverage(c.name, apiId, c.table !== null, year))),
    checkTables(fixtures),
    checkSquad(squad),
    checkLastMatch(fixtures),
  ]);
  const opponents = fixtures.flatMap((f) => [f.home, f.away]).filter((team) => !isBotafogo(team));
  return {
    checks: [
      account,
      checkFixtures(fixtures, year),
      // Em novembro e dezembro, a temporada seguinte já interessa.
      ...(month >= 11 ? [checkFixtures(fixtures, year + 1)] : []),
      ...coverage,
      ...tables,
      roster,
      last,
      checkClubs(opponents.map((team) => team.name)),
      SAMPLE_CHECK,
    ],
    fixtures,
    squad,
  };
}

/* -------------------------------- Relatório ------------------------------- */

/** Tudo em texto simples, para copiar e mandar a quem mexe no código. */
export function reportText({ checks, fixtures, squad }: ApiReport, now = Date.now()): string {
  const MARK = { ok: "[ok]", aviso: "[atenção]", erro: "[erro]" };
  return [
    `Conferência da API-Football, ${new Date(now).toISOString()}`,
    "",
    ...checks.map((c) => `${MARK[c.level]} ${c.title}: ${c.detail}`),
    "",
    `Jogos (${fixtures.length})`,
    ...fixtures.map((f) =>
      [
        f.apiId ?? `à mão ${f.id}`,
        f.kickoff,
        `${f.competition.shortName} ${f.season ?? ""}`.trim(),
        f.round || "sem rodada",
        f.homeGoals === null ? `${f.home.name} × ${f.away.name}` : score(f),
        statusNote(f, now) ?? f.status,
        f.venue || "sem estádio",
      ].join(" | "),
    ),
    "",
    `Elenco na API (${squad.length}): id | camisa | nome | posição`,
    ...squad.map((p) => [p.id, p.number, p.name, p.position].join(" | ")),
  ].join("\n");
}
