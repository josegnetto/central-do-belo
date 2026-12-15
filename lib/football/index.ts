import { APP_TIME_ZONE } from "@/lib/format";
import { BOTAFOGO_PB, COMPETITIONS, SAMPLE_SQUAD, sampleFixtures, sampleStandings } from "./sample";
import type { SquadPlayer } from "./lineup";
import type { Competition, CompetitionId, Fixture, FormResult, Standings, Team } from "./types";

export type * from "./types";
export { COMPETITIONS };

/**
 * Enquanto for `true`, a área "Belo em campo" mostra dados inventados e avisa
 * o leitor disso em cada tela. Vira `false` quando a API-Football entrar: aí
 * `getFixtures` e `getStandings` passam a buscar a API no servidor, com a chave
 * guardada como segredo do Worker e a resposta em cache.
 */
export const IS_SAMPLE_DATA = true;

/** Duração máxima de um jogo, com intervalo e acréscimos, para considerá-lo em andamento. */
export const MATCH_WINDOW_MS = 2 * 60 * 60 * 1000;

export const COMPETITION_LIST: Competition[] = [COMPETITIONS.paraibano, COMPETITIONS["serie-c"]];

/** Jogos do Belo na temporada, em ordem cronológica. */
export async function getFixtures(): Promise<Fixture[]> {
  return sampleFixtures().sort((a, b) => a.kickoff.localeCompare(b.kickoff));
}

export async function getStandings(id: CompetitionId): Promise<Standings> {
  return sampleStandings(id);
}

/** Elenco do Belo para o "Monte sua escalação". */
export async function getSquad(): Promise<SquadPlayer[]> {
  return SAMPLE_SQUAD;
}

/**
 * Jogo aberto para o "Monte sua escalação": o próximo que ainda não começou.
 * A votação fecha no apito inicial; daí em diante vale o jogo seguinte.
 */
export function getVotingFixture(fixtures: Fixture[], now = Date.now()): Fixture | undefined {
  return fixtures.find((f) => f.status !== "finished" && Date.parse(f.kickoff) > now);
}

/** A escalação da torcida para este jogo ainda aceita envios? */
export function isVotingOpen(fixture: Fixture): boolean {
  return fixture.status !== "finished" && Date.parse(fixture.kickoff) > Date.now();
}

export async function getFixtureById(id: number): Promise<Fixture | undefined> {
  return (await getFixtures()).find((f) => f.id === id);
}

export function isBotafogo(team: Team): boolean {
  return team.name === BOTAFOGO_PB.name;
}

/**
 * O jogo em destaque é o primeiro que ainda não acabou. Um jogo que começou há
 * menos de duas horas continua em destaque, mesmo sem placar final.
 */
export function getNextFixture(fixtures: Fixture[], now = Date.now()): Fixture | undefined {
  return fixtures.find(
    (f) => f.status !== "finished" && Date.parse(f.kickoff) + MATCH_WINDOW_MS > now,
  );
}

export function getLastResult(fixtures: Fixture[]): Fixture | undefined {
  return fixtures.filter((f) => f.status === "finished").at(-1);
}

/** Resultado do ponto de vista do Botafogo-PB. */
export function resultForBelo(fixture: Fixture): FormResult | null {
  if (fixture.status !== "finished" || fixture.homeGoals === null || fixture.awayGoals === null) {
    return null;
  }
  const [ours, theirs] = isBotafogo(fixture.home)
    ? [fixture.homeGoals, fixture.awayGoals]
    : [fixture.awayGoals, fixture.homeGoals];
  return ours > theirs ? "V" : ours === theirs ? "E" : "D";
}

export function getOpponent(fixture: Fixture): Team {
  return isBotafogo(fixture.home) ? fixture.away : fixture.home;
}

const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE });

export function isSameDayInBrasilia(a: string | number | Date, b: string | number | Date): boolean {
  return dayKey.format(new Date(a)) === dayKey.format(new Date(b));
}

export function isTodayInBrasilia(iso: string): boolean {
  return isSameDayInBrasilia(iso, Date.now());
}

/** O jogo da barra do topo e se hoje é dia de jogo. */
export async function getSpotlight(): Promise<{ fixture: Fixture; isMatchday: boolean } | null> {
  const fixture = getNextFixture(await getFixtures());
  return fixture ? { fixture, isMatchday: isTodayInBrasilia(fixture.kickoff) } : null;
}

/** "19h30", "16h". */
export function formatKickoffTime(iso: string): string {
  const parts = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: APP_TIME_ZONE,
  }).formatToParts(new Date(iso));
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
  return minute === "00" ? `${hour}h` : `${hour}h${minute}`;
}

/** "sáb, 20/12". */
export function formatMatchDay(iso: string): string {
  const date = new Date(iso);
  const weekday = new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: APP_TIME_ZONE })
    .format(date)
    .replace(".", "");
  const dm = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    timeZone: APP_TIME_ZONE,
  }).format(date);
  return `${weekday}, ${dm}`;
}

/** "Hoje", "Amanhã" ou "sáb, 20/12". */
export function formatRelativeMatchDay(iso: string, now = Date.now()): string {
  if (isSameDayInBrasilia(iso, now)) return "Hoje";
  if (isSameDayInBrasilia(iso, now + 86_400_000)) return "Amanhã";
  return formatMatchDay(iso);
}

export function dateParts(iso: string) {
  const date = new Date(iso);
  const fmt = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("pt-BR", { ...options, timeZone: APP_TIME_ZONE }).format(date).replace(".", "");
  return {
    day: fmt({ day: "2-digit" }),
    weekday: fmt({ weekday: "short" }),
    month: fmt({ month: "short" }),
    monthLong: fmt({ month: "long", year: "numeric" }),
  };
}
