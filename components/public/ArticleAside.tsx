import { toView } from "@/components/football/calendar/view";
import { MatchTile } from "@/components/football/MatchTile";
import { PostRow } from "@/components/public/PostRow";
import { getFixtures, getVotingFixture } from "@/lib/football";
import { fixtureOf } from "@/lib/football/about";
import { getHomePosts } from "@/lib/posts";
import type { PostRow as Post } from "@/lib/supabase/types";

const LATEST = 5;

const TITLE: Partial<Record<Post["category"], string>> = {
  raio_x: "O jogo deste raio-x",
  analise_pos_jogo: "O jogo desta análise",
};

/**
 * Ao lado da matéria: o jogo de que ela fala (ou o próximo do Belo) e as últimas
 * publicações. `shown` são as que já aparecem embaixo do texto.
 */
export async function ArticleAside({ post, shown }: { post: Post; shown: string[] }) {
  const [fixtures, latest] = await Promise.all([getFixtures(), getHomePosts(LATEST + shown.length + 1)]);
  const about = fixtureOf(post, fixtures);
  const fixture = about ?? getVotingFixture(fixtures);
  const news = latest.filter(({ id }) => id !== post.id && !shown.includes(id)).slice(0, LATEST);

  return (
    <aside aria-label="Mais do Belo" className="rise-in grid gap-10 sm:max-lg:grid-cols-2 lg:sticky lg:bottom-10 lg:self-end">
      {fixture ? (
        <MatchTile
          view={toView(fixture)}
          title={about ? (TITLE[post.category] ?? "O jogo da matéria") : undefined}
          className="self-start"
        />
      ) : null}
      {news.length > 0 ? (
        <section>
          <h2 className="font-display text-lg font-bold text-ink">Últimas do Belo</h2>
          <ol className="mt-3 divide-y divide-line border-y border-line">
            {news.map((item) => (
              <li key={item.id}>
                <PostRow post={item} small />
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </aside>
  );
}
