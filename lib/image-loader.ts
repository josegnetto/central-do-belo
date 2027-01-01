/**
 * Loader do next/image. As capas (servidas pela rota /covers) recebem a
 * largura pedida e voltam redimensionadas; o navegador escolhe no srcset a
 * menor que serve para a tela dele. Qualquer outra imagem passa direto.
 *
 * A URL da capa pode trazer o enquadramento depois de um "#" ("#fx=46&fy=7",
 * ver lib/cover-framing.ts). Ele sai daqui: o que vem depois do "#" nunca vai
 * ao servidor, então "capa.jpg#fx=46&fy=7?w=640" chegava à rota sem a largura
 * e o celular baixava a foto original. O enquadramento não depende da URL da
 * imagem — é aplicado por object-position.
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (!src.startsWith("/covers/")) return src;
  const path = src.split("#")[0];
  return `${path}${path.includes("?") ? "&" : "?"}w=${width}`;
}
