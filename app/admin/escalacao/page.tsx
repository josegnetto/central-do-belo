import type { Metadata } from "next";
import Link from "@/components/ui/SiteLink";
import { requireAdminUser } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { Pitch } from "@/components/lineup/Pitch";
import { CrowdArtButtons } from "@/components/lineup/CrowdArtButtons";
import { competitionLine, formatMatchDay, getFixtures, getVotingFixture, kickoffTime } from "@/lib/football";
import { getKnownPlayers, getSquad } from "@/lib/football/squad";
import { aggregateVotes, LINE_LABEL } from "@/lib/football/lineup";
import { getFanVotes } from "@/lib/football/votes";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Escalação da torcida" };

interface PageProps {
  searchParams: Promise<{ jogo?: string }>;
}

function pct(share: number) {
  return `${Math.round(share * 100)}%`;
}

export default async function AdminEscalacaoPage({ searchParams }: PageProps) {
  const user = await requireAdminUser();
  const { jogo } = await searchParams;

  const [fixtures, squad, known] = await Promise.all([getFixtures(), getSquad(), getKnownPlayers()]);
  const fixture =
    fixtures.find((f) => String(f.id) === jogo) ?? getVotingFixture(fixtures) ?? fixtures.at(-1);

  if (!fixture) {
    return (
      <AdminShell email={user.email}>
        <p className="text-muted">Nenhum jogo cadastrado.</p>
      </AdminShell>
    );
  }

  const { votes, source } = await getFanVotes(fixture.id);
  // Voto em quem já saiu do elenco (mercado) não entra na escalação da torcida.
  const result = aggregateVotes(votes, new Set(squad.map((p) => p.id)));
  const players = new Map(known.map((p) => [p.id, p]));
  const matchLine = `${fixture.home.name} × ${fixture.away.name}`;
  const details = `${competitionLine(fixture)} · ${formatMatchDay(fixture.kickoff)}, ${kickoffTime(fixture)}`;

  const spots = result.lineup.map(({ slot, playerId, share }) => {
    const player = playerId !== null ? players.get(playerId) : undefined;
    return {
      slot,
      player: player ?? null,
      note: player ? pct(share) : undefined,
    };
  });

  // Destaque da legenda: a disputa mais apertada entre os dois primeiros de um setor.
  const closest = result.byLine
    .filter((line) => line.players.length >= 2)
    .map((line) => ({ line, gap: line.players[0].share - line.players[1].share }))
    .sort((a, b) => a.gap - b.gap)[0];

  const caption = [
    `ESCALAÇÃO DA TORCIDA ★ ${matchLine}`,
    "",
    `${result.total === 1 ? "1 torcedor montou" : `${result.total} torcedores montaram`} o time no site do CDB, e o ${result.formation} foi o esquema preferido (${pct(result.formations[0]?.share ?? 0)}).`,
    closest
      ? `A disputa mais apertada: ${players.get(closest.line.players[0].playerId)?.name} (${pct(closest.line.players[0].share)}) x ${players.get(closest.line.players[1].playerId)?.name} (${pct(closest.line.players[1].share)}) no setor de ${LINE_LABEL[closest.line.line].toLowerCase()}.`
      : "",
    "",
    "E você, concorda? Monte a sua em {site}/escalacao",
  ]
    .filter((line, index, all) => line !== "" || all[index - 1] !== "")
    .join("\n");

  return (
    <AdminShell email={user.email}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Escalação da torcida</h1>
          <p className="mt-1 text-sm text-muted">
            O que os torcedores montaram em <Link href="/escalacao" className="text-ink underline hover:text-accent">/escalacao</Link>, somado por jogo.
          </p>
        </div>
        <form className="flex items-center gap-2" action="/admin/escalacao">
          <label htmlFor="jogo" className="text-sm text-muted">
            Jogo
          </label>
          <select
            id="jogo"
            name="jogo"
            defaultValue={String(fixture.id)}
            className="border border-line bg-paper px-3 py-2 text-sm text-ink"
          >
            {fixtures.map((f) => (
              <option key={f.id} value={f.id}>
                {formatMatchDay(f.kickoff)} · {f.home.short} × {f.away.short}
              </option>
            ))}
          </select>
          <button type="submit" className="border border-line px-3 py-2 text-sm font-semibold text-ink hover:border-accent">
            Ver
          </button>
        </form>
      </div>

      {source === "exemplo" ? (
        <p className="mt-6 border border-dashed border-line bg-paper px-4 py-3 text-sm text-ink-soft">
          <strong className="text-ink">Votos de exemplo.</strong> Ainda não há votos gravados para este jogo, então o
          painel mostra uma simulação com {result.total} votos para você ver como fica.
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-line py-4">
        <p className="font-display text-lg font-bold text-ink">{matchLine}</p>
        <p className="text-sm text-muted">{details}</p>
        <p className="text-sm text-ink-soft md:ml-auto">
          <span className="font-display text-xl font-black text-ink tabular-nums">{result.total}</span>{" "}
          {result.total === 1 ? "escalação recebida" : "escalações recebidas"}
        </p>
      </div>

      {result.total === 0 ? (
        <p className="mt-8 text-muted">Ninguém enviou escalação para este jogo ainda.</p>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,26rem)_1fr]">
          <div>
            <h2 className="text-sm font-semibold text-muted">
              Time mais votado · <span className="text-ink">{result.formation}</span>
            </h2>
            <Pitch spots={spots} className="mt-3" />
            <p className="mt-2 text-xs text-muted">
              Porcentagem entre quem escolheu o {result.formation}. Um jogador não aparece em duas posições: fica na
              vaga em que teve mais votos.
            </p>
            <div className="mt-5">
              <CrowdArtButtons
                art={{
                  heading: "Escalação da torcida",
                  matchLine,
                  details: `${details} · ${result.total} votos`,
                  formation: result.formation,
                  players: spots
                    .filter((spot) => spot.player)
                    .map((spot) => ({
                      x: spot.slot.x,
                      y: spot.slot.y,
                      name: spot.player!.name,
                      number: spot.player!.number,
                      photo: spot.player!.photo,
                      note: spot.note,
                    })),
                  footer: "Monte a sua em {site}/escalacao",
                }}
                caption={caption}
              />
            </div>
          </div>

          <div className="flex flex-col gap-8">
            <section>
              <h2 className="text-sm font-semibold text-muted">Formações</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {result.formations.map((f) => (
                  <li key={f.id} className="grid grid-cols-[4.5rem_1fr_3.5rem] items-center gap-3 text-sm">
                    <span className="font-display font-bold text-ink tabular-nums">{f.id}</span>
                    <span className="h-2.5 bg-line">
                      <span className="block h-full bg-accent-deep" style={{ width: pct(f.share) }} />
                    </span>
                    <span className="text-right tabular-nums text-ink-soft">{pct(f.share)}</span>
                  </li>
                ))}
              </ul>
            </section>

            {result.captain ? (
              <section>
                <h2 className="text-sm font-semibold text-muted">Capitão da torcida</h2>
                <p className="mt-2 font-display text-xl font-bold text-ink">
                  {players.get(result.captain.playerId)?.name}{" "}
                  <span className="text-base font-semibold text-muted">
                    {pct(result.captain.share)} de quem escolheu capitão
                  </span>
                </p>
              </section>
            ) : null}

            <section>
              <h2 className="text-sm font-semibold text-muted">Mais escalados por setor</h2>
              <p className="mt-1 text-xs text-muted">Contando todas as formações: fatia dos torcedores que puseram o jogador no setor.</p>
              <div className="mt-4 grid gap-6 sm:grid-cols-2">
                {result.byLine.map((line) => (
                  <div key={line.line}>
                    <h3 className="font-display text-sm font-bold text-ink">{LINE_LABEL[line.line]}</h3>
                    <ol className="mt-2 flex flex-col gap-1.5">
                      {line.players.slice(0, 5).map((entry, index) => {
                        const player = players.get(entry.playerId);
                        return (
                          <li key={entry.playerId} className="grid grid-cols-[1fr_5rem_3rem] items-center gap-2 text-sm">
                            <span className={cn("truncate", index === 0 ? "font-semibold text-ink" : "text-ink-soft")}>
                              {player?.name ?? `#${entry.playerId}`}
                            </span>
                            <span className="h-2 bg-line">
                              <span
                                className={cn("block h-full", index === 0 ? "bg-accent-deep" : "bg-zinc-500")}
                                style={{ width: pct(entry.share) }}
                              />
                            </span>
                            <span className="text-right tabular-nums text-muted">{pct(entry.share)}</span>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                ))}
              </div>
            </section>

          </div>
        </div>
      )}
    </AdminShell>
  );
}
