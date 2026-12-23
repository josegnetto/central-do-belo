import type { Match, MatchEvent, Stat } from "@/lib/types";
import type { TableRow } from "@/lib/rules/table";
import { REAL_STARTERS } from "./club";

/** O jogo do dia no exemplo. */
export const TODAY_ID = "p4";

export const MATCHES: Match[] = [
  { id: "a1", date: "2026-12-13T16:00:00-03:00", competition: "Amistoso", rival: "MAG", home: true, venue: "Almeidão", score: { belo: 1, rival: 0 } },
  { id: "a2", date: "2026-12-20T16:00:00-03:00", competition: "Amistoso", rival: "NAU", home: false, venue: "Aflitos", score: { belo: 1, rival: 2 } },
  { id: "p1", date: "2027-01-07T19:30:00-03:00", competition: "Paraibano", round: 1, rival: "ATL", home: true, venue: "Almeidão", score: { belo: 2, rival: 0 } },
  { id: "p2", date: "2027-01-11T20:00:00-03:00", competition: "Paraibano", round: 2, rival: "SOU", home: false, venue: "Marizão", score: { belo: 1, rival: 1 } },
  {
    id: "p3",
    date: "2027-01-17T16:00:00-03:00",
    competition: "Paraibano",
    round: 3,
    rival: "CSP",
    home: true,
    venue: "Almeidão",
    score: { belo: 3, rival: 1 },
    goals: [
      { team: "belo", player: "Pedrinho", shirt: 11, minute: 12 },
      { team: "rival", player: "Jonas", minute: 44 },
      { team: "belo", player: "Pedrinho", shirt: 11, minute: 58 },
      { team: "belo", player: "Érick", shirt: 19, minute: 80 },
    ],
  },
  { id: "p4", date: "2027-01-21T19:30:00-03:00", competition: "Paraibano", round: 4, rival: "TRE", home: true, venue: "Almeidão" },
  { id: "p5", date: "2027-01-25T16:00:00-03:00", competition: "Paraibano", round: 5, rival: "CAM", home: false, venue: "Amigão" },
  { id: "p6", date: "2027-01-29T20:00:00-03:00", competition: "Paraibano", round: 6, rival: "SBR", home: true, venue: "Almeidão" },
  { id: "p7", date: "2027-02-01T16:00:00-03:00", competition: "Paraibano", round: 7, rival: "NAC", home: false, venue: "Patos" },
  { id: "p8", date: "2027-02-05T18:00:00-03:00", competition: "Paraibano", round: 8, rival: "CRY", home: true, venue: "Almeidão" },
];

/** O que acontece no jogo de hoje, na ordem. */
export const LIVE_EVENTS: MatchEvent[] = [
  { minute: 23, kind: "gol", team: "belo", title: "Pedrinho", detail: "Gol do Belo, passe de Gabriel", shirt: 11 },
  { minute: 31, kind: "amarelo", team: "belo", title: "Bruno Sales", detail: "Cartão amarelo" },
  { minute: 52, kind: "gol", team: "rival", title: "Rafael Torres", detail: "Gol do Treze" },
  { minute: 61, kind: "troca", team: "belo", title: "Thiago Brito entra", detail: "Sai Érick Santos", shirt: 9 },
  { minute: 67, kind: "gol", team: "belo", title: "Thiago Brito", detail: "Gol do Belo, passe de Vitinho", shirt: 9 },
  { minute: 74, kind: "troca", team: "belo", title: "Juninho entra", detail: "Sai Felipe Duarte", shirt: 8 },
  { minute: 79, kind: "troca", team: "belo", title: "André Luiz entra", detail: "Sai Vitinho", shirt: 18 },
  { minute: 84, kind: "gol", team: "belo", title: "Matheus Nunes", detail: "Gol do Belo, passe de Gabriel", shirt: 7 },
];

export const BELO_FINAL = { belo: 3, rival: 1, first: 11 as const, starters: REAL_STARTERS };

/** Números do fim do jogo. Durante a partida eles crescem com o relógio. */
export const FINAL_STATS: Stat[] = [
  { label: "Posse de bola", belo: 58, rival: 42, percent: true },
  { label: "Finalizações", belo: 16, rival: 9 },
  { label: "No gol", belo: 7, rival: 3 },
  { label: "Escanteios", belo: 8, rival: 4 },
  { label: "Faltas", belo: 12, rival: 16 },
];

const row = (code: string, name: string, won: number, balance: number, points: number): TableRow => ({
  code,
  name,
  played: 3,
  won,
  balance,
  points,
});

/** Paraibano depois da terceira rodada. */
export const TABLE: TableRow[] = [
  row("TRE", "Treze", 3, 3, 9),
  row("BOT", "Botafogo-PB", 2, 4, 7),
  row("CAM", "Campinense", 2, 2, 7),
  row("SBR", "Serra Branca", 1, 1, 5),
  row("NAC", "Nacional", 1, 1, 4),
  row("CSP", "CSP", 1, -2, 3),
  row("ATL", "Atlético-PB", 1, -3, 3),
  row("SOU", "Sousa", 0, -2, 1),
  row("CRY", "Crystal", 0, -2, 1),
  row("POM", "Pombal", 0, -2, 1),
];
/** Quantos passam para a semifinal. */
export const QUALIFIED = 4;
