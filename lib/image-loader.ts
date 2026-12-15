/**
 * Loader do next/image. As capas (servidas pela rota /covers) recebem a
 * largura pedida e voltam redimensionadas; o navegador escolhe no srcset a
 * menor que serve para a tela dele. Qualquer outra imagem passa direto.
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (!src.startsWith("/covers/")) return src;
  return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
}
