import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { CookieBanner } from "@/components/public/CookieBanner";
import { MatchdayBar } from "@/components/football/MatchdayBar";
import { LiveDemoControl } from "@/components/football/live/LiveDemoControl";
import { IS_SAMPLE_DATA, getSpotlight } from "@/lib/football";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  // A simulação do jogo ao vivo só é oferecida enquanto o site usa dados de exemplo.
  const spotlight = IS_SAMPLE_DATA ? await getSpotlight() : null;

  return (
    <>
      <Navbar />
      <MatchdayBar />
      <main className="flex-1">{children}</main>
      <Footer />
      {spotlight ? (
        <LiveDemoControl
          fixtureId={spotlight.fixture.id}
          label={`${spotlight.fixture.home.name} × ${spotlight.fixture.away.name}`}
        />
      ) : null}
      <CookieBanner />
    </>
  );
}
