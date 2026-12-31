/**
 * Tipos da área "Belo em campo" (barra de dia de jogo, calendário e tabela).
 *
 * Eles descrevem o que as telas precisam, não o formato da API-Football: a
 * conversão fica em lib/football/api/map.ts e nenhum componente vê a resposta
 * original.
 */

/** Competições que têm página de classificação no site. */
export type CompetitionId = "paraibano" | "serie-c";

export interface StandingZone {
  /** Posições inclusivas, contadas a partir de 1. */
  from: number;
  to: number;
  kind: "classificacao" | "rebaixamento";
  label: string;
}

export interface Competition {
  id: CompetitionId;
  /** ID da liga na API-Football (Paraibano 603, Série C 75). */
  apiId: number;
  name: string;
  shortName: string;
  season: number;
  /** Caminho da tabela desta competição no site. */
  tablePath: string;
  zones: StandingZone[];
  /** Uma frase sobre o regulamento, mostrada abaixo da tabela. */
  formatNote: string;
}

/** A competição de um jogo. Vale também para as copas, que não têm tabela no site. */
export interface FixtureCompetition {
  /** "paraibano", "serie-c", "copa-do-brasil"... ou "liga-123" para uma que o site não conhece. */
  id: string;
  name: string;
  shortName: string;
  /** A classificação dela no site; null nas copas. */
  table: CompetitionId | null;
}

export interface Team {
  id: number;
  name: string;
  /** Sigla de três letras, usada onde o nome inteiro não cabe. */
  short: string;
  /** Escudo. Sem ele, o site desenha um círculo com a sigla na cor do time. */
  crest?: string;
  color: string;
}

export type FixtureStatus = "scheduled" | "live" | "finished" | "postponed" | "cancelled" | "abandoned";

export interface Fixture {
  id: number;
  /**
   * Id do jogo na API-Football. Sem ele não há placar ao vivo nem escalação do
   * técnico: é o caso dos dados de exemplo e dos jogos cadastrados à mão
   * (ver api/ajustes.ts).
   */
  apiId?: number;
  competition: FixtureCompetition;
  /** Temporada (o ano), quando vem da API. */
  season?: number;
  /** "4ª rodada", "Semifinal"... Vazio quando a fonte não informa. */
  round: string;
  /** Instante do início, em ISO (UTC). */
  kickoff: string;
  /** A data está marcada, mas o horário ainda não: `kickoff` serve só para a data. */
  timeTbd?: boolean;
  venue: string;
  city: string;
  home: Team;
  away: Team;
  status: FixtureStatus;
  homeGoals: number | null;
  awayGoals: number | null;
  /** Gols da decisão por pênaltis, quando houve. */
  shootout?: [number, number] | null;
}

export type FormResult = "V" | "E" | "D";

export interface StandingRow {
  position: number;
  team: Team;
  points: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  /** Últimos jogos, do mais antigo para o mais recente. */
  form: FormResult[];
}

export interface StandingStage {
  name: string;
  round: number;
  zones: StandingZone[];
  rows: StandingRow[];
}

export interface Standings {
  competition: Competition;
  /** Rodada mais recente já computada; 0 antes do campeonato começar. */
  round: number;
  rows: StandingRow[];
  /** Edição já encerrada: fica no ar até a nova ter a primeira rodada jogada. */
  closed?: boolean;
  /** A próxima edição e o dia em que ela começa ("2027-01-16"), quando a data já saiu. */
  next?: { season: number; startsOn: string };
  /** Grupos das fases seguintes (os quadrangulares da Série C): `rows` é a primeira fase. */
  stages?: StandingStage[];
  /** Quem ficou com o título, quando a edição já acabou. */
  champion?: string;
}
