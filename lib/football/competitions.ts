import type { Competition, CompetitionId, FixtureCompetition, StandingZone } from "./types";

/**
 * As competições do Belo: as duas com página de classificação (Paraibano e
 * Série C) e as copas (a Recopa entre elas), que aparecem no calendário, na barra do topo e na página
 * do jogo, mas não têm tabela no site.
 */

/** Quantos passam de fase e quantos caem, para pintar as faixas da tabela. */
const RULES: Record<CompetitionId, { advance: number; label: string; relegated: number }> = {
  paraibano: { advance: 4, label: "Semifinal", relegated: 2 },
  "serie-c": { advance: 8, label: "Segunda fase", relegated: 2 },
};

/** As faixas pelo tamanho da tabela: o número de clubes muda de um ano para outro. */
export function zonesFor(id: CompetitionId, size: number): StandingZone[] {
  const { advance, label, relegated } = RULES[id];
  if (size < advance + relegated) return [];
  return [
    { from: 1, to: advance, kind: "classificacao", label },
    { from: size - relegated + 1, to: size, kind: "rebaixamento", label: "Rebaixamento" },
  ];
}

export const COMPETITIONS: Record<CompetitionId, Competition> = {
  paraibano: {
    id: "paraibano",
    apiId: 603,
    name: "Campeonato Paraibano",
    shortName: "Paraibano",
    season: 2027,
    tablePath: "/tabela",
    zones: zonesFor("paraibano", 10),
    formatNote:
      "Primeira fase em turno único. Os quatro primeiros vão à semifinal; os dois últimos caem para a segunda divisão.",
  },
  "serie-c": {
    id: "serie-c",
    apiId: 75,
    name: "Brasileirão Série C",
    shortName: "Série C",
    season: 2027,
    tablePath: "/tabela/serie-c",
    zones: zonesFor("serie-c", 24),
    formatNote:
      "Primeira fase em turno único. Os oito primeiros seguem na disputa pelo acesso; os dois últimos caem para a Série D.",
  },
};

export const COMPETITION_LIST: Competition[] = [COMPETITIONS.paraibano, COMPETITIONS["serie-c"]];

/** As copas conhecidas, pelo id da liga na API-Football. */
const CUPS: Record<number, FixtureCompetition> = {
  73: { id: "copa-do-brasil", name: "Copa do Brasil", shortName: "Copa do Brasil", table: null },
  612: { id: "copa-do-nordeste", name: "Copa do Nordeste", shortName: "Copa do Nordeste", table: null },
};

/** O jogo único que abre o ano. Sem id: a API não o publicava em janeiro de 2027. */
const RECOPA: FixtureCompetition = { id: "recopa", name: "Recopa Paraíba", shortName: "Recopa", table: null };

function withTable(id: CompetitionId): FixtureCompetition {
  const { name, shortName } = COMPETITIONS[id];
  return { id, name, shortName, table: id };
}

/** Todas as competições que o site conhece pelo nome curto ("paraibano", "copa-do-brasil"...). */
export const FIXTURE_COMPETITIONS: Record<string, FixtureCompetition> = Object.fromEntries(
  [withTable("paraibano"), withTable("serie-c"), RECOPA, ...Object.values(CUPS)].map((c) => [c.id, c]),
);

/** As ligas da API-Football que o site acompanha: id lá e competição aqui. */
export const LEAGUES: [apiId: number, competition: FixtureCompetition][] = [
  ...COMPETITION_LIST.map((c): [number, FixtureCompetition] => [c.apiId, FIXTURE_COMPETITIONS[c.id]]),
  ...Object.entries(CUPS).map(([apiId, cup]): [number, FixtureCompetition] => [Number(apiId), cup]),
];

/**
 * A competição de um jogo a partir da liga da API. Uma liga oficial que o site
 * não conhece entra com o nome que a API der; amistoso fica de fora (null).
 */
export function competitionForLeague(league: { id: number; name?: string | null }): FixtureCompetition | null {
  const known = LEAGUES.find(([apiId]) => apiId === league.id);
  if (known) return known[1];
  const name = league.name?.trim();
  if (!name || /friendl|amisto/i.test(name)) return null;
  // Se a API publicar a Recopa, é o mesmo jogo cadastrado à mão (ver api/ajustes.ts).
  if (/recopa (da )?para/i.test(name)) return RECOPA;
  return { id: `liga-${league.id}`, name, shortName: name, table: null };
}
