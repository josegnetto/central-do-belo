import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { CookieBanner } from "@/components/public/CookieBanner";
import { MatchdayBar } from "@/components/football/MatchdayBar";
import { LiveDemoControl } from "@/components/football/live/LiveDemoControl";
import { toLiveFixture } from "@/components/football/live/types";
import { getSpotlight, isSampleData } from "@/lib/football";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const spotlight = await getSpotlight();
  const sample = isSampleData();

  return (
    <>
      <Navbar live={spotlight && toLiveFixture(spotlight.fixture, sample)} />
      {/* A página inicial já abre com o próximo jogo e a esconde (ver .match-bar no globals.css). */}
      <div className="match-bar">
        <MatchdayBar />
      </div>
      <main className="flex-1">{children}</main>
      <Footer />
      {/* A simulação do jogo ao vivo só é oferecida enquanto o site usa dados de exemplo. */}
      {spotlight && sample ? (
        <LiveDemoControl
          fixtureId={spotlight.fixture.id}
          label={`${spotlight.fixture.home.name} × ${spotlight.fixture.away.name}`}
        />
      ) : null}
      <CookieBanner />
    </>
  );
}
