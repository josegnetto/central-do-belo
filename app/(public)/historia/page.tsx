import type { Metadata } from "next";
import { ClubNext } from "@/components/clube/ClubNext";
import { FanExam } from "@/components/historia/FanExam";
import { IdolAlbum } from "@/components/historia/IdolAlbum";
import { ShirtRack } from "@/components/historia/ShirtRack";
import { TimeMachine } from "@/components/historia/TimeMachine";
import { TrophyRoom } from "@/components/historia/TrophyRoom";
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

function Section({ label, description, children }: { label: string; description: string; children: React.ReactNode }) {
  return (
    <section aria-label={label} className="mt-16 md:mt-28">
      <SectionTitle label={label} description={description} period />
      <div className="mt-7 md:mt-10">{children}</div>
    </section>
  );
}

export default function HistoriaPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <PageHeader crumbs={[{ label: "Início", href: "/" }, { label: "História do Belo" }]} label="História do Belo" />
      <div className="mt-5 md:mt-8">
        <TimeMachine />
      </div>
      <FanBar className="mt-8" />

      <Section label="O armário" description="Cinco camisas contam quase cem anos. Toque em cada uma.">
        <ShirtRack />
      </Section>
      <Section
        label="Sala de troféus"
        description={`São ${STATE_TITLES.length} estaduais, pela conta da federação. Cada prateleira é uma década.`}
      >
        <TrophyRoom />
      </Section>
      <Section label="Álbum de ídolos" description="Doze figurinhas de quem fez o Belo ser o Belo.">
        <IdolAlbum />
      </Section>
      <Section label="Prova de torcedor" description="Cinco perguntas. Tudo o que cai está nesta página.">
        <FanExam />
      </Section>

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
  );
}
