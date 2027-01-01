import Image from "next/image";
import { ResultSquare } from "@/components/football/FormStrip";
import { TeamCrest } from "@/components/football/TeamCrest";
import { SectionHead } from "@/components/home/SectionHead";
import Link from "@/components/ui/SiteLink";
import { WholeWords } from "@/components/ui/WholeWords";
import { coverObjectPosition } from "@/lib/cover-framing";
import { competitionLine, formatMatchDay, getOpponent, resultForBelo, type Fixture } from "@/lib/football";
import { fixtureOf } from "@/lib/football/about";
import { proxiedCoverPath } from "@/lib/image-proxy";
import { getPostUrlPath } from "@/lib/seo";
import type { PostListItem } from "@/lib/supabase/types";

export interface CoveredMatch {
  fixture: Fixture;
  before: PostListItem;
  after: PostListItem;
}

/** Os últimos jogos que têm o raio-x e a análise publicados. */
export function coveredMatches(posts: PostListItem[], fixtures: Fixture[], limit = 3): CoveredMatch[] {
  const played = fixtures.filter((fixture) => fixture.status === "finished");
  const found = new Map<Fixture, Partial<Pick<CoveredMatch, "before" | "after">>>();
  for (const post of posts) {
    const slot = post.category === "raio_x" ? "before" : post.category === "analise_pos_jogo" ? "after" : null;
    const fixture = slot && fixtureOf(post, played);
    if (!slot || !fixture) continue;
    const match = found.get(fixture) ?? {};
    match[slot] ??= post;
    found.set(fixture, match);
  }
  return [...found]
    .flatMap(([fixture, { before, after }]) => (before && after ? [{ fixture, before, after }] : []))
    .sort((a, b) => Date.parse(b.fixture.kickoff) - Date.parse(a.fixture.kickoff))
    .slice(0, limit);
}

function Reading({ label, post }: { label: string; post: PostListItem }) {
  return (
    <article className="group relative flex items-start gap-4 px-4 py-3.5 transition-colors hover:bg-line/40 md:p-5">
      {post.cover_image_url ? (
        <span className="relative aspect-square w-14 shrink-0 overflow-hidden bg-paper md:w-20">
          <Image
            src={proxiedCoverPath(post.cover_image_url)}
            alt=""
            fill
            sizes="80px"
            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
            style={{ objectPosition: coverObjectPosition(post.cover_image_url) }}
          />
        </span>
      ) : null}
      <div className="min-w-0">
        <p className="kicker text-accent-dark">{label}</p>
        <h4 className="mt-1 line-clamp-3 text-[0.95rem] font-bold leading-snug text-ink transition-colors group-hover:text-accent">
          <Link href={getPostUrlPath(post)} className="before:absolute before:inset-0 before:content-['']">
            <WholeWords text={post.title} />
          </Link>
        </h4>
      </div>
    </article>
  );
}

/** Cada jogo contado inteiro: o que se esperava dele, o placar e o que aconteceu. */
export function MatchByMatch({ matches }: { matches: CoveredMatch[] }) {
  return (
    <section aria-label="Jogo a jogo" className="border-t border-line py-10 md:py-14">
      <SectionHead label="Jogo a jogo" href="/calendario" action="Todos os jogos" />
      <ul className="mt-7 space-y-4 md:mt-9">
        {matches.map(({ fixture, before, after }) => {
          const opponent = getOpponent(fixture);
          const result = resultForBelo(fixture);
          return (
            <li
              key={fixture.id}
              className="divide-y divide-line border border-line bg-paper-muted lg:grid lg:grid-cols-[17rem_minmax(0,1fr)_minmax(0,1fr)] lg:divide-x lg:divide-y-0"
            >
              <Link
                href={`/jogo/${fixture.id}`}
                className="stripes group flex items-center gap-4 px-4 py-4 md:px-5 lg:justify-center"
              >
                <TeamCrest team={fixture.home} size="md" />
                <span className="flex-1 text-center lg:flex-none">
                  <span className="display-title block whitespace-nowrap text-3xl text-ink transition-colors group-hover:text-accent">
                    {fixture.homeGoals} <span className="font-normal opacity-70">×</span> {fixture.awayGoals}
                  </span>
                  <span className="mt-1.5 flex items-center justify-center gap-1.5 text-xs text-ink-soft">
                    {result ? <ResultSquare result={result} className="h-4 w-4 text-[0.6rem]" /> : null}
                    {formatMatchDay(fixture.kickoff)}
                  </span>
                </span>
                <TeamCrest team={fixture.away} size="md" />
                <h3 className="sr-only">
                  {fixture.home.name} e {fixture.away.name}, {competitionLine(fixture)}
                </h3>
              </Link>
              <Reading label={`Antes do ${opponent.name}`} post={before} />
              <Reading label="Depois do apito" post={after} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
