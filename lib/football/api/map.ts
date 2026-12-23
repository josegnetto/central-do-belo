/**
 * Conversão das respostas da API-Football para os tipos do site.
 *
 * Funções puras (sem rede, sem cache), testadas à parte. Os componentes nunca
 * veem o formato da API: só `Fixture`, `Standings`, `SquadPlayer`, `LiveState`.
 *
 * Três detalhes da API não estão claros na documentação pública. Em vez de
 * apostar, o código se calibra com os próprios dados:
 * - substituição: quem entrou e quem saiu é decidido por quem estava em campo;
 * - gol contra: o lado é acertado pelo placar oficial do jogo;
 * - sequência de resultados da tabela ("form"): a ordem é descoberta comparando
 *   a linha do Belo com os resultados reais do Belo.
 * O único que não dá para calibrar é o lado das colunas da escalação
 * (`GRID_COLUMN_1_IS_LEFT`): conferir no primeiro jogo real.
 */

import { BOTAFOGO_PB, COMPETITIONS } from "../sample";
import { FORMATIONS, type Line, type PlayerPosition, type SquadPlayer } from "../lineup";
import type { EventType, LivePhase, LiveState, LiveStats, MatchEvent, Side } from "../live";
import type { CompetitionId, Fixture, FormResult, StandingRow, Standings, Team } from "../types";

/** Time do Botafogo-PB na API-Football. */
export const BELO_API_ID = 1197;

/**
 * Na escalação, a coluna 1 de cada fileira é o lado esquerdo do time (de quem
 * olha para o gol adversário)? Se no primeiro jogo real os laterais aparecerem
 * trocados no campo "Do técnico", basta virar para `false`.
 */
export const GRID_COLUMN_1_IS_LEFT = true;

/* ------------------------------ Formato da API ------------------------------ */

export interface ApiTeam {
  id: number;
  name: string;
  logo?: string | null;
}

export interface ApiFixtureItem {
  fixture: {
    id: number;
    date: string;
    venue?: { id?: number | null; name?: string | null; city?: string | null } | null;
    status: { short: string; elapsed?: number | null; extra?: number | null };
  };
  league: { id: number; season: number; round?: string | null };
  teams: { home: ApiTeam; away: ApiTeam };
  goals: { home: number | null; away: number | null };
  events?: ApiEvent[];
  lineups?: ApiLineup[];
  statistics?: ApiTeamStatistics[];
}

export interface ApiEvent {
  time: { elapsed: number | null; extra?: number | null };
  team: { id: number };
  player: { id?: number | null; name?: string | null };
  assist?: { id?: number | null; name?: string | null } | null;
  type: string;
  detail?: string | null;
}

export interface ApiLineupPlayer {
  player: { id: number; name: string; number?: number | null; pos?: string | null; grid?: string | null };
}

export interface ApiLineup {
  team: { id: number };
  formation?: string | null;
  startXI: ApiLineupPlayer[];
  substitutes?: ApiLineupPlayer[];
}

export interface ApiTeamStatistics {
  team: { id: number };
  statistics: { type: string; value: number | string | null }[];
}

export interface ApiStandingRow {
  rank: number;
  team: ApiTeam;
  points: number;
  form?: string | null;
  all: { played: number; win: number; draw: number; lose: number; goals: { for: number; against: number } };
}

export interface ApiStandingsItem {
  league: { id: number; season: number; standings: ApiStandingRow[][] };
}

export interface ApiSquadItem {
  team: { id: number };
  players: { id: number; name: string; number?: number | null; position?: string | null; photo?: string | null }[];
}

/* ---------------------------------- Textos ---------------------------------- */

/** Sem acento, minúsculo, espaço simples: para comparar nomes. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** "Regular Season - 4" → "4ª rodada"; "Semi-finals" → "Semifinal". */
export function roundLabel(round: string | null | undefined): string {
  if (!round) return "";
  const text = round.trim();
  const number = text.match(/-\s*(\d+)\s*$/)?.[1];
  const stage = text.replace(/\s*-\s*\d+\s*$/, "").trim();

  const KNOCKOUT: [RegExp, string][] = [
    [/^final$/i, "Final"],
    [/semi/i, "Semifinal"],
    [/quarter/i, "Quartas de final"],
    [/round of 16|8th finals/i, "Oitavas de final"],
    [/3rd place/i, "Disputa do 3º lugar"],
  ];
  for (const [pattern, label] of KNOCKOUT) if (pattern.test(stage)) return number ? `${label} · jogo ${number}` : label;

  const ordinal = number ? `${number}ª rodada` : "";
  if (/^(regular season|1st phase|first stage|league stage)$/i.test(stage)) return ordinal || text;
  const phase = stage.match(/^(\d)(st|nd|rd|th) (phase|stage)$/i);
  if (phase) return ordinal ? `${phase[1]}ª fase · ${ordinal}` : `${phase[1]}ª fase`;
  const group = stage.match(/^group ([a-z0-9]+)$/i);
  if (group) return ordinal ? `Grupo ${group[1].toUpperCase()} · ${ordinal}` : `Grupo ${group[1].toUpperCase()}`;
  return ordinal || text;
}

/** Nome do estádio como o torcedor fala. */
export function venueLabel(name: string | null | undefined): string {
  if (!name) return "";
  const key = normalize(name);
  const ALIASES: [string, string][] = [
    ["jose americo", "Almeidão"],
    ["almeidao", "Almeidão"],
    ["ernani satiro", "Amigão"],
    ["amigao", "Amigão"],
    ["antonio mariz", "Marizão"],
    ["marizao", "Marizão"],
    ["jose cavalcanti", "José Cavalcanti"],
  ];
  for (const [needle, label] of ALIASES) if (key.includes(needle)) return label;
  // "Estádio Rei Pelé" → "Rei Pelé", mas "Estádio dos Aflitos" fica como está.
  const short = name.replace(/^Est[aá]dio\s+/i, "").trim();
  return /^(d[aoe]s?)\s/i.test(short) ? name.trim() : short;
}

/* ----------------------------------- Times ---------------------------------- */

/** Sigla e cor dos times da região (a API não manda nenhum dos dois). */
const TEAM_META: Record<string, { name?: string; short: string; color: string }> = {
  treze: { short: "TRE", color: "#2b2b2b" },
  campinense: { short: "CAM", color: "#c8102e" },
  sousa: { short: "SOU", color: "#d4a106" },
  csp: { short: "CSP", color: "#1d4ed8" },
  "serra branca": { short: "SBR", color: "#2563eb" },
  "nacional de patos": { short: "NAC", color: "#15803d" },
  "sao paulo crystal": { short: "SPC", color: "#b91c1c" },
  "atletico pb": { name: "Atlético-PB", short: "ATL", color: "#991b1b" },
  "auto esporte": { short: "AUT", color: "#b91c1c" },
  "sport lagoa seca": { short: "SLS", color: "#dc2626" },
  nautico: { short: "NAU", color: "#b91c1c" },
};

function shortFrom(name: string): string {
  const letters = normalize(name).replace(/[^a-z]/g, "");
  return (letters.slice(0, 3) || "???").toUpperCase();
}

export function mapTeam(team: ApiTeam): Team {
  if (team.id === BELO_API_ID) return { ...BOTAFOGO_PB, id: BELO_API_ID };
  const meta = TEAM_META[normalize(team.name)];
  return {
    id: team.id,
    name: meta?.name ?? team.name,
    short: meta?.short ?? shortFrom(team.name),
    color: meta?.color ?? "#3f3f46",
    crest: team.logo ?? undefined,
  };
}

/* ----------------------------------- Jogos ---------------------------------- */

const FINISHED = new Set(["FT", "AET", "PEN", "AWD", "WO"]);

/** A competição do site para uma liga da API (null: liga que o site não cobre). */
export function competitionFor(leagueId: number): CompetitionId | null {
  const found = Object.values(COMPETITIONS).find((c) => c.apiId === leagueId);
  return found?.id ?? null;
}

export function mapFixture(item: ApiFixtureItem): Fixture | null {
  const competition = competitionFor(item.league.id);
  if (!competition) return null;
  const finished = FINISHED.has(item.fixture.status.short);
  return {
    id: item.fixture.id,
    competition,
    season: item.league.season,
    round: roundLabel(item.league.round),
    kickoff: new Date(item.fixture.date).toISOString(),
    venue: venueLabel(item.fixture.venue?.name),
    city: item.fixture.venue?.city ?? "",
    home: mapTeam(item.teams.home),
    away: mapTeam(item.teams.away),
    status: finished ? "finished" : "scheduled",
    homeGoals: finished ? item.goals.home : null,
    awayGoals: finished ? item.goals.away : null,
  };
}

/** Jogos do Belo nas competições do site, sem repetição, em ordem cronológica. */
export function mapFixtures(items: ApiFixtureItem[]): Fixture[] {
  const byId = new Map<number, Fixture>();
  for (const item of items) {
    const fixture = mapFixture(item);
    if (fixture) byId.set(fixture.id, fixture);
  }
  return [...byId.values()].sort((a, b) => a.kickoff.localeCompare(b.kickoff));
}

/* ---------------------------------- Tabela ---------------------------------- */

const FORM_LETTER: Record<string, FormResult> = { W: "V", D: "E", L: "D" };

function parseForm(form: string | null | undefined): FormResult[] {
  return [...(form ?? "")].map((c) => FORM_LETTER[c.toUpperCase()]).filter((r): r is FormResult => Boolean(r));
}

const same = (a: FormResult[], b: FormResult[]) => a.length === b.length && a.every((r, i) => r === b[i]);

/**
 * A sequência da API está do mais antigo para o mais recente? Descobre pela
 * linha do Belo: `beloResults` são os resultados reais dele nesta competição,
 * em ordem cronológica. Sem como decidir, mantém a ordem da API.
 */
export function formIsOldestFirst(beloForm: FormResult[], beloResults: FormResult[]): boolean {
  if (beloForm.length === 0 || beloResults.length < beloForm.length) return true;
  const recent = beloResults.slice(-beloForm.length);
  if (same(beloForm, recent)) return true;
  if (same([...beloForm].reverse(), recent)) return false;
  return true;
}

export function mapStandings(
  item: ApiStandingsItem | undefined,
  id: CompetitionId,
  beloResults: FormResult[],
): Standings {
  const competition = { ...COMPETITIONS[id], season: item?.league.season ?? COMPETITIONS[id].season };
  const groups = item?.league.standings ?? [];
  // Em fase de grupos, a tabela que interessa é a do grupo do Belo.
  const group = groups.find((g) => g.some((row) => row.team.id === BELO_API_ID)) ?? groups[0] ?? [];

  const beloRow = group.find((row) => row.team.id === BELO_API_ID);
  const oldestFirst = formIsOldestFirst(parseForm(beloRow?.form), beloResults);

  const rows: StandingRow[] = [...group]
    .sort((a, b) => a.rank - b.rank)
    .map((row) => {
      const form = parseForm(row.form);
      return {
        position: row.rank,
        team: mapTeam(row.team),
        points: row.points,
        played: row.all.played,
        won: row.all.win,
        drawn: row.all.draw,
        lost: row.all.lose,
        goalsFor: row.all.goals.for,
        goalsAgainst: row.all.goals.against,
        form: (oldestFirst ? form : form.reverse()).slice(-5),
      };
    });

  return { competition, round: Math.max(0, ...rows.map((r) => r.played)), rows };
}

/* ---------------------------------- Elenco ---------------------------------- */

const POSITION: Record<string, PlayerPosition> = {
  Goalkeeper: "GOL",
  Defender: "ZAG",
  Midfielder: "MEI",
  Attacker: "ATA",
  G: "GOL",
  D: "ZAG",
  M: "MEI",
  F: "ATA",
};

/**
 * A API só separa goleiro, defensor, meio e atacante. Lateral e volante (que
 * o montador usa para sugerir quem vai em cada vaga) vêm daqui, pelo id do
 * jogador na API; quem não estiver na lista fica na posição genérica.
 */
export const POSITION_OVERRIDES: Record<number, PlayerPosition> = {};

function positionOf(id: number, raw: string | null | undefined): PlayerPosition {
  return POSITION_OVERRIDES[id] ?? POSITION[raw ?? ""] ?? "MEI";
}

/** Elenco da API. Quem vem sem número ganha um livre a partir do 22 (só para o desenho). */
export function mapSquad(item: ApiSquadItem | undefined): SquadPlayer[] {
  const players = item?.players ?? [];
  const taken = new Set(players.map((p) => p.number).filter((n): n is number => typeof n === "number"));
  let next = 22;
  const free = () => {
    while (taken.has(next)) next++;
    taken.add(next);
    return next;
  };
  return players.map((p) => ({
    id: p.id,
    name: p.name,
    number: typeof p.number === "number" ? p.number : free(),
    position: positionOf(p.id, p.position),
    photo: p.photo ?? undefined,
  }));
}

/* ----------------------------- Escalação oficial ---------------------------- */

export interface MappedLineup {
  formation: string;
  picks: Record<string, number>;
  /** Os onze, para mostrar o nome mesmo de quem ainda não está no elenco da API. */
  players: SquadPlayer[];
}

/** Fileiras das vagas de uma formação do site, da defesa para o ataque. */
function slotRows(formation: string) {
  const outfield = FORMATIONS[formation].slots.filter((s) => s.line !== "gol");
  const ys = [...new Set(outfield.map((s) => s.y))].sort((a, b) => b - a);
  return ys.map((y) => outfield.filter((s) => s.y === y).sort((a, b) => a.x - b.x));
}

function lineCounts(formation: string): Record<Line, number> {
  const counts: Record<Line, number> = { gol: 0, defesa: 0, meio: 0, ataque: 0 };
  for (const slot of FORMATIONS[formation].slots) counts[slot.line]++;
  return counts;
}

/**
 * Leva a escalação da API para o campo do site. Usa a formação igual quando o
 * site a tem; senão, a que tem a mesma quantidade de defensores, meias e
 * atacantes (um 4-1-4-1 vira 4-5-1, um 4-4-1-1 vira 4-5-1...). Sem nenhuma
 * compatível, devolve null e o campo "Do técnico" não aparece.
 */
export function mapLineup(lineup: ApiLineup | undefined): MappedLineup | null {
  if (!lineup || lineup.startXI.length !== 11) return null;
  const starters = lineup.startXI.map((entry) => entry.player);

  // Fileiras da API: pelo "grid" (linha:coluna), ou, sem ele, pela formação
  // na ordem em que a API lista os titulares (do goleiro ao ataque).
  let rows: (typeof starters)[];
  const grids = starters.map((p) => p.grid?.match(/^(\d+):(\d+)$/));
  if (grids.every(Boolean)) {
    const byRow = new Map<number, { player: (typeof starters)[number]; col: number }[]>();
    starters.forEach((player, i) => {
      const [, row, col] = grids[i]!;
      byRow.set(Number(row), [...(byRow.get(Number(row)) ?? []), { player, col: Number(col) }]);
    });
    rows = [...byRow.keys()]
      .sort((a, b) => a - b)
      .map((row) =>
        byRow
          .get(row)!
          .sort((a, b) => (GRID_COLUMN_1_IS_LEFT ? a.col - b.col : b.col - a.col))
          .map((e) => e.player),
      );
  } else {
    const sizes = (lineup.formation ?? "").split("-").map(Number);
    if (sizes.some((n) => !Number.isInteger(n) || n <= 0) || sizes.reduce((a, b) => a + b, 0) !== 10) return null;
    rows = [[starters[0]]];
    let index = 1;
    for (const size of sizes) {
      rows.push(starters.slice(index, index + size));
      index += size;
    }
  }

  if (rows[0]?.length !== 1) return null;
  const goalkeeper = rows[0][0];
  const outfieldRows = rows.slice(1);
  if (outfieldRows.length < 2) return null;

  const sizes = outfieldRows.map((r) => r.length);
  const counts = { defesa: sizes[0], meio: sizes.slice(1, -1).reduce((a, b) => a + b, 0), ataque: sizes.at(-1)! };
  const sameShape = (id: string) => {
    const shape = slotRows(id).map((r) => r.length);
    return shape.length === sizes.length && shape.every((n, i) => n === sizes[i]);
  };
  const sameCounts = (id: string) => {
    const c = lineCounts(id);
    return c.defesa === counts.defesa && c.meio === counts.meio && c.ataque === counts.ataque;
  };

  const declared = lineup.formation ?? "";
  const exact = FORMATIONS[declared] && sameShape(declared) ? declared : Object.keys(FORMATIONS).find(sameShape);
  const formation = exact ?? Object.keys(FORMATIONS).find(sameCounts);
  if (!formation) return null;

  const picks: Record<string, number> = { gol: goalkeeper.id };
  if (exact) {
    slotRows(formation).forEach((slots, r) => slots.forEach((slot, i) => (picks[slot.id] = outfieldRows[r][i].id)));
  } else {
    // Mesmas quantidades por setor, fileiras diferentes: preenche setor a setor.
    const queue: Record<"defesa" | "meio" | "ataque", number[]> = {
      defesa: outfieldRows[0].map((p) => p.id),
      meio: outfieldRows.slice(1, -1).flat().map((p) => p.id),
      ataque: outfieldRows.at(-1)!.map((p) => p.id),
    };
    for (const slots of slotRows(formation)) {
      for (const slot of slots) picks[slot.id] = queue[slot.line as "defesa" | "meio" | "ataque"].shift()!;
    }
  }

  const players: SquadPlayer[] = starters.map((p) => ({
    id: p.id,
    name: p.name,
    number: p.number ?? 0,
    position: positionOf(p.id, p.pos),
  }));
  return { formation, picks, players };
}

/* ---------------------------------- Ao vivo --------------------------------- */

const STAT_TYPES: Record<keyof LiveStats, string> = {
  possession: "Ball Possession",
  shots: "Total Shots",
  onTarget: "Shots on Goal",
  corners: "Corner Kicks",
  fouls: "Fouls",
};

function statValue(value: number | string | null | undefined): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number.parseFloat(value) || 0;
  return 0;
}

export function mapStats(statistics: ApiTeamStatistics[] | undefined, homeId: number): LiveStats | null {
  if (!statistics || statistics.length < 2) return null;
  const home = statistics.find((s) => s.team.id === homeId);
  const away = statistics.find((s) => s.team.id !== homeId);
  if (!home || !away || home.statistics.length === 0) return null;
  const pair = (type: string): [number, number] => [
    statValue(home.statistics.find((s) => s.type === type)?.value),
    statValue(away.statistics.find((s) => s.type === type)?.value),
  ];
  const stats = Object.fromEntries(
    Object.entries(STAT_TYPES).map(([key, type]) => [key, pair(type)]),
  ) as unknown as LiveStats;
  // Sem posse de bola informada, divide meio a meio em vez de mostrar 0% x 0%.
  if (stats.possession[0] + stats.possession[1] === 0) stats.possession = [50, 50];
  return stats;
}

/**
 * Lances do jogo no formato do site. Gol contra conta para o time que se
 * beneficiou; se a API marcar o contrário, o placar oficial acerta o lado.
 */
export function mapEvents(item: ApiFixtureItem): MatchEvent[] {
  const homeId = item.teams.home.id;
  const sideOf = (teamId: number): Side => (teamId === homeId ? "home" : "away");
  const other = (side: Side): Side => (side === "home" ? "away" : "home");

  // Quem está em campo, para saber quem entrou e quem saiu em cada troca.
  const onPitch = new Map<Side, Set<number>>([
    ["home", new Set()],
    ["away", new Set()],
  ]);
  for (const lineup of item.lineups ?? []) {
    for (const entry of lineup.startXI) onPitch.get(sideOf(lineup.team.id))!.add(entry.player.id);
  }

  const raw = [...(item.events ?? [])].sort(
    (a, b) => (a.time.elapsed ?? 0) + (a.time.extra ?? 0) / 100 - ((b.time.elapsed ?? 0) + (b.time.extra ?? 0) / 100),
  );

  const events: (MatchEvent & { ownGoal?: boolean })[] = [];
  raw.forEach((event, index) => {
    const minute = (event.time.elapsed ?? 0) + (event.time.extra ?? 0);
    const side = sideOf(event.team.id);
    const name = event.player?.name ?? "";
    const detail = event.detail ?? "";
    const base = { id: `${event.type}-${minute}-${index}`, minute, side };

    if (event.type === "Goal") {
      if (/missed/i.test(detail)) return;
      const ownGoal = /own goal/i.test(detail);
      events.push({
        ...base,
        type: "gol",
        player: ownGoal ? `${name} (contra)` : name,
        assist: ownGoal ? undefined : (event.assist?.name ?? undefined),
        ownGoal,
      });
    } else if (event.type === "Card") {
      const type: EventType | null = /yellow/i.test(detail) && !/second/i.test(detail) ? "amarelo" : /red|second/i.test(detail) ? "vermelho" : null;
      if (type) events.push({ ...base, type, player: name });
    } else if (event.type.toLowerCase() === "subst") {
      const a = { id: event.player?.id ?? -1, name };
      const b = { id: event.assist?.id ?? -1, name: event.assist?.name ?? "" };
      const pitch = onPitch.get(side)!;
      // Quem estava em campo é quem saiu. Sem escalação para conferir, vale
      // "player" = quem saiu e "assist" = quem entrou.
      const [out, inn] = pitch.has(b.id) && !pitch.has(a.id) ? [b, a] : [a, b];
      pitch.delete(out.id);
      pitch.add(inn.id);
      events.push({ ...base, type: "substituicao", player: inn.name, playerOut: out.name });
    }
  });

  // Confere os gols contra com o placar oficial e vira o lado se precisar.
  const goals = (list: typeof events) => [
    list.filter((e) => e.type === "gol" && e.side === "home").length,
    list.filter((e) => e.type === "gol" && e.side === "away").length,
  ];
  const official = [item.goals.home ?? 0, item.goals.away ?? 0];
  const [h, a] = goals(events);
  if ((h !== official[0] || a !== official[1]) && events.some((e) => e.ownGoal)) {
    const flipped = events.map((e) => (e.ownGoal ? { ...e, side: other(e.side) } : e));
    const [fh, fa] = goals(flipped);
    if (fh === official[0] && fa === official[1]) return flipped.map(({ ownGoal: _, ...e }) => e);
  }
  return events.map(({ ownGoal: _, ...e }) => e);
}

const PHASE: Record<string, LivePhase> = {
  "1H": "1T",
  HT: "intervalo",
  "2H": "2T",
  ET: "2T",
  BT: "intervalo",
  P: "2T",
  SUSP: "intervalo",
  INT: "intervalo",
  LIVE: "2T",
  FT: "fim",
  AET: "fim",
  PEN: "fim",
};

/** O estado ao vivo do jogo; null antes do apito ou para jogo adiado/cancelado. */
export function mapLive(item: ApiFixtureItem | undefined): LiveState | null {
  if (!item) return null;
  const { short, elapsed, extra } = item.fixture.status;
  const phase = PHASE[short];
  if (!phase) return null;

  const minute = elapsed ?? 0;
  const clock =
    phase === "fim"
      ? "Fim de jogo"
      : short === "P"
        ? "Pênaltis"
        : short === "SUSP" || short === "INT"
          ? "Paralisado"
          : phase === "intervalo"
            ? "Intervalo"
            : extra
              ? `${minute}+${extra}'`
              : `${minute}'`;
  const order = phase === "fim" ? 999 : short === "HT" ? 45.5 : minute + (extra ?? 0) / 100;

  return {
    phase,
    clock,
    order,
    score: [item.goals.home ?? 0, item.goals.away ?? 0],
    events: mapEvents(item),
    stats: mapStats(item.statistics, item.teams.home.id),
  };
}
