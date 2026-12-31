import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import { DEVICE_SIZES, IMAGE_SIZES } from "./lib/image-sizes";

const nextConfig: NextConfig = {
  // Remove o header "X-Powered-By: Next.js" (higiene básica de segurança/SEO,
  // não expõe detalhe de stack desnecessário).
  poweredByHeader: false,
  // Título, descrição e endereço canônico vão sempre na cabeça da página. Por
  // padrão, nas páginas que esperam o banco, o Next os manda depois, no corpo,
  // onde o Google não aceita o endereço canônico; e a página pronta que o site
  // reaproveita (lib/page-cache.ts) tem que servir para leitor e para robô.
  htmlLimitedBots: /.*/,
  images: {
    // O Cloudflare Workers não tem o otimizador de imagem da Vercel. Quem
    // redimensiona é a rota /covers (com o redimensionamento da Cloudflare);
    // o loader só acrescenta a largura que o navegador escolheu no srcset.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    deviceSizes: DEVICE_SIZES,
    imageSizes: IMAGE_SIZES,
  },
  // Cabeçalhos de segurança básicos em todas as respostas. Sem CSP de
  // propósito: AdSense e Analytics carregam scripts de vários domínios, e uma
  // política mal calibrada derruba os anúncios; fica para uma etapa própria.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ],
      },
    ];
  },
  // A editoria Scout (/contratacoes) saiu do site. Links antigos, inclusive os
  // já indexados pelo Google, levam para a lista de publicações em vez de 404.
  async redirects() {
    return [
      { source: "/contratacoes", destination: "/publicacoes", permanent: true },
      { source: "/contratacoes/:slug*", destination: "/publicacoes", permanent: true },
    ];
  },
};

export default nextConfig;

// Permite que `next dev` acesse bindings do Cloudflare (quando configurados)
// durante o desenvolvimento local, sem precisar rodar via wrangler.
initOpenNextCloudflareForDev();
