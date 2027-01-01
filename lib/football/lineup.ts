/**
 * "Monte sua escalação": formações, posições no campo e a soma dos votos.
 *
 * Tudo aqui é puro (sem banco, sem navegador), para valer igual na página do
 * torcedor, na rota que recebe o voto e no painel que mostra o resultado.
 */

export type PlayerPosition = "GOL" | "ZAG" | "LAT" | "VOL" | "MEI" | "ATA";

export const POSITION_LABEL: Record<PlayerPosition, string> = {
  GOL: "Goleiro",
  ZAG: "Zagueiro",
  LAT: "Lateral",
  VOL: "Volante",
  MEI: "Meia",
  ATA: "Atacante",
};

export const POSITION_PLURAL: Record<PlayerPosition, string> = {
  GOL: "Goleiros",
  LAT: "Laterais",
  ZAG: "Zagueiros",
  VOL: "Volantes",
  MEI: "Meias",
  ATA: "Atacantes",
};

/** A ordem das listas de jogadores, do gol ao ataque. */
export const POSITION_ORDER: PlayerPosition[] = ["GOL", "LAT", "ZAG", "VOL", "MEI", "ATA"];

export interface SquadPlayer {
  id: number;
  /** Nome como aparece no campo e na arte (o apelido do jogador). */
  name: string;
  /** 0 = ainda sem camisa: aparecem as iniciais. */
  number: number;
  position: PlayerPosition;
  /** Endereço da foto no próprio site (ver lib/elenco/shared.ts). */
  photo?: string;
  /** Saiu do elenco pelo mercado. Só aparece em votos e links antigos, nunca no montador. */
  departed?: boolean;
}

/** O que vai dentro do círculo do jogador: a camisa ou, sem número, as iniciais. */
export function shirtText({ name, number }: { name: string; number: number }): string {
  if (number > 0) return String(number);
  const words = name.trim().split(/\s+/);
  return (words.length > 1 ? words[0][0] + words[words.length - 1][0] : words[0].slice(0, 2)).toUpperCase();
}

/** Só o sobrenome, como nas transmissões: "Matheus Nunes" → "Nunes", "Daniel Cruz Jr" → "Cruz Jr". */
export function compactName(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length < 2 || name.length <= 9) return name;
  return words.slice(words[words.length - 1].length <= 3 ? -2 : -1).join(" ");
}

/** Espaço para o nome no campo, em % da largura dele, sem encostar no vizinho de linha. */
export function nameRoom(spot: { x: number; y: number }, all: { x: number; y: number }[]): number {
  const gaps = all.filter((o) => o !== spot && Math.abs(o.y - spot.y) < 6).map((o) => Math.abs(o.x - spot.x));
  return Math.min(30, ...gaps) - 1.5;
}

export type Line = "gol" | "defesa" | "meio" | "ataque";

export const LINE_LABEL: Record<Line, string> = {
  gol: "Goleiro",
  defesa: "Defesa",
  meio: "Meio-campo",
  ataque: "Ataque",
};

/** Função no campo; define quem o site sugere para a vaga. */
type Role = "GOL" | "LD" | "ZAG" | "LE" | "VOL" | "MEI" | "MD" | "ME" | "PD" | "PE" | "ATA";

const ROLE_LABEL: Record<Role, string> = {
  GOL: "Goleiro",
  LD: "Lateral direito",
  ZAG: "Zagueiro",
  LE: "Lateral esquerdo",
  VOL: "Volante",
  MEI: "Meia",
  MD: "Meia pela direita",
  ME: "Meia pela esquerda",
  PD: "Ponta direita",
  PE: "Ponta esquerda",
  ATA: "Centroavante",
};

const ROLE_FITS: Record<Role, PlayerPosition[]> = {
  GOL: ["GOL"],
  LD: ["LAT"],
  LE: ["LAT"],
  ZAG: ["ZAG", "VOL"],
  VOL: ["VOL", "MEI"],
  MEI: ["MEI", "VOL"],
  MD: ["MEI", "ATA", "LAT"],
  ME: ["MEI", "ATA", "LAT"],
  PD: ["ATA", "MEI"],
  PE: ["ATA", "MEI"],
  ATA: ["ATA"],
};

export interface Slot {
  /** Estável dentro da formação: "gol", "defesa-1", "meio-2"... */
  id: string;
  role: Role;
  label: string;
  line: Line;
  /** Posição no campo, em %: x da esquerda para a direita, y do ataque (0) ao gol (100). */
  x: number;
  y: number;
  fits: PlayerPosition[];
}

export interface Formation {
  id: string;
  slots: Slot[];
}

/**
 * Cada formação é escrita da defesa para o ataque, uma fileira por linha do
 * campo. A fileira diz a que setor pertence, porque o mesmo papel muda de setor
 * conforme o esquema: no 4-2-3-1 os pontas são do meio, no 4-3-3 são do ataque.
 */
const FORMATION_ROWS: Record<string, { line: Line; roles: Role[] }[]> = {
  "4-3-3": [
    { line: "defesa", roles: ["LE", "ZAG", "ZAG", "LD"] },
    { line: "meio", roles: ["MEI", "VOL", "MEI"] },
    { line: "ataque", roles: ["PE", "ATA", "PD"] },
  ],
  "4-4-2": [
    { line: "defesa", roles: ["LE", "ZAG", "ZAG", "LD"] },
    { line: "meio", roles: ["ME", "VOL", "VOL", "MD"] },
    { line: "ataque", roles: ["ATA", "ATA"] },
  ],
  "4-2-3-1": [
    { line: "defesa", roles: ["LE", "ZAG", "ZAG", "LD"] },
    { line: "meio", roles: ["VOL", "VOL"] },
    { line: "meio", roles: ["PE", "MEI", "PD"] },
    { line: "ataque", roles: ["ATA"] },
  ],
  "3-5-2": [
    { line: "defesa", roles: ["ZAG", "ZAG", "ZAG"] },
    { line: "meio", roles: ["LE", "VOL", "MEI", "VOL", "LD"] },
    { line: "ataque", roles: ["ATA", "ATA"] },
  ],
  "3-4-3": [
    { line: "defesa", roles: ["ZAG", "ZAG", "ZAG"] },
    { line: "meio", roles: ["LE", "VOL", "VOL", "LD"] },
    { line: "ataque", roles: ["PE", "ATA", "PD"] },
  ],
  "5-3-2": [
    { line: "defesa", roles: ["LE", "ZAG", "ZAG", "ZAG", "LD"] },
    { line: "meio", roles: ["VOL", "MEI", "VOL"] },
    { line: "ataque", roles: ["ATA", "ATA"] },
  ],
};

function buildFormation(id: string): Formation {
  return { id, slots: slotsFor(FORMATION_ROWS[id]) };
}

/** As vagas no campo a partir das fileiras, da defesa para o ataque. */
function slotsFor(rows: { line: Line; roles: Role[] }[]): Slot[] {
  const slots: Slot[] = [
    { id: "gol", role: "GOL", label: ROLE_LABEL.GOL, line: "gol", x: 50, y: 90, fits: ROLE_FITS.GOL },
  ];
  const counters: Record<Line, number> = { gol: 0, defesa: 0, meio: 0, ataque: 0 };

  // Fileiras distribuídas entre a defesa (y=72) e o ataque (y=16).
  rows.forEach((row, rowIndex) => {
    const y = rows.length === 1 ? 44 : 72 - (rowIndex * (72 - 16)) / (rows.length - 1);
    row.roles.forEach((role, i) => {
      const n = row.roles.length;
      const x = n === 1 ? 50 : 12 + ((100 - 24) * i) / (n - 1);
      counters[row.line] += 1;
      slots.push({
        id: `${row.line}-${counters[row.line]}`,
        role,
        label: ROLE_LABEL[role],
        line: row.line,
        x: n === 2 ? 50 + (i === 0 ? -16 : 16) : n === 3 ? 50 + (i - 1) * 26 : x,
        y,
        fits: ROLE_FITS[role],
      });
    });
  });

  return slots;
}

/**
 * As vagas de um desenho qualquer, pelo tamanho de cada fileira ([3, 4, 2, 1]).
 * É o que desenha a escalação do técnico: ele pode usar um esquema que o
 * montador da torcida não oferece.
 */
export function slotsFromRows(sizes: number[]): Slot[] {
  return slotsFor(
    sizes.map((size, index) => {
      const [line, role]: [Line, Role] =
        index === 0 ? ["defesa", "ZAG"] : index === sizes.length - 1 ? ["ataque", "ATA"] : ["meio", "MEI"];
      return { line, roles: Array<Role>(size).fill(role) };
    }),
  );
}

export const FORMATION_IDS = Object.keys(FORMATION_ROWS);
export const FORMATIONS: Record<string, Formation> = Object.fromEntries(
  FORMATION_IDS.map((id) => [id, buildFormation(id)]),
);
export const DEFAULT_FORMATION = "4-3-3";

/** Vaga → id do jogador. */
export type Picks = Record<string, number>;

/**
 * Leva os jogadores para outra formação sem perder o que o torcedor já montou:
 * cada um fica no mesmo setor quando há vaga, e quem sobra vai para a primeira
 * vaga livre.
 */
export function remapPicks(picks: Picks, from: string, to: string): Picks {
  const fromSlots = FORMATIONS[from]?.slots ?? [];
  const toSlots = FORMATIONS[to].slots;
  const next: Picks = {};
  const leftovers: number[] = [];

  const byLine = new Map<Line, number[]>();
  for (const slot of fromSlots) {
    const playerId = picks[slot.id];
    if (playerId === undefined) continue;
    byLine.set(slot.line, [...(byLine.get(slot.line) ?? []), playerId]);
  }

  for (const slot of toSlots) {
    const queue = byLine.get(slot.line);
    if (queue && queue.length > 0) next[slot.id] = queue.shift()!;
  }
  for (const queue of byLine.values()) leftovers.push(...queue);
  for (const slot of toSlots) {
    if (next[slot.id] === undefined && leftovers.length > 0) next[slot.id] = leftovers.shift()!;
  }
  return next;
}

export function isComplete(picks: Picks, formation: string): boolean {
  return FORMATIONS[formation].slots.every((slot) => picks[slot.id] !== undefined);
}

/* ---------------------------- Soma dos votos ---------------------------- */

export interface FanVote {
  formation: string;
  /** Lista de { slot, playerId }, como é gravada no banco. */
  players: { slot: string; playerId: number }[];
  captain?: number | null;
}

export interface CrowdSlot {
  slot: Slot;
  playerId: number | null;
  /** Fatia dos votos nesta formação que puseram este jogador nesta vaga. */
  share: number;
}

export interface LineRanking {
  line: Line;
  players: { playerId: number; share: number; votes: number }[];
}

export interface CrowdResult {
  total: number;
  formations: { id: string; votes: number; share: number }[];
  /** A escalação da torcida, na formação mais votada. */
  formation: string;
  lineup: CrowdSlot[];
  /** Quem mais foi escalado em cada setor, contando todas as formações. */
  byLine: LineRanking[];
  /** Capitão mais escolhido, entre quem escolheu um. */
  captain: { playerId: number; share: number } | null;
}

/**
 * Soma os votos. Com `eligible`, só contam os jogadores que ainda estão no
 * elenco: quem saiu pelo mercado depois do voto não entra na escalação da
 * torcida (a vaga dele fica para o próximo mais votado).
 */
export function aggregateVotes(rawVotes: FanVote[], eligible?: ReadonlySet<number>): CrowdResult {
  const votes: FanVote[] = eligible
    ? rawVotes.map((vote) => ({
        ...vote,
        players: vote.players.filter((p) => eligible.has(p.playerId)),
        captain: vote.captain != null && eligible.has(vote.captain) ? vote.captain : null,
      }))
    : rawVotes;
  const total = votes.length;
  const formationCount = new Map<string, number>();
  for (const vote of votes) formationCount.set(vote.formation, (formationCount.get(vote.formation) ?? 0) + 1);

  const formations = [...formationCount.entries()]
    .map(([id, count]) => ({ id, votes: count, share: total ? count / total : 0 }))
    .sort((a, b) => b.votes - a.votes);
  const formation = formations[0]?.id ?? DEFAULT_FORMATION;
  const slots = FORMATIONS[formation].slots;

  // Vagas da mesma função (os dois zagueiros, os dois meias do 4-3-3) são
  // contadas juntas: quem pôs o Bruno na zaga votou nele, seja do lado direito
  // ou do esquerdo. Cada grupo fica com os mais votados, tantos quantas forem
  // as vagas, e o mesmo jogador não entra em dois grupos: fica no de mais votos.
  const winners = votes.filter((vote) => vote.formation === formation);
  const groupOf = (slot: Slot) => `${slot.line}:${slot.role}`;
  const slotById = new Map(slots.map((slot) => [slot.id, slot]));
  const perGroup = new Map<string, Map<number, number>>();
  for (const vote of winners) {
    for (const { slot: slotId, playerId } of vote.players) {
      const slot = slotById.get(slotId);
      if (!slot) continue;
      const counts = perGroup.get(groupOf(slot)) ?? new Map<number, number>();
      counts.set(playerId, (counts.get(playerId) ?? 0) + 1);
      perGroup.set(groupOf(slot), counts);
    }
  }

  const capacity = new Map<string, number>();
  for (const slot of slots) capacity.set(groupOf(slot), (capacity.get(groupOf(slot)) ?? 0) + 1);

  const candidates = [...perGroup.entries()].flatMap(([group, counts]) =>
    [...counts.entries()].map(([playerId, count]) => ({ group, playerId, count })),
  );
  candidates.sort((a, b) => b.count - a.count);
  const chosen = new Map<string, { playerId: number; count: number }[]>();
  const used = new Set<number>();
  for (const candidate of candidates) {
    const list = chosen.get(candidate.group) ?? [];
    if (used.has(candidate.playerId) || list.length >= (capacity.get(candidate.group) ?? 0)) continue;
    list.push(candidate);
    chosen.set(candidate.group, list);
    used.add(candidate.playerId);
  }

  // Distribui os escolhidos pelas vagas do grupo, da esquerda para a direita,
  // seguindo o lado em que cada um foi mais escalado.
  const sideVotes = new Map<string, number>();
  for (const vote of winners) {
    for (const { slot: slotId, playerId } of vote.players) {
      const key = `${slotId}:${playerId}`;
      sideVotes.set(key, (sideVotes.get(key) ?? 0) + 1);
    }
  }
  const assigned = new Map<string, { playerId: number; count: number }>();
  for (const [group, picks] of chosen) {
    const groupSlots = slots.filter((slot) => groupOf(slot) === group);
    const options = groupSlots
      .flatMap((slot) => picks.map((pick) => ({ slot, pick, n: sideVotes.get(`${slot.id}:${pick.playerId}`) ?? 0 })))
      .sort((a, b) => b.n - a.n);
    const taken = new Set<number>();
    for (const { slot, pick } of options) {
      if (assigned.has(slot.id) || taken.has(pick.playerId)) continue;
      assigned.set(slot.id, pick);
      taken.add(pick.playerId);
    }
  }

  const lineup: CrowdSlot[] = slots.map((slot) => {
    const pick = assigned.get(slot.id);
    return {
      slot,
      playerId: pick?.playerId ?? null,
      share: pick && winners.length ? pick.count / winners.length : 0,
    };
  });

  const lineCounts = new Map<Line, Map<number, number>>();
  for (const vote of votes) {
    const slotsById = new Map(FORMATIONS[vote.formation]?.slots.map((s) => [s.id, s]) ?? []);
    for (const { slot, playerId } of vote.players) {
      const line = slotsById.get(slot)?.line;
      if (!line) continue;
      const counts = lineCounts.get(line) ?? new Map<number, number>();
      counts.set(playerId, (counts.get(playerId) ?? 0) + 1);
      lineCounts.set(line, counts);
    }
  }
  const byLine: LineRanking[] = (["gol", "defesa", "meio", "ataque"] as Line[]).map((line) => ({
    line,
    players: [...(lineCounts.get(line) ?? new Map()).entries()]
      .map(([playerId, count]) => ({ playerId, votes: count, share: total ? count / total : 0 }))
      .sort((a, b) => b.votes - a.votes),
  }));

  const captainCount = new Map<number, number>();
  let withCaptain = 0;
  for (const vote of votes) {
    if (vote.captain == null) continue;
    withCaptain += 1;
    captainCount.set(vote.captain, (captainCount.get(vote.captain) ?? 0) + 1);
  }
  const topCaptain = [...captainCount.entries()].sort((a, b) => b[1] - a[1])[0];
  const captain = topCaptain ? { playerId: topCaptain[0], share: topCaptain[1] / withCaptain } : null;

  return { total, formations, formation, lineup, byLine, captain };
}
