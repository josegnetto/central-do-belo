import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { CookieBanner } from "@/components/public/CookieBanner";
import { MatchdayBar } from "@/components/football/MatchdayBar";
import { LiveDemoControl } from "@/components/football/live/LiveDemoControl";
import { IS_SAMPLE_DATA, getSpotlight } from "@/lib/football";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const spotlight = await getSpotlight();
  const live = spotlight
    ? { fixtureId: spotlight.fixture.id, kickoff: spotlight.fixture.kickoff, sample: IS_SAMPLE_DATA }
    : null;

  return (
    <>
      <Navbar live={live} />
      <MatchdayBar />
      <main className="flex-1">{children}</main>
      <Footer />
      {/* A simulação do jogo ao vivo só é oferecida enquanto o site usa dados de exemplo. */}
      {spotlight && IS_SAMPLE_DATA ? (
        <LiveDemoControl
          fixtureId={spotlight.fixture.id}
          label={`${spotlight.fixture.home.name} × ${spotlight.fixture.away.name}`}
        />
      ) : null}
      <CookieBanner />
    </>
  );
}
