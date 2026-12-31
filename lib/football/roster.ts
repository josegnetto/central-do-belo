import type { SquadPlayer } from "./lineup";
import { normalize } from "./text";
import type { Transfer } from "@/lib/mercado/shared";

/**
 * Regra do elenco: aplica as movimentações confirmadas do Mercado da Bola
 * sobre o elenco base. Função pura, sem banco, para ser testada à parte.
 */

/**
 * Quem chega pelo mercado ganha o id `BASE + seq` da movimentação. O número é
 * alto para nunca esbarrar nos ids da API (a de exemplo usa 101 a 121).
 */
export const TRANSFER_PLAYER_ID_BASE = 900_000_000;

/** Por quanto tempo uma movimentação corrige o elenco da API. Depois, vale o que ela disser. */
const VALID_FOR_DAYS = 365;

/** "R. Leal" é o Rodrigo Leal? A API abrevia o primeiro nome; o resto precisa bater por inteiro. */
function isShortFor(short: string, full: string): boolean {
  const [a, b] = [normalize(short).split(" "), normalize(full).split(" ")];
  return a.length > 1 && b.length > 1 && a[0].length === 1 && a[0] === b[0][0] && a.slice(1).join(" ") === b.slice(1).join(" ");
}

/** O jogador com este nome; por abreviação, só se não houver dúvida (dois "R. Leal" não contam). */
function findByName(players: Iterable<SquadPlayer>, name: string): SquadPlayer | undefined {
  const all = [...players];
  const exact = all.find((p) => normalize(p.name) === normalize(name));
  if (exact) return exact;
  const similar = all.filter((p) => isShortFor(p.name, name) || isShortFor(name, p.name));
  return similar.length === 1 ? similar[0] : undefined;
}

/** O primeiro número livre a partir do 22 (e, por último, abaixo dele). */
function freeNumber(taken: Set<number>): number {
  for (let n = 22; n <= 99; n++) if (!taken.has(n)) return n;
  for (let n = 1; n < 22; n++) if (!taken.has(n)) return n;
  return 99;
}

export interface Roster {
  /** Quem está no elenco agora: o que o montador oferece e o voto aceita. */
  current: SquadPlayer[];
  /** O elenco atual mais quem já saiu (marcado com `departed`). Serve para ler votos e links antigos. */
  known: SquadPlayer[];
}

/**
 * Aplica as movimentações confirmadas, da mais antiga para a mais nova, sobre
 * o elenco base. Se o jogador já está na base (a API já o trouxe), a chegada não
 * duplica: fica o id dela com o nome, a posição e a camisa que a redação
 * informou. A saída o tira pelo nome.
 */
export function applyTransfers(base: SquadPlayer[], transfers: Transfer[], now = Date.now()): Roster {
  const confirmed = transfers
    .filter((t) => t.status === "confirmado")
    .sort((a, b) => a.happened_on.localeCompare(b.happened_on) || a.created_at.localeCompare(b.created_at));
  const oldest = new Date(now - VALID_FOR_DAYS * 86_400_000).toISOString().slice(0, 10);

  // Todo jogador já visto, pelo id. Quem volta (chega, sai, chega de novo)
  // reaproveita o id da primeira vez, para os votos antigos continuarem dele.
  const known = new Map<number, SquadPlayer>(base.map((p) => [p.id, p]));
  /** Os ids de quem está no elenco agora. */
  const here = new Set(known.keys());
  /** Camisa pedida pela redação, de quem chegou pelo mercado. */
  const wanted = new Map<number, number | null>();
  /** Outro número pelo qual um jogador já foi conhecido (chegou pelo mercado e depois entrou na API). */
  const aliases = new Map<number, number>();

  for (const t of confirmed) {
    const recent = t.happened_on >= oldest;
    const player = findByName(known.values(), t.player_name);

    if (t.direction === "saida") {
      if (player && recent) here.delete(player.id);
      continue;
    }
    const ownId = TRANSFER_PLAYER_ID_BASE + t.seq;
    const id = player?.id ?? ownId;
    if (id !== ownId) aliases.set(ownId, id);
    // Nome completo e posição a redação sabe melhor que a API, sem prazo.
    known.set(id, { ...player, id, name: t.player_name, position: t.position, number: player?.number ?? t.shirt_number ?? 0 });
    if (!recent) continue;
    here.add(id);
    // Sem camisa pedida, quem já está na base fica com a de lá.
    if (!player || t.shirt_number !== null) wanted.set(id, t.shirt_number ?? wanted.get(id) ?? null);
  }

  // Camisas de quem chegou: primeiro os números pedidos que estão livres (o
  // pedido da redação vale mais que o automático), depois um livre para o resto.
  const taken = new Set([...here].filter((id) => !wanted.has(id)).map((id) => known.get(id)!.number));
  // Elenco ainda sem numeração: não se inventa camisa para ninguém.
  const numbered = base.some((p) => p.number > 0);
  const nextNumber = () => (numbered ? freeNumber(taken) : 0);
  const number = new Map<number, number>();
  const arrivals = [...here].filter((id) => wanted.has(id));
  for (const id of arrivals) {
    const asked = wanted.get(id);
    if (!asked || taken.has(asked)) continue;
    number.set(id, asked);
    taken.add(asked);
  }
  for (const id of arrivals) {
    if (number.has(id)) continue;
    number.set(id, nextNumber());
    taken.add(number.get(id)!);
  }

  const players = [...known.values()].map((p): SquadPlayer => {
    if (here.has(p.id)) return { ...p, number: number.get(p.id) ?? p.number };
    // Quem já saiu só aparece em votos e links antigos; sem número pedido, vale um qualquer.
    return { ...p, number: p.number || nextNumber(), departed: true };
  });
  const byId = new Map(players.map((p) => [p.id, p]));
  return {
    current: players.filter((p) => !p.departed),
    known: [...players, ...[...aliases].map(([id, real]) => ({ ...byId.get(real)!, id, departed: true }))],
  };
}
