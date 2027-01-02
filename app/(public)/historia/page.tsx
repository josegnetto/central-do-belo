import type { Metadata } from "next";
import { ClubNext } from "@/components/clube/ClubNext";
import { AlbumTable } from "@/components/historia/AlbumTable";
import { FanExam } from "@/components/historia/FanExam";
import { IdolAlbum } from "@/components/historia/IdolAlbum";
import { ShirtRack } from "@/components/historia/ShirtRack";
import { Timeline } from "@/components/historia/Timeline";
import { TrophyLine } from "@/components/historia/TrophyLine";
import { TrophyRoom } from "@/components/historia/TrophyRoom";
import { Wardrobe } from "@/components/historia/Wardrobe";
import { FanBar } from "@/components/minigames/FanBar";
import { PageHeader } from "@/components/public/PageHeader";
import { SectionTitle } from "@/components/ui/SectionTitle";
import Link from "@/components/ui/SiteLink";
import { SOURCES, STATE_TITLES } from "@/lib/historia/data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "História do Belo",
  description:
    "A história do Botafogo-PB de 1931 até hoje, para mexer: gire a linha do tempo, abra a sala de troféus e complete o álbum de ídolos.",
  alternates: { canonical: "/historia" },
};

/** No computador, cada parte ocupa a largura toda e tem um jeito próprio de mexer; no celular, a versão de toque. */
function Section({
  id,
  label,
  description,
  wideHint,
  wide,
  children,
}: {
  id: string;
  label: string;
  description: string;
  wideHint: string;
  wide: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-label={label} className="mt-16 scroll-mt-16 md:mt-28 lg:mt-0 lg:scroll-mt-0 lg:pt-28">
      <div className="mx-auto max-w-6xl px-4 md:px-6 lg:hidden">
        <SectionTitle label={label} description={description} period />
        <div className="mt-7 md:mt-10">{children}</div>
      </div>
      <div className="hidden lg:block">
        <div className="flex items-end justify-between gap-12 px-[5vw]">
          <h2 className="display-title whitespace-nowrap text-[min(5.6vw,12svh)] leading-[0.86] text-ink">
            {label}
            <span className="text-accent">.</span>
          </h2>
          <p className="max-w-sm text-lg leading-snug text-ink-soft xl:text-xl">{wideHint}</p>
        </div>
        <div className="mt-8">{wide}</div>
      </div>
    </section>
  );
}

export default function HistoriaPage() {
  return (
    <>
      <Timeline header={<PageHeader crumbs={[{ label: "Início", href: "/" }, { label: "História do Belo" }]} label="História do Belo" />} />
      <FanBar className="mx-4 mt-8 max-w-6xl md:mx-6 lg:mx-[5vw] lg:mt-16 lg:max-w-none" />

      <Section
        id="armario"
        label="O armário"
        description="Cinco camisas contam quase cem anos. Toque em cada uma."
        wideHint="Cinco portas, quase cem anos. Passe o mouse para abrir cada uma."
        wide={<Wardrobe />}
      >
        <ShirtRack />
      </Section>
      <Section
        id="trofeus"
        label="Sala de troféus"
        description={`São ${STATE_TITLES.length} estaduais, pela conta da federação. Cada prateleira é uma década.`}
        wideHint={`${STATE_TITLES.length} estaduais, pela conta da federação. Corra o mouse pela fila.`}
        wide={<TrophyLine />}
      >
        <TrophyRoom />
      </Section>
      <Section
        id="idolos"
        label="Álbum de ídolos"
        description="Doze figurinhas de quem fez o Belo ser o Belo."
        wideHint="Doze figurinhas jogadas na mesa. Arraste, atire e clique para virar."
        wide={<AlbumTable />}
      >
        <IdolAlbum />
      </Section>

      <section id="prova" aria-label="Prova de torcedor" className="mt-16 scroll-mt-16 px-4 md:mt-28 md:px-6 lg:mt-0 lg:scroll-mt-0 lg:px-[5vw] lg:pt-28">
        <div className="mx-auto max-w-6xl lg:max-w-none">
          <div className="lg:hidden">
            <SectionTitle label="Prova de torcedor" description="Cinco perguntas. Tudo o que cai está nesta página." period />
          </div>
          <div className="hidden items-end justify-between gap-12 lg:flex">
            <h2 className="display-title whitespace-nowrap text-[min(5.6vw,12svh)] leading-[0.86] text-ink">
              Prova de torcedor<span className="text-accent">.</span>
            </h2>
            <p className="max-w-sm text-lg leading-snug text-ink-soft xl:text-xl">Cinco perguntas. Tudo o que cai está nesta página.</p>
          </div>
          <div className="mt-7 md:mt-10 lg:mt-8">
            <FanExam />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pb-8 md:px-6">
      <ClubNext current="/historia" />
      <div className="mt-10 text-sm leading-relaxed text-muted">
        <p>
          Os desenhos das camisas são ilustrações. Os fatos vêm do Jornal da Paraíba:{" "}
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
          .
        </p>
      </div>
      </div>
    </>
  );
}
