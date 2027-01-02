import type { Metadata } from "next";
import { ClubNext } from "@/components/clube/ClubNext";
import { AlbumDeck } from "@/components/historia/AlbumDeck";
import { AlbumTable } from "@/components/historia/AlbumTable";
import { FanExam } from "@/components/historia/FanExam";
import { Posters } from "@/components/historia/posters/Posters";
import { TitleWall } from "@/components/historia/TitleWall";
import { Wardrobe } from "@/components/historia/Wardrobe";
import { FanBar } from "@/components/minigames/FanBar";
import Link from "@/components/ui/SiteLink";
import { SOURCES, STATE_TITLES } from "@/lib/historia/data";
import { AUTHORS } from "@/lib/historia/photos";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "História do Belo",
  description:
    "A história do Botafogo-PB de 1931 até hoje, para mexer: abra cada ano pela estrela, a parede de títulos e complete o álbum de ídolos.",
  alternates: { canonical: "/historia" },
};

const HEAD = "display-title text-[13vw] leading-[0.88] text-ink wide:whitespace-nowrap wide:text-[min(5.6vw,12svh)]";
const TOP = "pt-20 wide:pt-28";

/** O título grande de cada parte, e como mexer nela: com o dedo ou com o mouse. */
function Head({ label, touch, mouse }: { label: string; touch: string; mouse: string }) {
  return (
    <div className="px-5 wide:flex wide:items-end wide:justify-between wide:gap-12 wide:px-[5vw]">
      <h2 className={HEAD}>
        {label}
        <span className="text-accent">.</span>
      </h2>
      <p className="mt-3 max-w-sm text-base leading-snug text-ink-soft wide:mt-0 wide:text-lg flat:text-sm xl:text-xl">
        <span className="mouse:hidden">{touch}</span>
        <span className="hidden mouse:inline">{mouse}</span>
      </p>
    </div>
  );
}

export default function HistoriaPage() {
  return (
    <>
      <Posters />
      <FanBar className="mx-5 mt-10 wide:mx-[5vw] wide:mt-16" />

      <section id="armario" aria-label="O armário" className={TOP}>
        <Head label="O armário" touch="Cinco portas, quase cem anos. Toque para abrir cada uma." mouse="Cinco portas, quase cem anos. Passe o mouse para abrir cada uma." />
        <div className="mt-7 wide:mt-8">
          <Wardrobe />
        </div>
      </section>

      <section id="trofeus" aria-label="Parede de títulos" className={TOP}>
        <Head
          label="Parede de títulos"
          touch={`${STATE_TITLES.length} estaduais, pela conta da federação. Toque num ano para abrir.`}
          mouse={`${STATE_TITLES.length} estaduais, pela conta da federação. Passe o mouse para abrir cada ano.`}
        />
        <div className="mt-8">
          <TitleWall />
        </div>
      </section>

      <section id="idolos" aria-label="Álbum de ídolos" className={TOP}>
        <Head label="Álbum de ídolos" touch="Toque para virar a figurinha. Jogue para o lado para ver a próxima." mouse="Doze figurinhas jogadas na mesa. Arraste, atire e clique para virar." />
        <div className="mt-7 wide:mouse:hidden">
          <AlbumDeck />
        </div>
        <div className="mt-8 hidden wide:mouse:block">
          <AlbumTable />
        </div>
      </section>

      <section id="prova" aria-label="Prova de torcedor" className={TOP}>
        <Head label="Prova de torcedor" touch="Cinco perguntas. Tudo o que cai está nesta página." mouse="Cinco perguntas. Tudo o que cai está nesta página." />
        <div className="mt-7 px-5 wide:mt-8 wide:px-[5vw]">
          <FanExam />
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pb-8 md:px-6">
      <ClubNext current="/historia" />
      <div className="mt-10 text-sm leading-relaxed text-muted">
        <p>
          Fotos: {AUTHORS.join("; ")}. Os fatos vêm do Jornal da Paraíba:{" "}
          {SOURCES.map((source, i) => (
            <span key={source.href}>
              <a href={source.href} target="_blank" rel="noopener noreferrer" className="text-ink-soft underline underline-offset-2 hover:text-ink">
                {source.label}
              </a>
              {i < SOURCES.length - 1 ? ", " : ". "}
            </span>
          ))}
          Sabe de algo que falta ou está errado?{" "}
          <Link href="/contato" className="text-ink underline underline-offset-2 hover:text-accent">
            Conte para a gente
          </Link>
          . É o autor de uma das fotos e quer falar com a gente? O caminho é o mesmo.
        </p>
      </div>
      </div>
    </>
  );
}
