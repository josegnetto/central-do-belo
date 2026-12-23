/**
 * Tipos da área "Belo em campo" (barra de dia de jogo, calendário e tabela).
 *
 * Eles descrevem o que as telas precisam, não o formato da API-Football: quando
 * a integração entrar, a função que busca os dados converte a resposta da API
 * para estes tipos e nenhum componente precisa mudar.
 */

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

export interface Team {
  id: number;
  name: string;
  /** Sigla de três letras, usada onde o nome inteiro não cabe. */
  short: string;
  /** Escudo. Sem ele, o site desenha um círculo com a sigla na cor do time. */
  crest?: string;
  color: string;
}

export type FixtureStatus = "scheduled" | "finished";

export interface Fixture {
  id: number;
  competition: CompetitionId;
  /** Temporada (o ano), quando vem da API. */
  season?: number;
  round: string;
  /** Instante do início, em ISO (UTC). */
  kickoff: string;
  venue: string;
  city: string;
  home: Team;
  away: Team;
  status: FixtureStatus;
  homeGoals: number | null;
  awayGoals: number | null;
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

export interface Standings {
  competition: Competition;
  /** Rodada mais recente já computada; 0 antes do campeonato começar. */
  round: number;
  rows: StandingRow[];
}
