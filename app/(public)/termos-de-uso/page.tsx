import type { Metadata } from "next";
import { InfoPage } from "@/components/public/info/InfoPage";
import Link from "@/components/ui/SiteLink";
import { SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Termos de Uso",
  description:
    "Termos de uso do Central do Belo: conteúdo, independência, propriedade intelectual, publicidade e limitação de responsabilidade.",
  alternates: { canonical: "/termos-de-uso" },
};

export default function TermosDeUsoPage() {
  return (
    <InfoPage
      title="Termos de Uso"
      path="/termos-de-uso"
      updated="16 de dezembro de 2026"
      intro={
        <p>
          Ao acessar o <strong>{SITE_NAME}</strong>, você concorda com os termos descritos abaixo. Se não concordar com
          algum ponto, recomendamos que não utilize o site.
        </p>
      }
      sections={[
        {
          title: "Sobre o conteúdo",
          body: (
            <p>
              O {SITE_NAME} é um portal jornalístico independente dedicado à cobertura do Botafogo-PB. Todo o conteúdo é
              produzido de boa-fé, com base em informações públicas e apuração própria. Análises (como as do Raio-X e da
              Análise Pós-Jogo) representam <strong>opinião editorial</strong>, não informação oficial do clube.
            </p>
          ),
        },
        {
          title: "Independência",
          body: (
            <p>
              Este portal <strong>não possui vínculo oficial</strong> com o Botafogo Futebol Clube da Paraíba. Marcas,
              escudos e nomes citados pertencem aos seus respectivos donos e são usados apenas em contexto informativo e
              jornalístico.
            </p>
          ),
        },
        {
          title: "Propriedade intelectual",
          body: (
            <p>
              Os textos publicados aqui são de autoria do {SITE_NAME}. É permitido citar trechos com crédito e link para
              a publicação original. A reprodução integral sem autorização é proibida.
            </p>
          ),
        },
        {
          title: "Correções",
          body: (
            <p>
              Prezamos pela precisão. Se você identificar qualquer erro em nossas publicações, entre em contato pelos
              canais da página de <Link href="/contato">contato</Link>. Correções são tratadas com prioridade.
            </p>
          ),
        },
        {
          title: "Publicidade",
          body: (
            <p>
              O site exibe anúncios de terceiros (Google AdSense) para financiar sua operação. Não nos responsabilizamos
              pelo conteúdo dos anúncios nem pelos sites por eles vinculados. Veja também nossa{" "}
              <Link href="/politica-de-privacidade">Política de Privacidade</Link>.
            </p>
          ),
        },
        {
          title: "Limitação de responsabilidade",
          body: (
            <p>
              Trabalhamos para manter o site disponível e as informações atualizadas, mas não garantimos disponibilidade
              ininterrupta nem ausência total de erros. O uso das informações publicadas é de responsabilidade do
              leitor.
            </p>
          ),
        },
        {
          title: "Alterações",
          body: (
            <p>
              Estes termos podem ser revisados a qualquer momento. A versão vigente é sempre a publicada nesta página.
            </p>
          ),
        },
      ]}
    />
  );
}
