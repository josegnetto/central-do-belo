import { APP_TIME_ZONE, saoPauloLocalToUtcIso } from "@/lib/format";
import type { Competition, CompetitionId, Fixture, Standings, StandingRow, Team } from "./types";
import { FORMATIONS, type FanVote, type SquadPlayer } from "./lineup";

/**
 * DADOS DE EXEMPLO. Placares, datas e classificação abaixo são inventados e
 * servem só para mostrar ao cliente como a área "Belo em campo" fica no site
 * antes da contratação da API-Football. Nada aqui é resultado real.
 *
 * As datas são calculadas a partir de hoje, para a prévia estar sempre num
 * "dia de jogo": o jogo da 4ª rodada cai no dia em que a página é gerada.
 */

export const COMPETITIONS: Record<CompetitionId, Competition> = {
  paraibano: {
    id: "paraibano",
    apiId: 603,
    name: "Campeonato Paraibano",
    shortName: "Paraibano",
    season: 2027,
    tablePath: "/tabela",
    zones: [
      { from: 1, to: 4, kind: "classificacao", label: "Semifinal" },
      { from: 9, to: 10, kind: "rebaixamento", label: "Rebaixamento" },
    ],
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
    zones: [
      { from: 1, to: 8, kind: "classificacao", label: "Segunda fase" },
      { from: 17, to: 20, kind: "rebaixamento", label: "Rebaixamento" },
    ],
    formatNote:
      "Primeira fase em turno único. Os oito primeiros seguem na disputa pelo acesso; os quatro últimos caem para a Série D.",
  },
};

let nextTeamId = 1;
function team(name: string, short: string, color: string, crest?: string): Team {
  return { id: nextTeamId++, name, short, color, crest };
}

export const BOTAFOGO_PB = team("Botafogo-PB", "BOT", "#111111", "/escudo-600.png");

const T = {
  treze: team("Treze", "TRE", "#2b2b2b"),
  campinense: team("Campinense", "CAM", "#c8102e"),
  sousa: team("Sousa", "SOU", "#d4a106"),
  csp: team("CSP", "CSP", "#1d4ed8"),
  serraBranca: team("Serra Branca", "SBR", "#2563eb"),
  nacional: team("Nacional de Patos", "NAC", "#15803d"),
  crystal: team("São Paulo Crystal", "SPC", "#b91c1c"),
  atletico: team("Atlético-PB", "ATL", "#991b1b"),
  lagoaSeca: team("Sport Lagoa Seca", "SLS", "#dc2626"),
  nautico: team("Náutico", "NAU", "#b91c1c"),
  ypiranga: team("Ypiranga-RS", "YPI", "#facc15"),
};

/** Dia de hoje no horário de Brasília, como "AAAA-MM-DD". */
function todayInBrasilia(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE }).format(new Date());
}

/** Instante (ISO, UTC) do dia `offset` em relação a hoje, no horário `hhmm` de Brasília. */
function kickoff(offset: number, hhmm: string): string {
  const [y, m, d] = todayInBrasilia().split("-").map(Number);
  const day = new Date(Date.UTC(y, m - 1, d + offset)).toISOString().slice(0, 10);
  return saoPauloLocalToUtcIso(`${day}T${hhmm}`)!;
}

let nextFixtureId = 1;
function fixture(
  competition: CompetitionId,
  round: string,
  dayOffset: number,
  time: string,
  home: Team,
  away: Team,
  venue: string,
  city: string,
  score?: [number, number],
): Fixture {
  return {
    id: nextFixtureId++,
    competition,
    round,
    kickoff: kickoff(dayOffset, time),
    venue,
    city,
    home,
    away,
    status: score ? "finished" : "scheduled",
    homeGoals: score ? score[0] : null,
    awayGoals: score ? score[1] : null,
  };
}

export function sampleFixtures(): Fixture[] {
  nextFixtureId = 1;
  const almeidao = ["Almeidão", "João Pessoa"] as const;
  return [
    fixture("paraibano", "1ª rodada", -14, "16:00", BOTAFOGO_PB, T.atletico, ...almeidao, [2, 0]),
    fixture("paraibano", "2ª rodada", -10, "20:00", T.sousa, BOTAFOGO_PB, "Marizão", "Sousa", [1, 1]),
    fixture("paraibano", "3ª rodada", -4, "16:00", BOTAFOGO_PB, T.csp, ...almeidao, [3, 1]),
    fixture("paraibano", "4ª rodada", 0, "19:30", BOTAFOGO_PB, T.treze, ...almeidao),
    fixture("paraibano", "5ª rodada", 4, "16:00", T.campinense, BOTAFOGO_PB, "Amigão", "Campina Grande"),
    fixture("paraibano", "6ª rodada", 8, "20:00", BOTAFOGO_PB, T.serraBranca, ...almeidao),
    fixture("paraibano", "7ª rodada", 11, "16:00", T.nacional, BOTAFOGO_PB, "José Cavalcanti", "Patos"),
    fixture("paraibano", "8ª rodada", 15, "18:00", BOTAFOGO_PB, T.crystal, ...almeidao),
    fixture("paraibano", "9ª rodada", 18, "16:00", T.lagoaSeca, BOTAFOGO_PB, "Amigão", "Campina Grande"),
    fixture("serie-c", "1ª rodada", 46, "19:00", BOTAFOGO_PB, T.nautico, ...almeidao),
    fixture("serie-c", "2ª rodada", 53, "17:00", T.ypiranga, BOTAFOGO_PB, "Colosso da Lagoa", "Erechim"),
  ];
}

type RowSeed = [Team, number, number, number, number, number, string];

function rows(seeds: RowSeed[]): StandingRow[] {
  return seeds.map(([t, won, drawn, lost, gf, ga, form], index) => ({
    position: index + 1,
    team: t,
    points: won * 3 + drawn,
    played: won + drawn + lost,
    won,
    drawn,
    lost,
    goalsFor: gf,
    goalsAgainst: ga,
    form: form.split("") as StandingRow["form"],
  }));
}

export function sampleStandings(id: CompetitionId): Standings {
  if (id === "paraibano") {
    return {
      competition: COMPETITIONS.paraibano,
      round: 3,
      rows: rows([
        [BOTAFOGO_PB, 2, 1, 0, 6, 2, "VEV"],
        [T.treze, 2, 1, 0, 5, 2, "VVE"],
        [T.campinense, 2, 0, 1, 5, 3, "VDV"],
        [T.sousa, 1, 2, 0, 4, 3, "EEV"],
        [T.serraBranca, 1, 1, 1, 3, 3, "VED"],
        [T.csp, 1, 1, 1, 4, 5, "VED"],
        [T.nacional, 1, 0, 2, 3, 5, "DVD"],
        [T.crystal, 0, 2, 1, 2, 4, "EDE"],
        [T.atletico, 0, 2, 1, 1, 4, "DEE"],
        [T.lagoaSeca, 0, 1, 2, 2, 5, "DDE"],
      ]),
    };
  }

  // A Série C ainda não começou na prévia: a tabela sai zerada, em ordem
  // alfabética, como a API devolve antes da primeira rodada.
  const serieC = [
    "ABC",
    "Anápolis",
    "Botafogo-PB",
    "Brusque",
    "Caxias",
    "Confiança",
    "Figueirense",
    "Floresta",
    "Guarani",
    "Itabaiana",
    "Ituano",
    "Londrina",
    "Maranhão",
    "Náutico",
    "Retrô",
    "São Bernardo",
    "Tombense",
    "Volta Redonda",
    "Ypiranga-RS",
    "Amazonas",
  ]
    .sort((a, b) => a.localeCompare(b, "pt-BR"))
    .map((name) =>
      name === "Botafogo-PB"
        ? BOTAFOGO_PB
        : name === "Náutico"
          ? T.nautico
          : name === "Ypiranga-RS"
            ? T.ypiranga
            : team(name, name.normalize("NFD").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase(), "#3f3f46"),
    );

  return {
    competition: COMPETITIONS["serie-c"],
    round: 0,
    rows: rows(serieC.map((t) => [t, 0, 0, 0, 0, 0, ""] as RowSeed)),
  };
}

/* --------------------------- Elenco de exemplo --------------------------- */


/**
 * Elenco FICTÍCIO do Belo, só para a prévia do "Monte sua escalação". Os nomes
 * são inventados; com a API-Football, o elenco real (com fotos) vem da rota de
 * elencos dela.
 */
export const SAMPLE_SQUAD: SquadPlayer[] = [
  { id: 101, name: "Rafael Lima", number: 1, position: "GOL" },
  { id: 102, name: "Diogo Alves", number: 12, position: "GOL" },
  { id: 103, name: "Caio Mendes", number: 2, position: "LAT" },
  { id: 104, name: "Wesley Rocha", number: 13, position: "LAT" },
  { id: 105, name: "Lucas Prado", number: 6, position: "LAT" },
  { id: 106, name: "Ítalo Dias", number: 16, position: "LAT" },
  { id: 107, name: "Bruno Sales", number: 3, position: "ZAG" },
  { id: 108, name: "Henrique Paz", number: 4, position: "ZAG" },
  { id: 109, name: "Marcão", number: 14, position: "ZAG" },
  { id: 110, name: "Tiago Nery", number: 15, position: "ZAG" },
  { id: 111, name: "Felipe Duarte", number: 5, position: "VOL" },
  { id: 112, name: "Juninho", number: 8, position: "VOL" },
  { id: 113, name: "Renan Costa", number: 17, position: "VOL" },
  { id: 114, name: "Gabriel Sousa", number: 10, position: "MEI" },
  { id: 115, name: "Vitinho", number: 20, position: "MEI" },
  { id: 116, name: "André Luiz", number: 18, position: "MEI" },
  { id: 117, name: "Matheus Nunes", number: 7, position: "ATA" },
  { id: 118, name: "Pedrinho", number: 11, position: "ATA" },
  { id: 119, name: "Thiago Brito", number: 9, position: "ATA" },
  { id: 120, name: "Érick Santos", number: 19, position: "ATA" },
  { id: 121, name: "Kauã", number: 21, position: "ATA" },
];

/**
 * Escalação do técnico para o jogo de exemplo (a mesma do roteiro do jogo ao
 * vivo simulado, em lib/football/live.ts). Difere da escolha da torcida em dois
 * lugares, para a comparação ter o que mostrar: Tiago Nery na zaga e Érick
 * Santos no ataque.
 */
export const SAMPLE_OFFICIAL_XI: { formation: string; picks: Record<string, number> } = {
  formation: "4-3-3",
  picks: {
    gol: 101, // Rafael Lima
    "defesa-1": 105, // Lucas Prado (LE)
    "defesa-2": 107, // Bruno Sales
    "defesa-3": 110, // Tiago Nery
    "defesa-4": 103, // Caio Mendes (LD)
    "meio-1": 114, // Gabriel Sousa
    "meio-2": 111, // Felipe Duarte (VOL)
    "meio-3": 115, // Vitinho
    "ataque-1": 118, // Pedrinho (PE)
    "ataque-2": 120, // Érick Santos (ATA)
    "ataque-3": 117, // Matheus Nunes (PD)
  },
};

/**
 * Votos inventados para o painel mostrar a "Escalação da torcida" antes de
 * existir voto de verdade. Sorteio com semente fixa: o resultado é sempre o
 * mesmo e tem uma disputa no ataque (Thiago Brito x Érick Santos).
 */
export function sampleFanVotes(count = 412): FanVote[] {
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const pick = <T,>(options: [T, number][]): T => {
    let r = random() * options.reduce((sum, [, w]) => sum + w, 0);
    for (const [value, weight] of options) {
      r -= weight;
      if (r <= 0) return value;
    }
    return options[0][0];
  };

  const preferences: Record<string, [number, number][]> = {
    GOL: [[101, 9], [102, 1]],
    LD: [[103, 7], [104, 3]],
    LE: [[105, 6], [106, 4]],
    ZAG: [[107, 5], [108, 4], [109, 3], [110, 1]],
    VOL: [[111, 7], [112, 4], [113, 2]],
    MEI: [[114, 8], [115, 4], [116, 2]],
    MD: [[115, 5], [117, 4], [116, 2]],
    ME: [[116, 4], [118, 5], [115, 2]],
    PD: [[117, 7], [121, 3]],
    PE: [[118, 7], [121, 2], [115, 1]],
    ATA: [[119, 54], [120, 46]],
  };

  return Array.from({ length: count }, () => {
    const formation = pick<string>([["4-3-3", 48], ["4-4-2", 22], ["4-2-3-1", 18], ["3-5-2", 7], ["5-3-2", 5]]);
    const used = new Set<number>();
    const players = FORMATIONS[formation].slots.map((slot) => {
      const options = preferences[slot.role].filter(([id]) => !used.has(id));
      const fallback = SAMPLE_SQUAD.find((p) => slot.fits.includes(p.position) && !used.has(p.id))!;
      const playerId = options.length ? pick(options) : fallback.id;
      used.add(playerId);
      return { slot: slot.id, playerId };
    });
    const captains = ([[119, 34], [114, 30], [117, 14], [111, 8], [101, 6]] as [number, number][]).filter(([id]) =>
      used.has(id),
    );
    // Uns 15% não escolhem capitão.
    const captain = captains.length && random() > 0.15 ? pick(captains) : null;
    return { formation, players, captain };
  });
}
