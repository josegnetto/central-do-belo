import Link from "@/components/ui/SiteLink";
import { ArrowRight } from "lucide-react";
import { UpcomingRow } from "@/components/football/calendar/FixtureRow";
import { toView } from "@/components/football/calendar/view";
import { FormStrip } from "@/components/football/FormStrip";
import { NextMatchCard } from "@/components/football/NextMatchCard";
import { getOpponent, getVotingFixture, resultForBelo, type Fixture } from "@/lib/football";

const FORM_SIZE = 5;

interface Around {
  fixture: Fixture;
  /** Todos os jogos conhecidos, em ordem de data. */
  fixtures: Fixture[];
}

const played = (fixture: Fixture) => resultForBelo(fixture) !== null;

/** Os outros jogos, separados pelo apito inicial deste. */
function around({ fixture, fixtures }: Around) {
  const kickoff = Date.parse(fixture.kickoff);
  const others = fixtures.filter((other) => other.id !== fixture.id && other.status !== "cancelled");
  return {
    before: others.filter((other) => Date.parse(other.kickoff) < kickoff),
    after: others.filter((other) => Date.parse(other.kickoff) > kickoff),
  };
}

/** Do mais recente para o mais antigo. */
function meetingsOf({ fixture, fixtures }: Around): Fixture[] {
  const rival = getOpponent(fixture).name;
  return fixtures.filter((f) => f.id !== fixture.id && played(f) && getOpponent(f).name === rival).reverse();
}

function Block({ title, extra, fixtures }: { title: string; extra?: React.ReactNode; fixtures: Fixture[] }) {
  if (fixtures.length === 0) return null;
  return (
    <section aria-label={title}>
      <div className="flex min-h-7 items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold leading-tight text-ink">{title}</h2>
        {extra}
      </div>
      <ol className="mt-3 border-b border-line">
        {fixtures.map((fixture) => (
          <UpcomingRow key={fixture.id} view={toView(fixture)} month />
        ))}
      </ol>
    </section>
  );
}

/** Embaixo das escalações, antes do apito: os outros jogos contra o mesmo adversário. */
export function MatchMeetings(props: Around) {
  return props.fixture.status === "finished" ? null : (
    <Block title="Últimos encontros" fixtures={meetingsOf(props)} />
  );
}

/**
 * Os jogos em volta deste. Antes do apito, como o Belo chega; depois, o convite
 * para o próximo jogo, o anterior, o seguinte e os outros contra o mesmo
 * adversário, para a página não acabar no apito final.
 */
export function MatchAside(props: Around) {
  const { fixture, fixtures } = props;
  const { before, after } = around(props);

  if (fixture.status !== "finished") {
    const recent = before.filter(played).slice(-FORM_SIZE);
    return (
      <Block
        title="Como o Belo chega"
        extra={<FormStrip form={recent.flatMap((other) => resultForBelo(other) ?? [])} />}
        fixtures={recent.toReversed()}
      />
    );
  }

  const next = getVotingFixture(fixtures);
  // O próximo do Belo já tem o cartão dele, com a escalação.
  const neighbors = [before.at(-1), after[0]].filter((other) => other !== undefined && other.id !== next?.id);
  const meetings = meetingsOf(props).filter((other) => !neighbors.includes(other));

  return (
    <div className="grid gap-10 @3xl:grid-cols-2">
      {next ? <NextMatchCard view={toView(next)} className="self-start" /> : null}
      <Block title={neighbors.length > 1 ? "Antes e depois" : "Jogo anterior"} fixtures={neighbors as Fixture[]} />
      <Block title="Outros encontros" fixtures={meetings} />
      <Link href="/calendario#resultados" className="btn btn-line self-start">
        Todos os jogos da temporada
        <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
      </Link>
    </div>
  );
}
