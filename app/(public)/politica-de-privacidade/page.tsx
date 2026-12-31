import type { Metadata } from "next";
import { InfoPage } from "@/components/public/info/InfoPage";
import Link from "@/components/ui/SiteLink";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/constants";
import { getSiteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description:
    "Saiba como o Central do Belo coleta, usa e protege seus dados, em conformidade com a LGPD.",
  alternates: { canonical: "/politica-de-privacidade" },
};

export default function PoliticaDePrivacidadePage() {
  return (
    <InfoPage
      title="Política de Privacidade"
      path="/politica-de-privacidade"
      updated="31 de dezembro de 2026"
      intro={
        <p>
          Esta Política de Privacidade descreve como o <strong>{SITE_NAME}</strong> ({getSiteUrl()}) coleta, utiliza e
          protege as informações dos visitantes, em conformidade com a Lei Geral de Proteção de Dados (LGPD, Lei nº
          13.709/2018).
        </p>
      }
      sections={[
        {
          title: "Quais dados coletamos",
          body: (
            <>
              <p>
                O {SITE_NAME} é um portal de notícias de leitura livre: <strong>não exigimos cadastro</strong> e não
                coletamos dados pessoais identificáveis diretamente de você. De forma automática, podem ser coletados
                dados de navegação, como páginas visitadas, tempo de permanência, tipo de dispositivo, navegador e
                localização aproximada (cidade/estado), sempre de forma agregada e anônima.
              </p>
              <p>
                Os escudos dos times podem ser carregados do servidor do nosso fornecedor de dados de futebol. Como em
                qualquer imagem da internet, esse servidor recebe o endereço IP e o tipo de navegador de quem abre a
                página. Nenhuma outra informação sua é enviada a ele.
              </p>
            </>
          ),
        },
        {
          title: "Cookies",
          body: (
            <>
              <p>
                Utilizamos cookies e tecnologias semelhantes para melhorar sua experiência de navegação, lembrar
                preferências (como o aceite deste aviso, o tamanho da letra e a escalação que você está montando) e
                medir audiência. Você pode desativar os cookies nas configurações do seu navegador, mas algumas
                funcionalidades podem deixar de funcionar corretamente.
              </p>
              <p>
                Quem envia uma escalação em <Link href="/escalacao">Monte sua escalação</Link> recebe um cookie com um
                código aleatório, usado só para contar um voto por aparelho em cada jogo e permitir trocar a escalação
                até o início da partida. Não pedimos nome, e-mail nem login. Do endereço IP guardamos apenas um resumo
                irreversível, usado para barrar envios em massa.
              </p>
            </>
          ),
        },
        {
          title: "Google Analytics",
          body: (
            <p>
              Utilizamos o Google Analytics para entender como os visitantes usam o site (páginas mais lidas, origem do
              tráfego, etc.). Esses dados são coletados de forma agregada e não nos permitem identificar você
              individualmente. Saiba mais na{" "}
              <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
                Política de Privacidade do Google
              </a>
              .
            </p>
          ),
        },
        {
          title: "Publicidade e Google AdSense",
          body: (
            <>
              <p>
                Exibimos anúncios fornecidos pelo <strong>Google AdSense</strong>. O Google, como fornecedor terceiro,
                utiliza cookies (incluindo o cookie DART/DoubleClick) para exibir anúncios com base em suas visitas
                anteriores a este e a outros sites.
              </p>
              <ul>
                <li>
                  Você pode desativar a publicidade personalizada visitando as{" "}
                  <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
                    Configurações de anúncios do Google
                  </a>
                  .
                </li>
                <li>
                  Para saber mais sobre como o Google usa dados de sites parceiros, visite{" "}
                  <a
                    href="https://policies.google.com/technologies/partner-sites"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    esta página
                  </a>
                  .
                </li>
              </ul>
              <p>
                Além do Google, outros fornecedores terceiros podem veicular anúncios neste site por meio da rede do
                Google. Esses parceiros também podem usar cookies para medir desempenho e limitar a frequência com que
                um mesmo anúncio é exibido a você.
              </p>
            </>
          ),
        },
        {
          title: "Seus direitos (LGPD)",
          body: (
            <>
              <p>
                Nos termos da LGPD, você pode solicitar a confirmação da existência de tratamento de dados, o acesso, a
                correção ou a eliminação de dados pessoais eventualmente tratados por nós, bem como revogar o
                consentimento dado para o uso de cookies.
              </p>
              <p>
                Para exercer esses direitos, escreva para <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> ou use
                os canais da página de <Link href="/contato">contato</Link>. O responsável pelo tratamento dos dados
                coletados neste site é a equipe do {SITE_NAME}.
              </p>
            </>
          ),
        },
        {
          title: "Links externos",
          body: (
            <p>
              Nossas publicações podem conter links para sites de terceiros. Não nos responsabilizamos pelas práticas de
              privacidade desses sites. Recomendamos a leitura das políticas de cada um.
            </p>
          ),
        },
        {
          title: "Alterações nesta política",
          body: (
            <p>
              Esta política pode ser atualizada periodicamente. A data da última atualização está sempre indicada no
              topo da página.
            </p>
          ),
        },
      ]}
    />
  );
}
