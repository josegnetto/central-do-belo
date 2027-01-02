/** Se a placa de vídeo deste aparelho desenha para a página. */
export function canDraw(): boolean {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl"));
  } catch {
    return false;
  }
}
