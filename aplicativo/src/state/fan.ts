import {
  BELO_FINAL, FAN_CURVE, LIVE_EVENTS, MATCHES, NEAR_AFTER, NEAR_BEFORE, NEAR_NEWCOMER, NEWCOMER_CURVE, ROUND_CURVE,
  SAMPLE_FAN, SAMPLE_POSITION, SAMPLE_ROUNDS, TABLE, TODAY_ID, TODAY_LEADERS, TEAMS,
} from "@/lib/data";
import { countPicks } from "@/lib/rules/lineup";
import { scoreMatch, type Score } from "@/lib/rules/points";
import { projectedPosition } from "@/lib/rules/ranking";
import { streakOf, type RoundPlayed, type Streak } from "@/lib/rules/streak";
import { applyMatch, type TableRow } from "@/lib/rules/table";
import type { Match, PlayedRound, RankedFan } from "@/lib/types";
import { app, type AppState } from "./app";
import { useStore } from "@/state/createStore";

export interface FanView {
  isNew: boolean;
  /** Já saiu o resultado do jogo de hoje. */
  finished: boolean;
  /** O jogo de hoje é hoje mesmo. Falso só no dia seguinte. */
  matchday: boolean;
  name: string;
  shirtName: string;
  number: number;
  rounds: PlayedRound[];
  points: number;
  /** Nulo enquanto a pessoa ainda não pontuou. */
  position: number | null;
  before: { points: number; position: number | null };
  streak: Streak;
  /** Pontos do jogo de hoje, quando ele acaba. */
  today: Score | null;
  /** Mandou palpite ou time para o jogo de hoje. */
  played: boolean;
  /** Jogos em que palpitou, um por rodada desde que entrou. */
  record: RoundPlayed[];
}

export function deriveFan(state: Pick<AppState, "fan" | "account" | "moment" | "guess" | "lineup">): FanView {
  const isNew = state.fan !== "exemplo";
  const account = state.account ?? SAMPLE_FAN;
  const finished = state.moment === "depois" || state.moment === "semjogo";
  const past = isNew ? [] : SAMPLE_ROUNDS;
  const pastPoints = past.reduce((sum, round) => sum + round.total, 0);
  const played = state.guess !== null || countPicks(state.lineup) > 0;
  const today = finished ? scoreMatch(state.guess, state.lineup?.picks ?? null, BELO_FINAL) : null;

  const rounds: PlayedRound[] =
    today && played
      ? [
          ...past,
          {
            matchId: TODAY_ID,
            round: 4,
            ...today,
            position: projectedPosition(ROUND_CURVE, today.total),
            leaders: TODAY_LEADERS,
          },
        ]
      : [...past];

  const points = pastPoints + (today?.total ?? 0);
  const startPosition = isNew ? null : SAMPLE_POSITION;
  const position = today
    ? isNew && today.total === 0
      ? null
      : projectedPosition(isNew ? NEWCOMER_CURVE : FAN_CURVE, today.total)
    : startPosition;

  const record: RoundPlayed[] = past.map(() => "palpitou");
  if (finished) record.push(played ? "palpitou" : "faltou");

  return {
    isNew,
    finished,
    matchday: state.moment !== "semjogo",
    name: account.name,
    shirtName: account.shirtName,
    number: account.number,
    rounds,
    points,
    position,
    before: { points: pastPoints, position: startPosition },
    streak: streakOf(record),
    today,
    played,
    record,
  };
}

/** Um torcedor na lista, com o lugar já calculado. */
export interface Neighbor extends RankedFan {
  position: number;
  me: boolean;
}

/** Quem está logo acima e logo abaixo, já com a pessoa no meio. */
export function neighbors(fan: FanView, around = 2): Neighbor[] {
  if (fan.position === null) return [];
  const others = fan.isNew ? NEAR_NEWCOMER : fan.finished ? NEAR_AFTER : NEAR_BEFORE;
  const above = others.filter((o) => o.points > fan.points).sort((a, b) => a.points - b.points);
  const below = others.filter((o) => o.points <= fan.points).sort((a, b) => b.points - a.points);
  const mine = fan.position;
  return [
    ...above.slice(0, around).map((o, i) => ({ ...o, position: mine - 1 - i, me: false })).reverse(),
    { name: fan.name, points: fan.points, position: mine, me: true },
    ...below.slice(0, around).map((o, i) => ({ ...o, position: mine + 1 + i, me: false })),
  ];
}

/** Primeiro acima da pessoa: é quem ela tenta passar. */
export function target(fan: FanView): Neighbor | null {
  const list = neighbors(fan, 1);
  const me = list.findIndex((n) => n.me);
  return me > 0 ? list[me - 1] : null;
}

/** Jogos do Belo, com o de hoje já com placar quando acaba. */
export function matchesAt(finished: boolean): Match[] {
  if (!finished) return MATCHES;
  const goals = LIVE_EVENTS.filter((e) => e.kind === "gol").map((e) => ({
    team: e.team, player: e.title, shirt: e.shirt, minute: e.minute,
  }));
  return MATCHES.map((m) =>
    m.id === TODAY_ID ? { ...m, score: { belo: BELO_FINAL.belo, rival: BELO_FINAL.rival }, goals } : m,
  );
}

export function tableAt(finished: boolean): TableRow[] {
  return finished ? applyMatch(TABLE, "BOT", "TRE", BELO_FINAL.belo - BELO_FINAL.rival) : TABLE;
}

export const todayMatch = MATCHES.find((m) => m.id === TODAY_ID)!;
/** Primeiro jogo ainda sem placar. */
export const nextMatch = (finished: boolean) => matchesAt(finished).find((m) => !m.score)!;
/** "Belo × Treze" ou "Campinense × Belo". */
export function fixtureName(match: Match): string {
  const rival = TEAMS[match.rival].short;
  return match.home ? `Belo × ${rival}` : `${rival} × Belo`;
}

export function useFan(): FanView {
  return deriveFan(useStore(app, (s) => s));
}
