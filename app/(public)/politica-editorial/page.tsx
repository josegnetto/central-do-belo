import type { Metadata } from "next";
import { InfoPage } from "@/components/public/info/InfoPage";
import Link from "@/components/ui/SiteLink";
import { CONTACT_EMAIL, EDITORIAL_BYLINE, SITE_NAME } from "@/lib/constants";
import { getSiteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Política Editorial",
  description:
    "Como o Central do Belo apura, escreve, credita fontes e corrige erros: nossa linha editorial e política de correções.",
  alternates: { canonical: `${getSiteUrl()}/politica-editorial` },
};

export default function PoliticaEditorialPage() {
  return (
    <InfoPage
      title="Política Editorial"
      path="/politica-editorial"
      updated="31 de dezembro de 2026"
      intro={
        <p>
          Esta página explica como o <strong>{SITE_NAME}</strong> produz seu conteúdo: quem escreve, de onde vêm as
          informações, como separamos fato de opinião e o que fazemos quando erramos.
        </p>
      }
      sections={[
        {
          title: "Quem escreve",
          body: (
            <p>
              A maior parte das publicações é assinada pela <strong>{EDITORIAL_BYLINE}</strong>, formada por torcedores
              que acompanham o Botafogo-PB de perto. Textos produzidos por jornalistas e colaboradores convidados são{" "}
              <strong>assinados com o nome do autor</strong> no topo da publicação. Em ambos os casos, todo texto
              publicado aqui é <strong>escrito por pessoas</strong> e revisado antes de ir ao ar pela redação, que
              responde editorialmente por tudo que publica. Não publicamos conteúdo gerado automaticamente sem revisão,
              nem textos copiados de outros veículos.
            </p>
          ),
        },
        {
          title: "Como apuramos",
          body: (
            <ul>
              <li>
                Partimos de fontes primárias sempre que possível: súmulas, tabelas e notas oficiais da CBF, da FPF e do
                próprio clube, coletivas de imprensa e transmissões das partidas.
              </li>
              <li>
                Quando a informação vem de outro veículo, isso é dito claramente no texto, com{" "}
                <strong>crédito e link</strong> para a publicação original.
              </li>
              <li>
                Boato não é notícia. Informação que não conseguimos confirmar ou é publicada como especulação, com essa
                ressalva explícita, ou não é publicada.
              </li>
            </ul>
          ),
        },
        {
          title: "Fato e opinião",
          body: (
            <>
              <p>As editorias têm papéis diferentes e isso está sinalizado em cada página:</p>
              <ul>
                <li>
                  <strong>Notícias:</strong> relato factual e verificável.
                </li>
                <li>
                  <strong>Raio-X Pré-Jogo</strong> e <strong>Análise Pós-Jogo:</strong> leitura tática, baseada em dados
                  e observação, com interpretação da redação.
                </li>
                <li>
                  <strong>Mercado da Bola:</strong> registro de chegadas e saídas do elenco. <strong>Oficial</strong> é
                  o que foi anunciado pelo clube ou tem contrato assinado. <strong>Negociando</strong>{" "}
                  indica conversas em andamento, sem anúncio oficial, e pode não se confirmar; sempre que possível, citamos a fonte.
                  Quando uma negociação não fecha, ela fica no histórico como &ldquo;não fechou&rdquo;.
                </li>
              </ul>
            </>
          ),
        },
        {
          title: "Imagens",
          body: (
            <p>
              Usamos imagens próprias, de bancos com licença de uso ou material de divulgação, sempre com o crédito
              devido. Se você é o autor de alguma imagem publicada aqui e quer o crédito corrigido ou a remoção do
              material, fale conosco: resolvemos rapidamente.
            </p>
          ),
        },
        {
          title: "Correções",
          body: (
            <>
              <p>Erramos como qualquer redação, e corrigir é parte do trabalho. Nosso compromisso:</p>
              <ul>
                <li>Erros factuais são corrigidos assim que confirmados.</li>
                <li>
                  Correções relevantes ficam registradas no próprio texto, com a data da alteração. Não apagamos o
                  histórico silenciosamente.
                </li>
                <li>
                  Para apontar um erro, use a página de <Link href="/contato">contato</Link> ou escreva para{" "}
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Correções têm prioridade sobre qualquer outra
                  mensagem.
                </li>
              </ul>
            </>
          ),
        },
        {
          title: "Independência e publicidade",
          body: (
            <>
              <p>
                O {SITE_NAME} <strong>não tem vínculo oficial</strong> com o Botafogo Futebol Clube da Paraíba e não
                recebe pauta do clube. O site é sustentado por publicidade, e a{" "}
                <strong>área comercial não interfere na linha editorial</strong>: anunciante não define, aprova nem veta
                conteúdo. Qualquer publicação paga ou patrocinada, caso venha a existir, será identificada como tal no
                próprio texto.
              </p>
              <p>
                Veja também nossos <Link href="/termos-de-uso">Termos de Uso</Link> e a{" "}
                <Link href="/politica-de-privacidade">Política de Privacidade</Link>.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
