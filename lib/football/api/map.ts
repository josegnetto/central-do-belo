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

import { APP_TIME_ZONE, saoPauloLocalToUtcIso } from "@/lib/format";
import { BOTAFOGO_PB } from "../belo";
import { NEUTRAL_COLOR, findClub, prettyClubName, shortFor } from "../clubs";
import { COMPETITIONS, competitionForLeague, zonesFor } from "../competitions";
import { slotsFromRows, type PlayerPosition, type Slot, type SquadPlayer } from "../lineup";
import { eventOrder, type EventType, type LivePhase, type LiveState, type LiveStats, type MatchEvent, type Side } from "../live";
import { normalize, withAccents } from "../text";
import type { CompetitionId, Fixture, FixtureStatus, FormResult, StandingRow, Standings, Team } from "../types";
import { PLAYER_OVERRIDES } from "./ajustes";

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
  league: { id: number; name?: string | null; season: number; round?: string | null };
  teams: { home: ApiTeam; away: ApiTeam };
  goals: { home: number | null; away: number | null };
  score?: { penalty?: { home: number | null; away: number | null } | null } | null;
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
  comments?: string | null;
}

export interface ApiLineupPlayer {
  player: { id: number | null; name: string; number?: number | null; pos?: string | null; grid?: string | null };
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
  /** "Serie C - Group B": o grupo, nas fases que têm mais de um. */
  group?: string | null;
}

export interface ApiStandingsItem {
  league: { id: number; season: number; standings: ApiStandingRow[][] };
}

export interface ApiSquadItem {
  team: { id: number };
  players: { id: number; name: string; number?: number | null; position?: string | null; photo?: string | null }[];
}

/* ---------------------------------- Textos ---------------------------------- */

/** "Regular Season - 4" → "4ª rodada"; "Semi-finals" → "Semifinal"; "2nd Round" → "2ª fase". */
export function roundLabel(round: string | null | undefined): string {
  if (!round) return "";
  const text = round.trim();
  const number = text.match(/-\s*(\d+)\s*$/)?.[1];
  const stage = text.replace(/\s*-\s*\d+\s*$/, "").trim();

  const KNOCKOUT: [RegExp, string][] = [
    [/^finals?$/i, "Final"],
    [/semi/i, "Semifinal"],
    [/quarter/i, "Quartas de final"],
    [/round of 16|8th finals/i, "Oitavas de final"],
    [/round of 32|16th finals/i, "16-avos de final"],
    [/round of 64|32nd finals/i, "32-avos de final"],
    [/3rd place|third place/i, "Disputa do 3º lugar"],
    [/play-?offs?/i, "Mata-mata"],
    [/qualif|preliminary/i, "Fase preliminar"],
  ];
  for (const [pattern, label] of KNOCKOUT) if (pattern.test(stage)) return number ? `${label} · jogo ${number}` : label;

  const ordinal = number ? `${number}ª rodada` : "";
  if (/^(regular season|1st phase|first stage|league stage|group stage)$/i.test(stage)) {
    return ordinal || (/group/i.test(stage) ? "Fase de grupos" : "1ª fase");
  }
  // Na Copa do Brasil, "2nd Round" é a 2ª fase.
  const phase = stage.match(/^(\d)(?:st|nd|rd|th) (?:phase|stage|round)$/i);
  if (phase) return ordinal ? `${phase[1]}ª fase · ${ordinal}` : `${phase[1]}ª fase`;
  const group = stage.match(/^group ([a-z0-9]+)$/i);
  if (group) return ordinal ? `Grupo ${group[1].toUpperCase()} · ${ordinal}` : `Grupo ${group[1].toUpperCase()}`;
  // Fase que o site não sabe traduzir: melhor omitir do que mostrar em inglês.
  return ordinal;
}

/** Nome do estádio como o torcedor fala. */
export function venueLabel(name: string | null | undefined): string {
  if (!name) return "";
  const key = normalize(name);
  const ALIASES: [string, string][] = [
    ["jose americo", "Almeidão"],
    ["almeidao", "Almeidão"],
    ["ernani satiro", "Amigão"],
    ["ernani satyro", "Amigão"],
    ["amigao", "Amigão"],
    ["antonio mariz", "Marizão"],
    ["marizao", "Marizão"],
    ["perpetuo correa", "Perpetão"],
    ["perpetao", "Perpetão"],
    ["jose cavalcanti", "José Cavalcanti"],
  ];
  for (const [needle, label] of ALIASES) if (key.includes(needle)) return label;
  // "Estádio Rei Pelé" → "Rei Pelé", mas "Estádio dos Aflitos" fica como está.
  const short = name.replace(/^Est[aá]dio\s+/i, "").trim();
  return /^(d[aoe]s?)\s/i.test(short) ? name.trim() : short;
}

/** Cidade do estádio: a API manda "João Pessoa, Paraíba", às vezes sem acento. */
export function cityLabel(city: string | null | undefined): string {
  return withAccents((city ?? "").split(",")[0].trim());
}

/* ----------------------------------- Times ---------------------------------- */

/** Nome com acento, sigla e cor vêm do cadastro do site (a API não manda nada disso). */
export function mapTeam(team: ApiTeam): Team {
  if (team.id === BELO_API_ID) return { ...BOTAFOGO_PB, id: BELO_API_ID };
  const club = findClub(team.name);
  const name = club?.name ?? prettyClubName(team.name);
  return {
    id: team.id,
    name,
    short: club?.short ?? shortFor(name),
    color: club?.color ?? NEUTRAL_COLOR,
    crest: team.logo ?? undefined,
  };
}

/* ----------------------------------- Jogos ---------------------------------- */

/** Situação do jogo pela sigla da API. NS, TBD e o que ela inventar de novo ficam como "marcado". */
const STATUS: Record<string, FixtureStatus> = {
  ...Object.fromEntries(["1H", "HT", "2H", "ET", "BT", "P", "SUSP", "INT", "LIVE"].map((s) => [s, "live"])),
  ...Object.fromEntries(["FT", "AET", "PEN", "AWD", "WO"].map((s) => [s, "finished"])),
  PST: "postponed",
  CANC: "cancelled",
  ABD: "abandoned",
};

/** O jogo não muda mais: acabou, foi adiado ou não vai acontecer. */
export function isSettled(item: ApiFixtureItem): boolean {
  return !["scheduled", "live"].includes(STATUS[item.fixture.status.short] ?? "scheduled");
}

const brasiliaDay = new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE });

/**
 * O início do jogo. Com horário a definir (TBD) só o dia vale, então o jogo vai
 * para o fim do dia: até lá ele continua sendo "o próximo" e a votação, aberta.
 * Meia-noite em ponto, nesse caso, é só a data: convertida, cairia na véspera.
 */
function kickoffOf(item: ApiFixtureItem): { kickoff: string; timeTbd: boolean } {
  const date = new Date(item.fixture.date);
  if (item.fixture.status.short !== "TBD") return { kickoff: date.toISOString(), timeTbd: false };
  const dateOnly = date.getUTCHours() === 0 && date.getUTCMinutes() === 0;
  const day = dateOnly ? date.toISOString().slice(0, 10) : brasiliaDay.format(date);
  return { kickoff: saoPauloLocalToUtcIso(`${day}T23:59`)!, timeTbd: true };
}

/** Placar da decisão por pênaltis, se houve (ou está havendo) uma. */
function shootoutOf(item: ApiFixtureItem): [number, number] | null {
  const { home, away } = item.score?.penalty ?? {};
  return typeof home === "number" && typeof away === "number" ? [home, away] : null;
}

export function mapFixture(item: ApiFixtureItem): Fixture | null {
  const competition = competitionForLeague(item.league);
  if (!competition) return null;
  const status = STATUS[item.fixture.status.short] ?? "scheduled";
  // O placar só vale fechado; o do jogo em andamento vem de mapLive.
  const settled = status === "finished" || status === "abandoned";
  return {
    id: item.fixture.id,
    apiId: item.fixture.id,
    competition,
    season: item.league.season,
    round: roundLabel(item.league.round),
    ...kickoffOf(item),
    venue: venueLabel(item.fixture.venue?.name),
    city: cityLabel(item.fixture.venue?.city),
    home: mapTeam(item.teams.home),
    away: mapTeam(item.teams.away),
    status,
    homeGoals: settled ? item.goals.home : null,
    awayGoals: settled ? item.goals.away : null,
    shootout: settled ? shootoutOf(item) : null,
  };
}

/** Jogos oficiais do Belo, sem repetição, em ordem cronológica. */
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
  season: number,
  beloResults: FormResult[],
): Standings {
  // Uma fase ou grupo por lista. A maior é a primeira fase, a de que falam as
  // faixas e o regulamento; as menores (quadrangulares) vão à parte.
  const bySize = [...(item?.league.standings ?? [])].sort((a, b) => b.length - a.length);
  const group = bySize.find((g) => g.some((row) => row.team.id === BELO_API_ID)) ?? bySize[0] ?? [];
  const competition = { ...COMPETITIONS[id], season, zones: zonesFor(id, group.length) };

  const beloRow = group.find((row) => row.team.id === BELO_API_ID);
  const oldestFirst = formIsOldestFirst(parseForm(beloRow?.form), beloResults);

  const toRows = (list: ApiStandingRow[]): StandingRow[] =>
    [...list].sort((a, b) => a.rank - b.rank).map((row) => {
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
  const rows = toRows(group);
  const lastRound = (list: StandingRow[]) => Math.max(0, ...list.map((r) => r.played));

  const hasBelo = (list: ApiStandingRow[]) => list.some((row) => row.team.id === BELO_API_ID);
  const stages = bySize
    .filter((list) => list.length >= 2 && list.length < group.length)
    .map((list) => {
      const letter = list[0].group?.match(/group\s+([a-z])\b/i)?.[1].toUpperCase();
      return { list, letter };
    })
    // O grupo do Belo primeiro, os outros em ordem de letra.
    .sort((a, b) => Number(hasBelo(b.list)) - Number(hasBelo(a.list)) || (a.letter ?? "").localeCompare(b.letter ?? ""))
    .map(({ list, letter }) => {
      const quad = id === "serie-c" && list.length === 4;
      const stageRows = toRows(list);
      return {
        name: [quad ? "Quadrangular" : "2ª fase", letter && `Grupo ${letter}`].filter(Boolean).join(" · "),
        round: lastRound(stageRows),
        zones: quad ? [{ from: 1, to: 2, kind: "classificacao" as const, label: "Acesso à Série B" }] : [],
        rows: stageRows,
      };
    });

  return { competition, round: lastRound(rows), rows, ...(stages.length > 0 && { stages }) };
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

/** Posição do jogador: a corrigida em ajustes.ts ou, sem correção, a genérica da API. */
function positionOf(id: number, raw: string | null | undefined): PlayerPosition {
  return PLAYER_OVERRIDES[id]?.position ?? POSITION[raw ?? ""] ?? "MEI";
}

/** Elenco da API. Quem vem sem número ganha um livre a partir do 22 (só para o desenho). */
export function mapSquad(item: ApiSquadItem | undefined): SquadPlayer[] {
  const players = (item?.players ?? []).map((p) => {
    const fix = PLAYER_OVERRIDES[p.id];
    return { ...p, name: fix?.name ?? p.name, number: fix?.number ?? p.number };
  });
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
  /** O esquema como a API o declara ("4-1-4-1") ou, sem ele, como os titulares estão dispostos. */
  formation: string;
  /** As vagas no campo, na ordem da defesa para o ataque. */
  slots: Slot[];
  /** Vaga → id do jogador. */
  picks: Record<string, number>;
  /** Os onze, para mostrar o nome mesmo de quem ainda não está no elenco da API. */
  players: SquadPlayer[];
}

type Starter = Omit<ApiLineupPlayer["player"], "id"> & { id: number };

/** Os titulares em fileiras, do goleiro ao ataque; null se a API não disser como estão dispostos. */
function lineupRows(starters: Starter[], formation: string | null | undefined): Starter[][] | null {
  // 1. Pelo lugar de cada um no campo ("linha:coluna").
  const grids = starters.map((p) => p.grid?.match(/^(\d+):(\d+)$/));
  if (grids.every(Boolean)) {
    const rows: { player: Starter; col: number }[][] = [];
    starters.forEach((player, i) => {
      const [, row, col] = grids[i]!;
      (rows[Number(row)] ??= []).push({ player, col: Number(col) });
    });
    return rows
      .filter(Boolean)
      .map((row) =>
        row.sort((a, b) => (GRID_COLUMN_1_IS_LEFT ? a.col - b.col : b.col - a.col)).map((entry) => entry.player),
      );
  }

  // 2. Pela formação, na ordem em que a API lista os titulares.
  const sizes = (formation ?? "").split("-").map(Number);
  if (sizes.length >= 2 && sizes.every((n) => Number.isInteger(n) && n > 0) && sizes.reduce((a, b) => a + b, 0) === 10) {
    const rows = [[starters[0]]];
    let index = 1;
    for (const size of sizes) rows.push(starters.slice(index, (index += size)));
    return rows;
  }

  // 3. Pela posição de cada um (comum em estaduais): uma fileira por setor.
  const rows = ["G", "D", "M", "F"].map((pos) => starters.filter((p) => p.pos === pos));
  return rows.flat().length === 11 && rows.every((row) => row.length > 0) ? rows : null;
}

/**
 * A escalação do técnico no campo do site. Vale qualquer esquema: as vagas são
 * desenhadas a partir das fileiras. Devolve null se a lista estiver incompleta
 * ou sem nenhuma pista de como o time joga.
 */
export function mapLineup(lineup: ApiLineup | undefined): MappedLineup | null {
  if (!lineup || lineup.startXI?.length !== 11) return null;
  // Jogador que a API não identificou vem sem id: ganha um negativo, só desta lista.
  const starters: Starter[] = lineup.startXI.map(({ player }, i) => ({ ...player, id: player.id ?? -(i + 1) }));
  if (new Set(starters.map((p) => p.id)).size !== 11) return null;

  const rows = lineupRows(starters, lineup.formation);
  if (!rows || rows.length < 3 || rows[0].length !== 1) return null;

  const sizes = rows.slice(1).map((row) => row.length);
  const slots = slotsFromRows(sizes);
  const picks = Object.fromEntries(slots.map((slot, i) => [slot.id, rows.flat()[i].id]));
  const players: SquadPlayer[] = starters.map((p) => ({
    id: p.id,
    name: PLAYER_OVERRIDES[p.id]?.name ?? p.name,
    number: p.number ?? 0,
    position: positionOf(p.id, p.pos),
  }));
  return { formation: lineup.formation || sizes.join("-"), slots, picks, players };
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
  const onPitch: Record<Side, Set<number>> = { home: new Set(), away: new Set() };
  for (const lineup of item.lineups ?? []) {
    for (const { player } of lineup.startXI ?? []) if (player.id) onPitch[sideOf(lineup.team.id)].add(player.id);
  }

  const raw = (item.events ?? [])
    // As cobranças da decisão por pênaltis vêm como gols: não são gols do jogo.
    .filter((event) => !/penalty shootout/i.test(event.comments ?? ""))
    .map((event) => ({
      ...event,
      minute: Math.max(0, event.time.elapsed ?? 0),
      extra: Math.max(0, event.time.extra ?? 0) || undefined,
    }))
    .sort((a, b) => eventOrder(a) - eventOrder(b));

  let events: MatchEvent[] = [];
  raw.forEach((event, index) => {
    const { minute, extra } = event;
    const side = sideOf(event.team.id);
    const name = event.player?.name ?? "";
    const detail = event.detail ?? "";
    const base = { id: `${event.type}-${minute}-${index}`, minute, extra, side };

    if (event.type === "Goal") {
      if (/missed/i.test(detail)) return;
      const ownGoal = /own goal/i.test(detail);
      events.push({
        ...base,
        type: "gol",
        player: name,
        note: ownGoal ? "contra" : /penalty/i.test(detail) ? "pênalti" : undefined,
        assist: ownGoal ? undefined : (event.assist?.name ?? undefined),
      });
    } else if (event.type === "Card") {
      const type: EventType | null = /red|second/i.test(detail) ? "vermelho" : /yellow/i.test(detail) ? "amarelo" : null;
      if (type) events.push({ ...base, type, player: name });
    } else if (event.type.toLowerCase() === "subst") {
      const a = { id: event.player?.id ?? -1, name };
      const b = { id: event.assist?.id ?? -1, name: event.assist?.name ?? "" };
      const pitch = onPitch[side];
      // Quem estava em campo é quem saiu. Sem escalação para conferir, vale
      // "player" = quem saiu e "assist" = quem entrou.
      const [out, inn] = pitch.has(b.id) && !pitch.has(a.id) ? [b, a] : [a, b];
      pitch.delete(out.id);
      pitch.add(inn.id);
      events.push({ ...base, type: "substituicao", player: inn.name, playerOut: out.name });
    } else if (event.type.toLowerCase() === "var" && /goal (cancel|disallow)/i.test(detail)) {
      // Gol anulado: sai o último gol do time, mas só se o placar não o conta.
      const goals = events.filter((e) => e.type === "gol" && e.side === side);
      const official = (side === "home" ? item.goals.home : item.goals.away) ?? 0;
      const later = raw.slice(index + 1).filter((e) => e.type === "Goal" && sideOf(e.team.id) === side).length;
      if (goals.length + later > official) events = events.filter((e) => e !== goals.at(-1));
    }
  });

  // Confere os gols contra com o placar oficial e vira o lado se precisar.
  const official = [item.goals.home ?? 0, item.goals.away ?? 0];
  const matches = (list: MatchEvent[]) =>
    (["home", "away"] as const).every((side, i) => list.filter((e) => e.type === "gol" && e.side === side).length === official[i]);
  if (matches(events)) return events;
  const flipped = events.map((e) => (e.note === "contra" ? { ...e, side: other(e.side) } : e));
  return matches(flipped) ? flipped : events;
}

const PHASE: Record<string, LivePhase> = {
  "1H": "1T",
  HT: "intervalo",
  "2H": "2T",
  ET: "prorrogacao",
  BT: "intervalo",
  P: "penaltis",
  SUSP: "paralisado",
  INT: "paralisado",
  FT: "fim",
  AET: "fim",
  PEN: "fim",
};

/** O estado ao vivo do jogo; null antes do apito ou para jogo adiado, cancelado ou decidido no tapetão. */
export function mapLive(item: ApiFixtureItem | undefined): LiveState | null {
  if (!item) return null;
  const { short, elapsed, extra } = item.fixture.status;
  // "LIVE" é jogo em andamento sem o tempo informado: vai pelo minuto, se houver.
  const phase = short === "LIVE" ? ((elapsed ?? 90) <= 45 ? "1T" : "2T") : PHASE[short];
  if (!phase) return null;

  const minute = Math.max(0, elapsed ?? 0);
  const CLOCK: Partial<Record<LivePhase, string>> = {
    fim: "Fim de jogo",
    penaltis: "Pênaltis",
    paralisado: "Paralisado",
    intervalo: "Intervalo",
  };
  const clock = CLOCK[phase] ?? (elapsed == null ? "" : `${minute}${extra ? `+${extra}` : ""}'`);

  let order = eventOrder({ minute, extra: extra ?? undefined });
  if (phase === "fim") order = 999;
  else if (phase === "intervalo") order = short === "HT" ? 45.5 : minute + 0.5;
  else if (phase === "2T") order = Math.max(46, order);

  return {
    phase,
    clock,
    order,
    score: [item.goals.home ?? 0, item.goals.away ?? 0],
    shootout: shootoutOf(item),
    events: mapEvents(item),
    stats: mapStats(item.statistics, item.teams.home.id),
  };
}
