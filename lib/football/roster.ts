import type { SquadPlayer } from "./lineup";
import { normalize } from "./text";
import type { Transfer } from "@/lib/mercado/shared";

/**
 * Regra do elenco: aplica as movimentações confirmadas do Mercado da Bola sobre
 * o elenco do painel e reconhece, nele, os jogadores que a API escala. Funções
 * puras, sem banco, para serem testadas à parte.
 */

/**
 * Quem chega pelo mercado ganha o id `BASE + seq` da movimentação. O número é
 * alto para nunca esbarrar nos ids da API nem nos do painel (a partir de 800
 * milhões; os de exemplo vão de 101 a 121).
 */
export const TRANSFER_PLAYER_ID_BASE = 900_000_000;

/** Um jogador da lista de base. `departed` = o painel já o tirou do elenco. */
export interface BasePlayer extends SquadPlayer {
  /** Quando o painel o pôs na lista, ou o tirou dela, pela última vez. */
  listedAt?: string;
}

export interface Roster {
  /** Quem está no elenco agora: o que o montador oferece e o voto aceita. */
  current: SquadPlayer[];
  /** Quem já esteve no elenco e saiu. */
  gone: SquadPlayer[];
  /** Todos eles, por qualquer número que já tenham tido: para ler votos e links antigos. */
  known: SquadPlayer[];
}

/** "R. Leal" é o Rodrigo Leal? A API abrevia o primeiro nome; o resto precisa bater por inteiro. */
function isShortFor(short: string, full: string): boolean {
  const [a, b] = [normalize(short).split(" "), normalize(full).split(" ")];
  return a.length > 1 && b.length > 1 && a[0].length === 1 && a[0] === b[0][0] && a.slice(1).join(" ") === b.slice(1).join(" ");
}

/** O item com este nome; por abreviação, só se não houver dúvida (dois "R. Leal" não contam). */
function findNamed<T>(items: T[], nameOf: (item: T) => string, name: string): T | undefined {
  const exact = items.find((i) => normalize(nameOf(i)) === normalize(name));
  if (exact) return exact;
  const similar = items.filter((i) => isShortFor(nameOf(i), name) || isShortFor(name, nameOf(i)));
  return similar.length === 1 ? similar[0] : undefined;
}

export const findByName = (players: Iterable<SquadPlayer>, name: string) => findNamed([...players], (p) => p.name, name);

/** O mesmo, numa lista só de nomes. */
export const findName = (names: string[], name: string) => findNamed(names, (n) => n, name);

/**
 * Aplica as movimentações confirmadas, da mais antiga para a mais nova, sobre o
 * elenco de base. Entre o painel e o mercado vale o que foi feito por último: uma
 * saída registrada antes de o painel pôr o jogador de volta não o tira de novo.
 *
 * Quem está na base fica com o nome, a posição e a camisa de lá; quem só existe no
 * mercado, com os da movimentação. Ninguém ganha camisa inventada: sem número (0),
 * o site mostra as iniciais.
 */
export function applyTransfers(base: BasePlayer[], transfers: Transfer[]): Roster {
  const confirmed = transfers
    .filter((t) => t.status === "confirmado")
    .sort((a, b) => a.happened_on.localeCompare(b.happened_on) || a.created_at.localeCompare(b.created_at));

  // Todo jogador já visto, pelo id. Quem volta (chega, sai, chega de novo)
  // reaproveita o id da primeira vez, para os votos antigos continuarem dele.
  const known = new Map<number, SquadPlayer>();
  const here = new Set<number>();
  const listedAt = new Map<number, number>();
  for (const { listedAt: listed, departed, ...player } of base) {
    known.set(player.id, player);
    if (!departed) here.add(player.id);
    if (listed) listedAt.set(player.id, Date.parse(listed));
  }
  const inBase = new Set(known.keys());
  /** Outro número pelo qual um jogador já foi conhecido (chegou pelo mercado e depois entrou na base). */
  const aliases = new Map<number, number>();

  for (const t of confirmed) {
    const ownId = TRANSFER_PLAYER_ID_BASE + t.seq;
    const player = known.get(ownId) ?? findByName(known.values(), t.player_name);
    const settledByPanel = player !== undefined && Date.parse(t.updated_at) <= (listedAt.get(player.id) ?? 0);

    if (t.direction === "saida") {
      if (player && !settledByPanel) here.delete(player.id);
      continue;
    }
    const id = player?.id ?? ownId;
    if (id !== ownId) aliases.set(ownId, id);
    if (settledByPanel) continue;
    here.add(id);
    known.set(
      id,
      player && inBase.has(id)
        ? { ...player, number: player.number || (t.shirt_number ?? 0) }
        : { id, name: t.player_name, position: t.position, number: t.shirt_number ?? player?.number ?? 0 },
    );
  }

  const current = [...known.values()].filter((p) => here.has(p.id));
  const gone = [...known.values()].filter((p) => !here.has(p.id)).map((p) => ({ ...p, departed: true }));
  const byId = new Map([...current, ...gone].map((p) => [p.id, p]));
  const others = [...aliases].map(([id, real]) => ({ ...byId.get(real)!, id, departed: true }));
  return { current, gone, known: [...current, ...gone, ...others] };
}

/**
 * A API tem o próprio número para cada jogador, e o elenco do painel nem sempre o
 * conhece. Quem ela escala é reconhecido pelo número ou pelo nome e passa a usar o
 * número do site: é o que deixa comparar o time do técnico com o da torcida.
 */
export function withSiteIds<T extends { picks: Record<string, number>; players: SquadPlayer[] }>(
  lineup: T,
  known: SquadPlayer[],
): T {
  const free = new Map(known.map((p) => [p.id, p]));
  const unknown = lineup.players.filter((p) => !free.delete(p.id));
  if (unknown.length === 0) return lineup;

  const siteId = new Map<number, number>();
  for (const player of unknown) {
    // Primeiro quem ainda está no elenco; um xará que já saiu, só na falta dele.
    const [here, gone] = [false, true].map((departed) => [...free.values()].filter((p) => Boolean(p.departed) === departed));
    const words = new Set(normalize(player.name).split(" "));
    // A API costuma mandar o nome mais comprido: "Gabriel França" é o França do painel.
    const nicknames = here.filter(
      (p) =>
        (p.position === "GOL") === (player.position === "GOL") &&
        normalize(p.name)
          .split(" ")
          .every((word) => words.has(word)),
    );
    const same =
      findByName(here, player.name) ??
      (nicknames.length === 1 ? nicknames[0] : undefined) ??
      findByName(gone, player.name);
    if (!same) continue;
    siteId.set(player.id, same.id);
    free.delete(same.id);
  }
  const idFor = (id: number) => siteId.get(id) ?? id;
  return {
    ...lineup,
    picks: Object.fromEntries(Object.entries(lineup.picks).map(([slot, id]) => [slot, idFor(id)])),
    players: lineup.players.map((p) => ({ ...p, id: idFor(p.id) })),
  };
}
