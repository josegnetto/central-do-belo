import { APP_TIME_ZONE } from "@/lib/format";
import { BOTAFOGO_PB } from "./belo";
import type { Fixture, FormResult, Standings, Team } from "./types";

/**
 * O que dá para dizer de um jogo olhando só para ele e para o relógio: qual é o
 * próximo, se a votação está aberta, como se escreve a data. Tudo puro (sem
 * rede, sem chave), por isso serve ao servidor e ao navegador.
 */

const HOUR_MS = 60 * 60 * 1000;

/** Duração máxima de um jogo, com intervalo e acréscimos, para considerá-lo em andamento. */
export const MATCH_WINDOW_MS = 2 * HOUR_MS;

/** Depois disso, um jogo "ao vivo" é cópia velha da API: prorrogação e pênaltis já caberiam aqui. */
const LIVE_LIMIT_MS = 5 * HOUR_MS;

/** Fora deste prazo, um jogo sem placar vira "aguardando resultado". */
const RESULT_DUE_MS = 3 * HOUR_MS;

/* ---------------------------------- Belo ---------------------------------- */

export function isBotafogo(team: Team): boolean {
  return team.name === BOTAFOGO_PB.name;
}

export function getOpponent(fixture: Fixture): Team {
  return isBotafogo(fixture.home) ? fixture.away : fixture.home;
}

/** Resultado do ponto de vista do Botafogo-PB. Decisão por pênaltis conta como empate, como na tabela. */
export function resultForBelo(fixture: Fixture): FormResult | null {
  if (fixture.status !== "finished" || fixture.homeGoals === null || fixture.awayGoals === null) return null;
  const [ours, theirs] = isBotafogo(fixture.home)
    ? [fixture.homeGoals, fixture.awayGoals]
    : [fixture.awayGoals, fixture.homeGoals];
  return ours > theirs ? "V" : ours === theirs ? "E" : "D";
}

/* ---------------------------------- Listas --------------------------------- */

/** O jogo está acontecendo, pelo que a API diz? */
export function isLive(fixture: Fixture, now = Date.now()): boolean {
  return fixture.status === "live" && now < Date.parse(fixture.kickoff) + LIVE_LIMIT_MS;
}

/** Ainda vai começar, ou começou há pouco e a API não avisou. */
function isAhead(fixture: Fixture, now: number, tolerance: number): boolean {
  return fixture.status === "scheduled" && Date.parse(fixture.kickoff) + tolerance > now;
}

/**
 * O jogo em destaque: o que está acontecendo ou, sem nenhum, o próximo. Um jogo
 * que começou há menos de duas horas continua em destaque mesmo sem notícia
 * dele. Adiado e cancelado nunca são destaque.
 */
export function getNextFixture(fixtures: Fixture[], now = Date.now()): Fixture | undefined {
  return fixtures.find((f) => isLive(f, now)) ?? fixtures.find((f) => isAhead(f, now, MATCH_WINDOW_MS));
}

/** A escalação da torcida para este jogo ainda aceita envios? Fecha no apito inicial. */
export function isVotingOpen(fixture: Fixture, now = Date.now()): boolean {
  return isAhead(fixture, now, 0);
}

/** Jogo aberto para o "Monte sua escalação": o próximo que ainda não começou. */
export function getVotingFixture(fixtures: Fixture[], now = Date.now()): Fixture | undefined {
  return fixtures.find((f) => isVotingOpen(f, now));
}

/** Os que vêm pela frente, em ordem. Adiado sem data nova vai para o fim; cancelado não aparece. */
export function getUpcoming(fixtures: Fixture[], now = Date.now()): Fixture[] {
  return [
    ...fixtures.filter((f) => isLive(f, now) || isAhead(f, now, RESULT_DUE_MS)),
    ...fixtures.filter((f) => f.status === "postponed"),
  ];
}

/** Os que já passaram, do mais recente para o mais antigo, inclusive os que esperam resultado. */
export function getPast(fixtures: Fixture[], now = Date.now()): Fixture[] {
  const upcoming = new Set(getUpcoming(fixtures, now));
  return fixtures.filter((f) => f.status !== "cancelled" && !upcoming.has(f)).reverse();
}

export function getLastResult(fixtures: Fixture[]): Fixture | undefined {
  return fixtures.findLast((f) => f.status === "finished");
}

/* ---------------------------------- Datas ---------------------------------- */

// Um formatador de cada, criado uma vez só (ver o motivo em lib/format.ts).
const formatter = (options: Intl.DateTimeFormatOptions, locale = "pt-BR") =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: APP_TIME_ZONE });

const isoDay = formatter({ year: "numeric", month: "2-digit", day: "2-digit" }, "en-CA");
const clock = formatter({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const weekday = formatter({ weekday: "short" });
const dayMonth = formatter({ day: "2-digit", month: "2-digit" });
const day = formatter({ day: "2-digit" });
const month = formatter({ month: "short" });
const monthYear = formatter({ month: "long", year: "numeric" });
const longDay = formatter({ day: "numeric", month: "long" });
const fullDay = formatter({ weekday: "long", day: "numeric", month: "long" });

/** "sáb" em vez de "sáb." */
const noDot = (text: string) => text.replace(".", "");

export function isSameDayInBrasilia(a: string | number | Date, b: string | number | Date): boolean {
  return isoDay.format(new Date(a)) === isoDay.format(new Date(b));
}

export function isTodayInBrasilia(iso: string): boolean {
  return isSameDayInBrasilia(iso, Date.now());
}

/** "19h30", "16h". */
export function formatKickoffTime(iso: string): string {
  const [hour, minute] = clock.format(new Date(iso)).split(":");
  return minute === "00" ? `${Number(hour)}h` : `${Number(hour)}h${minute}`;
}

/** "sáb, 20/12". */
export function formatMatchDay(iso: string): string {
  const date = new Date(iso);
  return `${noDot(weekday.format(date))}, ${dayMonth.format(date)}`;
}

/** "sábado, 20 de dezembro". */
export function formatFullDay(iso: string): string {
  return fullDay.format(new Date(iso));
}

/** "Hoje", "Amanhã" ou "sáb, 20/12". */
export function formatRelativeMatchDay(iso: string, now = Date.now()): string {
  if (isSameDayInBrasilia(iso, now)) return "Hoje";
  if (isSameDayInBrasilia(iso, now + 24 * HOUR_MS)) return "Amanhã";
  return formatMatchDay(iso);
}

export function dateParts(iso: string) {
  const date = new Date(iso);
  return {
    day: day.format(date),
    weekday: noDot(weekday.format(date)),
    month: noDot(month.format(date)),
    monthLong: monthYear.format(date),
  };
}

/* --------------------------------- Legendas -------------------------------- */

/** Junta o que houver, sem separador sobrando quando a API não informa uma das partes. */
const join = (separator: string, ...parts: (string | false | null | undefined)[]) =>
  parts.filter(Boolean).join(separator);

/** "19h30", ou "horário a definir" quando só o dia está marcado. */
export function kickoffTime(fixture: Fixture): string {
  return fixture.timeTbd ? "horário a definir" : formatKickoffTime(fixture.kickoff);
}

/** "Hoje, 19h30", "sáb, 20/12, horário a definir". */
export function kickoffLine(fixture: Fixture): string {
  return `${formatRelativeMatchDay(fixture.kickoff)}, ${kickoffTime(fixture)}`;
}

/** "Paraibano · 4ª rodada"; sem a rodada, só a competição. */
export function competitionLine(fixture: Fixture, separator = " · "): string {
  return join(separator, fixture.competition.shortName, fixture.round);
}

/** "Almeidão, João Pessoa"; vazio quando ninguém informou. */
export function venueLine(fixture: Fixture): string {
  // Há estádio com o nome da cidade ("Sousa, Sousa"): uma vez basta.
  return join(", ", fixture.venue, fixture.city !== fixture.venue && fixture.city);
}

/** "4 × 2 nos pênaltis", quando a decisão foi neles. */
export function shootoutLine(fixture: Fixture): string | null {
  return fixture.shootout ? `${fixture.shootout[0]} × ${fixture.shootout[1]} nos pênaltis` : null;
}

/** O que dizer no lugar do placar ou da hora de um jogo fora do normal; null quando está tudo certo. */
export function statusNote(fixture: Fixture, now = Date.now()): string | null {
  if (fixture.status === "postponed") return "Adiado";
  if (fixture.status === "cancelled") return "Cancelado";
  if (fixture.status === "abandoned") return "Interrompido";
  const over = fixture.status === "finished" ? fixture.homeGoals === null : now > Date.parse(fixture.kickoff) + RESULT_DUE_MS;
  return over && !isLive(fixture, now) ? "Aguardando resultado" : null;
}

/** "Após a 4ª rodada", "Temporada encerrada"...: em que pé está a tabela. */
export function standingsNote({ rows, round, closed }: Standings): string {
  if (closed) return "Temporada encerrada";
  if (round > 0) return `Após a ${round}ª rodada`;
  return rows.length > 0 ? "O campeonato ainda não começou" : "";
}

export interface NextEdition {
  season: number;
  /** Em duas partes, para a tela dar peso à data: "começa em" e "16 de janeiro". */
  verb: string;
  day: string;
  /** Numa frase curta: "Volta em 16/01/2027". */
  short: string;
}

/** Quando a próxima edição começa. Null sem data conhecida. */
export function nextEdition({ next }: Standings, now = Date.now()): NextEdition | null {
  if (!next) return null;
  const { season, startsOn } = next;
  const today = isoDay.format(now);
  if (today === startsOn) return { season, verb: "começa", day: "hoje", short: "Volta hoje" };
  const day = longDay.format(new Date(`${startsOn}T12:00:00Z`)).replace(/^1 /, "1º ");
  const date = startsOn.split("-").reverse().join("/");
  return today < startsOn
    ? { season, verb: "começa em", day, short: `Volta em ${date}` }
    : { season, verb: "começou em", day, short: `Voltou em ${date}` };
}
