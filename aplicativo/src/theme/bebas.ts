/**
 * Largura de cada letra da Bebas Neue, em milésimos do tamanho da fonte, tirada
 * do próprio arquivo. Serve para os letreiros grandes caberem em qualquer
 * celular: o React Native não encolhe texto sozinho no navegador.
 */
const WIDTHS: [number, string][] = [
  [160, " "],
  [188, ".,:;'’"],
  [192, "IÍÎÏ"],
  [210, "!"],
  [265, "J"],
  [270, "-"],
  [276, "()"],
  [280, "ª"],
  [282, "º"],
  [300, "–"],
  [336, "\"“”"],
  [344, "FL"],
  [362, "Z"],
  [363, "EÉÊË?"],
  [364, "T"],
  [372, "S"],
  [382, "V"],
  [383, "CÇ"],
  [386, "P"],
  [389, "/"],
  [391, "G"],
  [394, "Y"],
  [400, "OQÓÔÕÖ0123456789+×−°"],
  [401, "AÁÀÂÃÄ"],
  [402, "UÚÛÜ"],
  [403, "R"],
  [404, "B"],
  [406, "DX"],
  [414, "K"],
  [417, "&"],
  [420, "H"],
  [427, "NÑ"],
  [500, "—"],
  [538, "M"],
  [557, "W"],
  [589, "%"],
];

const table = new Map<string, number>();
for (const [width, letters] of WIDTHS) for (const letter of letters) table.set(letter, width);

/** Largura do texto em pixels. A Bebas só tem maiúsculas. */
export function bebasWidth(text: string, size: number): number {
  let total = 0;
  for (const letter of text.toUpperCase()) total += table.get(letter) ?? 400;
  return (total * size) / 1000;
}

/** Maior tamanho, até `max`, em que todas as linhas cabem em `width`. */
export function fitSize(lines: string | readonly string[], width: number, max: number): number {
  const widest = Math.max(...(typeof lines === "string" ? [lines] : lines).map((line) => bebasWidth(line, 1)));
  return widest > 0 ? Math.min(max, Math.floor(width / widest)) : max;
}
