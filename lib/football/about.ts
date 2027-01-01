import type { PostCategory } from "@/lib/constants";
import type { PostListItem } from "@/lib/supabase/types";
import { getOpponent } from "./fixture";
import { normalize } from "./text";
import type { Fixture } from "./types";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** Quando sai a matéria sobre um jogo, em relação ao apito inicial. */
const WINDOW: Partial<Record<PostCategory, [from: number, to: number]>> = {
  raio_x: [-12 * DAY, 3 * HOUR],
  analise_pos_jogo: [0, 21 * DAY],
  noticia: [-12 * DAY, 6 * DAY],
};
/** Raio-x ou análise tão perto assim do apito é daquele jogo, mesmo sem citar o adversário. */
const OBVIOUS = 3 * DAY;

type Post = Pick<PostListItem, "title" | "excerpt" | "category" | "published_at" | "created_at">;

/** A matéria cita o adversário? Na notícia, só o título conta: o resumo costuma falar de outros clubes. */
function mentions({ title, excerpt, category }: Post, club: string): boolean {
  const name = normalize(club);
  const text = ` ${normalize(category === "noticia" ? title : `${title} ${excerpt ?? ""}`)} `
    // Reforço "ex-Santa Cruz" não é jogo contra o Santa Cruz.
    .replaceAll(` ex ${name} `, " ");
  const [first] = name.split(" ");
  return text.includes(` ${name} `) || (first.length >= 6 && text.includes(` ${first} `));
}

/**
 * O jogo de que a matéria fala, se falar de um. Quem escreve não marca nada no
 * painel: vale a data em que ela saiu e o nome do adversário. Com dois jogos
 * seguidos contra o mesmo time, fica o mais próximo.
 */
export function fixtureOf(post: Post, fixtures: Fixture[]): Fixture | undefined {
  const [from, to] = WINDOW[post.category] ?? [1, 0];
  const published = Date.parse(post.published_at ?? post.created_at);
  return fixtures
    .map((fixture) => ({
      fixture,
      gap: published - Date.parse(fixture.kickoff),
      cited: mentions(post, getOpponent(fixture).name),
    }))
    .filter(({ gap, cited }) => {
      if (gap < from || gap > to) return false;
      return cited || (post.category !== "noticia" && Math.abs(gap) <= OBVIOUS);
    })
    .sort((a, b) => Number(b.cited) - Number(a.cited) || Math.abs(a.gap) - Math.abs(b.gap))[0]?.fixture;
}

/** Do primeiro raio-x possível à última análise: o que buscar no banco para este jogo. */
export function coverageWindow({ kickoff }: Fixture): [from: string, to: string] {
  const at = Date.parse(kickoff);
  return [new Date(at - 12 * DAY).toISOString(), new Date(at + 21 * DAY).toISOString()];
}
