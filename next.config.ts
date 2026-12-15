import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import { DEVICE_SIZES, IMAGE_SIZES } from "./lib/image-sizes";

const nextConfig: NextConfig = {
  // Remove o header "X-Powered-By: Next.js" (higiene básica de segurança/SEO,
  // não expõe detalhe de stack desnecessário).
  poweredByHeader: false,
  images: {
    // O Cloudflare Workers não tem o otimizador de imagem da Vercel. Quem
    // redimensiona é a rota /covers (com o redimensionamento da Cloudflare);
    // o loader só acrescenta a largura que o navegador escolheu no srcset.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    deviceSizes: DEVICE_SIZES,
    imageSizes: IMAGE_SIZES,
  },
};

export default nextConfig;

// Permite que `next dev` acesse bindings do Cloudflare (quando configurados)
// durante o desenvolvimento local, sem precisar rodar via wrangler.
initOpenNextCloudflareForDev();
