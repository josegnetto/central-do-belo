import { InstagramIcon } from "@/components/icons/BrandIcons";
import { StatusTag } from "@/components/mercado/TransferRow";
import { SOCIAL_LINKS } from "@/lib/constants";

const HOW_TO_READ = [
  { status: "confirmado", text: "O clube anunciou ou o contrato foi assinado." },
  { status: "negociando", text: "Há conversa, mas nada foi anunciado." },
  { status: "encerrado", text: "A negociação acabou sem acordo." },
] as const;

/** O Mercado antes da primeira movimentação: o que vai entrar aqui e como ler. */
export function NoMoves({ season }: { season: number }) {
  return (
    <section
      aria-labelledby="sem-movimentacao"
      className="grid overflow-hidden border border-line lg:grid-cols-[minmax(0,1fr)_24rem]"
    >
      <div className="stripes flex flex-col justify-center px-5 py-8 md:px-10 md:py-12">
        <h2 id="sem-movimentacao" className="display-title max-w-xl text-[clamp(1.7rem,8.4vw,2.5rem)] text-ink md:text-5xl">
          Ninguém anunciado para {season} ainda<span className="text-accent">.</span>
        </h2>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-ink-soft md:text-base">
          Quando o Belo contratar, vender ou emprestar, o nome aparece aqui com o clube de origem, o destino e o dia do
          anúncio.
        </p>
        <a
          href={SOCIAL_LINKS.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-solid mt-6 w-fit"
        >
          <InstagramIcon className="h-4 w-4" />
          Seguir {SOCIAL_LINKS.handle}
        </a>
      </div>

      <div className="border-t border-line bg-paper-muted p-5 md:px-10 md:py-8 lg:border-l lg:border-t-0 lg:px-8 lg:py-10">
        <h3 className="font-display text-base font-bold text-ink">Como ler o mercado</h3>
        <dl className="mt-4 divide-y divide-line border-t border-line">
          {HOW_TO_READ.map(({ status, text }) => (
            <div key={status} className="grid gap-1 py-3.5 sm:grid-cols-[7.5rem_1fr] sm:gap-4 lg:grid-cols-1 lg:gap-1">
              <dt>
                <StatusTag status={status} />
              </dt>
              <dd className="text-sm leading-relaxed text-ink-soft">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
