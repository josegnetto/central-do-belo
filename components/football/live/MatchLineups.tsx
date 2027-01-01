import Link from "@/components/ui/SiteLink";
import { ArrowRight, Shirt } from "lucide-react";
import type { MatchHubProps } from "@/components/football/live/types";
import { Pitch } from "@/components/lineup/Pitch";
import { DEFAULT_FORMATION, FORMATIONS } from "@/lib/football/lineup";

/** O campo vazio, esperando os 11 da pessoa. */
const EMPTY_SPOTS = FORMATIONS[DEFAULT_FORMATION].slots.map((slot) => ({ slot, player: null }));

const heading = "font-condensed text-3xl uppercase leading-none text-ink md:text-4xl";

function LineupPanel({ title, caption, children }: { title: string; caption: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <h3 className={heading}>{title}</h3>
      <p className="mb-4 mt-1.5 text-sm text-muted">{caption}</p>
      {children}
    </div>
  );
}

function BuildButton({ label }: { label: string }) {
  return (
    <Link href="/escalacao" className="btn btn-solid max-sm:w-full">
      <Shirt aria-hidden className="h-4 w-4" />
      {label}
      <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
    </Link>
  );
}

const fans = (total: number) => `${total} ${total === 1 ? "torcedor já montou" : "torcedores já montaram"} o time`;

/**
 * A escalação do técnico e a da torcida. Com as duas, os campos ficam lado a
 * lado; enquanto falta uma, o lugar dela diz quando sai ou chama a pessoa para
 * montar o time.
 */
export function MatchLineups({ props, finished }: { props: MatchHubProps; finished: boolean }) {
  const { official, crowd, compare, votingOpen } = props;

  const crowdPitch = crowd ? (
    <LineupPanel
      title="Da torcida"
      caption={`${crowd.total} ${crowd.total === 1 ? "torcedor" : "torcedores"} · esquema mais votado: ${crowd.formation}`}
    >
      <Pitch spots={crowd.spots} className="mx-auto max-w-[24rem]" />
    </LineupPanel>
  ) : null;

  if (!official) {
    if (finished && !crowd) {
      return <p className="border-y border-line py-6 text-sm text-muted">As escalações deste jogo não estão disponíveis.</p>;
    }
    return (
      <div className="grid gap-8 md:grid-cols-2 md:gap-10">
        {crowd ? (
          <Pitch spots={crowd.spots} className="mx-auto max-w-[24rem]" />
        ) : (
          <Link
            href="/escalacao"
            aria-label="Monte sua escalação"
            className="group mx-auto block w-full max-w-[24rem] border border-transparent transition-colors hover:border-accent"
          >
            <Pitch spots={EMPTY_SPOTS} />
          </Link>
        )}

        <div className="flex flex-col justify-center gap-8">
          <div>
            <h3 className={heading}>Da torcida</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft md:text-base">
              {crowd
                ? `${fans(crowd.total)} para este jogo. O esquema mais votado é o ${crowd.formation}.`
                : "O campo ainda está vazio. Monte o seu time: a escalação mais votada aparece aqui."}
            </p>
            {votingOpen ? (
              <div className="mt-5">
                <BuildButton label={crowd ? "Votar na escalação" : "Escalar o Belo"} />
              </div>
            ) : null}
          </div>
          <div className="border-t border-line pt-8">
            <h3 className={heading}>Do técnico</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft md:text-base">
              {finished
                ? "A escalação oficial deste jogo não está disponível."
                : "O clube costuma divulgar cerca de uma hora antes da bola rolar. Assim que sair, aparece aqui ao lado da escalação da torcida."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="grid gap-10 md:grid-cols-2">
        <LineupPanel title="Do técnico" caption={`Time titular · ${official.formation}`}>
          <Pitch spots={official.spots} className="mx-auto max-w-[24rem]" />
        </LineupPanel>
        {crowdPitch ?? (
          <div className="flex flex-col justify-center">
            <h3 className={heading}>Da torcida</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft md:text-base">
              {votingOpen
                ? "Você escalaria diferente? Monte o seu time antes do apito inicial."
                : "Ninguém montou o time para este jogo."}
            </p>
          </div>
        )}
      </div>

      {compare ? (
        <div className="mt-10 border border-line bg-paper-muted/40 p-5 md:p-7">
          <p className="font-condensed text-4xl uppercase leading-none text-ink md:text-5xl">
            A torcida acertou <span className="text-accent">{compare.same} dos 11</span>
          </p>
          {compare.officialOnly.length > 0 ? (
            <dl className="mt-5 grid gap-x-8 gap-y-3 text-sm md:grid-cols-2">
              <div>
                <dt className="font-semibold text-muted">O técnico escalou, a torcida não</dt>
                <dd className="mt-1 text-ink-soft">{compare.officialOnly.join(", ")}</dd>
              </div>
              <div>
                <dt className="font-semibold text-muted">A torcida queria, o técnico não escalou</dt>
                <dd className="mt-1 text-ink-soft">{compare.crowdOnly.join(", ")}</dd>
              </div>
            </dl>
          ) : null}
        </div>
      ) : null}

      {votingOpen ? (
        <div className="mt-8">
          <BuildButton label="Monte sua escalação" />
        </div>
      ) : null}
    </div>
  );
}
