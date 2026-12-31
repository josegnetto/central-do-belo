import type { Metadata } from "next";
import Link from "@/components/ui/SiteLink";
import { Breadcrumbs } from "@/components/public/Breadcrumbs";
import { StarMark } from "@/components/ui/StarMark";
import { SITE_NAME, SOCIAL_LINKS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Sobre",
  description:
    "Conheça o Central do Belo: portal independente dedicado à cobertura completa do Botafogo-PB.",
  alternates: { canonical: "/sobre" },
};

export default function SobrePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-6">
      <Breadcrumbs items={[{ label: "Início", href: "/" }, { label: "Sobre" }]} />
      <h1 className="mt-3 flex items-center gap-2 text-3xl font-bold text-ink">
        <StarMark className="h-6 w-6" />
        Sobre o {SITE_NAME}
      </h1>

      <div className="article-body prose prose-lg mt-6 max-w-none">
        <p>
          O <strong>{SITE_NAME}</strong> (CDB) é um portal de notícias independente, criado por
          torcedores e dedicado exclusivamente à cobertura do <strong>Botafogo Futebol Clube da
          Paraíba</strong>, o Belo.
        </p>
        <p>Nossa produção editorial é organizada em três frentes:</p>
        <ul>
          <li>
            <strong>Notícias</strong> — o dia a dia do clube: bastidores, elenco, diretoria e
            competições.
          </li>
          <li>
            <strong>Raio-X Pré-Jogo</strong> — análises antes de cada partida, com prováveis
            escalações, desfalques e retrospecto.
          </li>
          <li>
            <strong>Análise Pós-Jogo</strong> — leitura tática e avaliação de desempenho depois que
            a bola para de rolar.
          </li>
        </ul>
        <p>
          Também acompanhamos o Belo dentro de campo: o{" "}
          <Link href="/calendario">calendário de jogos</Link>, com data, horário e estádio de cada
          partida, e a <Link href="/tabela">tabela de classificação</Link> das competições que o
          clube disputa. No <Link href="/mercado">mercado da bola</Link>, registramos quem chega e
          quem sai do elenco e o que está em negociação. Antes de cada jogo, a torcida pode{" "}
          <Link href="/escalacao">montar a própria escalação</Link>, e a mais votada vira a
          escalação da torcida nas nossas redes.
        </p>
        <p>
          Somos um veículo <strong>independente</strong>, sem vínculo oficial com o Botafogo-PB. As
          opiniões publicadas aqui são de responsabilidade dos nossos autores e não representam o
          clube.
        </p>
        <p>
          Todo o conteúdo publicado aqui é escrito e revisado por pessoas. Nossa{" "}
          <Link href="/politica-editorial">Política Editorial</Link> detalha como apuramos as
          informações, como creditamos fontes, como separamos notícia de opinião e o que fazemos
          quando erramos.
        </p>
        <p>
          Quer falar com a gente? Visite a página de{" "}
          <Link href="/contato">contato</Link> ou nos encontre nas redes sociais como{" "}
          <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer">
            {SOCIAL_LINKS.handle}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
