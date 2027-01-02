import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { Champion } from "@/components/football/Champion";
import { LineupAnnouncement } from "@/components/football/LineupAnnouncement";
import { ErrorShield } from "@/components/home/ErrorShield";
import { MatchByMatch, coveredMatches } from "@/components/home/MatchByMatch";
import { MORE_NEWS, MoreNews } from "@/components/home/MoreNews";
import { OPENING_POSTS, Opening } from "@/components/home/Opening";
import { HistoriaHome } from "@/components/historia/HistoriaHome";
import { MinigamesHome } from "@/components/minigames/MinigamesHome";
import { MercadoHome } from "@/components/mercado/MercadoHome";
import { AdSlot } from "@/components/public/AdSlot";
import Link from "@/components/ui/SiteLink";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/constants";
import { getFixtures, getStandings, isBotafogo } from "@/lib/football";
import { getLineupAnnouncement } from "@/lib/football/official";
import { getHomePosts } from "@/lib/posts";
import { buildWebSiteJsonLd } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = {
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

function WebSiteJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWebSiteJsonLd()) }}
    />
  );
}

/** O título do Belo, enquanto a edição seguinte não começa. */
async function Title() {
  const [standings, fixtures] = await Promise.all([getStandings("paraibano"), getFixtures()]);
  const { closed, champion, competition, rows } = standings;
  if (!closed || !rows.some((row) => row.team.name === champion && isBotafogo(row.team))) return null;
  const matches = fixtures.filter(
    (f) => f.competition.id === competition.id && f.season === competition.season && f.status === "finished",
  );
  return (
    <div className="pb-10 md:pb-14">
      <Champion standings={standings} matches={matches} />
    </div>
  );
}

/** Abaixo da abertura, sem repetir publicação: as notícias seguintes, o título, os jogos contados e o mercado. */
async function Below() {
  const [posts, fixtures] = await Promise.all([getHomePosts(), getFixtures()]);
  const opened = new Set(posts.slice(0, OPENING_POSTS));
  const rest = posts.filter((post) => !opened.has(post));
  const news = rest.filter((post) => post.category === "noticia").slice(0, MORE_NEWS);
  const matches = coveredMatches(rest, fixtures);

  return (
    <>
      {news.length === MORE_NEWS ? <MoreNews posts={news} /> : null}
      <HistoriaHome />
      <Suspense fallback={null}>
        <MinigamesHome />
      </Suspense>
      <Title />
      {matches.length > 0 ? <MatchByMatch matches={matches} /> : null}
      <MercadoHome />
      <div className="empty:hidden">
        <AdSlot slot="home-top" className="mb-10 min-h-24" />
      </div>
      {posts.length > OPENING_POSTS ? (
        <div className="border-t border-line py-10 text-center">
          <Link href="/publicacoes" className="btn btn-solid max-sm:w-full">
            Todas as publicações
            <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
          </Link>
        </div>
      ) : null}
    </>
  );
}

/** "Saiu a escalação": só existe quando o técnico já divulgou o time do próximo jogo. */
async function LineupAnnouncementSlot() {
  const announcement = await getLineupAnnouncement();
  return announcement ? <LineupAnnouncement {...announcement} /> : null;
}

export default function HomePage() {
  return (
    <div className="home-page">
      <WebSiteJsonLd />
      <h1 className="sr-only">{SITE_NAME}: notícias, jogos e escalação do Botafogo-PB</h1>

      {/* Sem esqueleto: a página sai pronta da cópia guardada (ver lib/page-cache.ts), e a troca só atrasaria a abertura. */}
      <Opening />
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <ErrorShield fallback={null}>
          <Suspense fallback={null}>
            <Below />
          </Suspense>
        </ErrorShield>
      </div>
      <Suspense fallback={null}>
        <LineupAnnouncementSlot />
      </Suspense>
    </div>
  );
}
