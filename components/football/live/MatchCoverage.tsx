import { PostRow } from "@/components/public/PostRow";
import type { Fixture } from "@/lib/football";
import { coverageWindow, fixtureOf } from "@/lib/football/about";
import { getPostsBetween } from "@/lib/posts";

/** O raio-x e a análise deste jogo, se a redação tiver publicado. */
export async function MatchCoverage({ fixture, fixtures }: { fixture: Fixture; fixtures: Fixture[] }) {
  // Sem o banco, a página do jogo segue inteira: só não mostra as matérias.
  const posts = await getPostsBetween(...coverageWindow(fixture)).catch(() => []);
  const about = posts.filter((post) => fixtureOf(post, fixtures)?.id === fixture.id);
  if (about.length === 0) return null;

  return (
    <section className="rise-in">
      <h2 className="font-display text-lg font-bold text-ink">Leia sobre este jogo</h2>
      <ol className="mt-3 divide-y divide-line border-y border-line">
        {about.map((post) => (
          <li key={post.id}>
            <PostRow post={post} />
          </li>
        ))}
      </ol>
    </section>
  );
}
