// Proxy cacheado e redimensionador das imagens de capa do Supabase Storage.
//
// Usa a Cache API nativa da Cloudflare (`caches.default`) na borda: a primeira
// requisição de cada variante busca do Supabase, as seguintes (de qualquer
// visitante, em qualquer lugar) saem direto do cache, sem tocar no Supabase.
// Arquivos são content-addressed (nome com timestamp + hash aleatório, nunca
// reescritos — ver ImageUploader), então cache "immutable" por 1 ano é seguro.
//
// Com `?w=`, a imagem volta na largura pedida (arredondada para cima numa
// lista fixa) e em WebP quando o navegador aceita, via redimensionamento da
// própria Cloudflare. Sem isso o celular baixava a foto original: na home,
// 7 MB de imagem, com capas PNG de 2,4 MB exibidas com 350px de largura.

import { IMAGE_WIDTHS } from "@/lib/image-sizes";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;

type CloudflareImageInit = RequestInit & {
  cf: { image: { width: number; fit: "scale-down"; quality: number; format?: "webp" } };
};

function pickWidth(requested: string | null): number | null {
  const value = Number(requested);
  if (!requested || !Number.isFinite(value) || value <= 0) return null;
  return IMAGE_WIDTHS.find((width) => width >= value) ?? IMAGE_WIDTHS[IMAGE_WIDTHS.length - 1];
}

async function resize(targetUrl: string, width: number, format: "webp" | undefined) {
  try {
    const init: CloudflareImageInit = {
      cf: { image: { width, fit: "scale-down", quality: 75, ...(format ? { format } : {}) } },
    };
    const response = await fetch(targetUrl, init);
    // A Cloudflare marca no cabeçalho cf-resized quando não conseguiu
    // transformar (cota esgotada, formato não suportado); fora do Worker
    // (desenvolvimento local) a opção cf é ignorada e a original volta.
    const failed = response.headers.get("cf-resized")?.includes("err");
    if (response.ok && response.body && !failed) return response;
  } catch {
    // cai na original abaixo
  }
  return null;
}

export async function GET(request: Request, context: { params: Promise<{ path: string[] }> }) {
  if (!SUPABASE_URL) {
    return new Response("Not configured", { status: 404 });
  }

  const { path } = await context.params;
  const targetUrl = `${SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/public/${path
    .map(encodeURIComponent)
    .join("/")}`;

  const width = pickWidth(new URL(request.url).searchParams.get("w"));
  const format = width && (request.headers.get("accept") ?? "").includes("image/webp") ? "webp" : undefined;

  const cache = (globalThis as unknown as { caches?: { default: Cache } }).caches?.default;
  const cacheKey = new Request(`${targetUrl}?w=${width ?? "original"}&f=${format ?? "original"}`, {
    method: "GET",
  });

  if (cache) {
    const cached = await cache.match(cacheKey);
    if (cached) return cached;
  }

  const resized = width ? await resize(targetUrl, width, format) : null;
  const origin = resized ?? (await fetch(targetUrl));

  if (!origin.ok || !origin.body) {
    return new Response("Not found", { status: origin.status || 404 });
  }

  // Pediu uma largura e veio a original: falha da transformação. Serve, mas
  // com cache curto e fora da Cache API, para a próxima visita tentar de novo
  // em vez de ficar um ano com a foto pesada.
  const fellBack = width !== null && resized === null;

  const headers = new Headers();
  headers.set("Content-Type", origin.headers.get("content-type") ?? "application/octet-stream");
  headers.set("Cache-Control", fellBack ? "public, max-age=3600" : "public, max-age=31536000, immutable");
  headers.set("Vary", "Accept");
  headers.set("X-Covers", resized ? `resized-${width}${format ? "-" + format : ""}` : "original");

  const response = new Response(origin.body, { status: 200, headers });

  if (cache && !fellBack) {
    await cache.put(cacheKey, response.clone());
  }

  return response;
}
