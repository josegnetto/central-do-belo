import type { SquadPlayer } from "./lineup";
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

/** Compara nomes sem se importar com acento, caixa ou espaço sobrando. */
function normalize(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

/** O número pedido, se estiver livre; senão o primeiro livre a partir do 22 (e, por último, abaixo dele). */
function freeNumber(wanted: number | null, taken: Set<number>): number {
  if (wanted !== null && !taken.has(wanted)) return wanted;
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
 * o elenco base. Se o jogador já está na base (a API já o trouxe), a chegada
 * não duplica; a saída o tira pelo nome.
 */
export function applyTransfers(base: SquadPlayer[], transfers: Transfer[]): Roster {
  const confirmed = transfers
    .filter((t) => t.status === "confirmado")
    .sort((a, b) => a.happened_on.localeCompare(b.happened_on) || a.created_at.localeCompare(b.created_at));

  const roster = new Map<string, SquadPlayer>(base.map((p) => [normalize(p.name), p]));
  // Todo jogador já visto, pelo id. Quem volta (chega, sai, chega de novo)
  // reaproveita o id da primeira vez, para os votos antigos continuarem dele.
  const known = new Map<number, SquadPlayer>(base.map((p) => [p.id, p]));
  const byName = new Map<string, number>(base.map((p) => [normalize(p.name), p.id]));
  // Camisa pedida por quem chegou pelo mercado (o número final sai no fim).
  const wanted = new Map<number, number | null>();

  for (const t of confirmed) {
    const key = normalize(t.player_name);
    if (t.direction === "chegada") {
      if (roster.has(key)) continue;
      const id = byName.get(key) ?? TRANSFER_PLAYER_ID_BASE + t.seq;
      wanted.set(id, t.shirt_number ?? wanted.get(id) ?? null);
      const player: SquadPlayer = { id, name: t.player_name, number: 0, position: t.position };
      roster.set(key, player);
      known.set(id, player);
      byName.set(key, id);
    } else {
      const leaving = roster.get(key);
      if (!leaving) continue;
      roster.delete(key);
      known.set(leaving.id, { ...leaving, departed: true });
    }
  }

  // Camisas de quem chegou: primeiro os números pedidos que estão livres (o
  // pedido da redação vale mais que o automático), depois um livre para o resto.
  const arrivals = [...roster.values()].filter((p) => wanted.has(p.id));
  const taken = new Set([...roster.values()].filter((p) => !wanted.has(p.id)).map((p) => p.number));
  for (const player of arrivals) {
    const number = wanted.get(player.id) ?? null;
    if (number !== null && !taken.has(number)) {
      player.number = number;
      taken.add(number);
    }
  }
  for (const player of arrivals) {
    if (player.number !== 0) continue;
    player.number = freeNumber(null, taken);
    taken.add(player.number);
  }

  const current = [...roster.values()];
  const currentIds = new Set(current.map((p) => p.id));
  const knownList = [...known.values()].map((p) => {
    if (currentIds.has(p.id)) return p;
    // Quem já saiu só aparece em votos e links antigos; sem número pedido, vale um qualquer.
    return { ...p, number: p.number || (wanted.get(p.id) ?? freeNumber(null, taken)), departed: true };
  });
  return { current, known: knownList };
}
