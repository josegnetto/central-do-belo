/**
 * O campo da página inicial, visto de trás do nosso gol como nos gráficos de
 * escalação da TV. Aqui fica só a conta: as linhas e os jogadores passam pela
 * mesma, então tudo cai no lugar certo.
 */

/** Tamanho da linha de fundo do adversário em relação à nossa: é o que dá a profundidade. */
const FAR = 0.74;

/** Ponto do campo visto de cima (0 a 100, com o ataque no alto) → o mesmo ponto em perspectiva. */
export function project(x: number, y: number): { x: number; y: number; scale: number } {
  const scale = 1 / (1 + (1 / FAR - 1) * (1 - y / 100));
  return { x: 50 + (x - 50) * scale, y: ((scale - FAR) / (1 - FAR)) * 100, scale };
}

type Point = [x: number, y: number];

function path(points: Point[], close = false): string {
  const steps = points.map(([x, y]) => {
    const point = project(x, y);
    return `${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
  });
  return `M${steps.join("L")}${close ? "Z" : ""}`;
}

const box = (x1: number, y1: number, x2: number, y2: number) =>
  path([[x1, y1], [x2, y1], [x2, y2], [x1, y2]], true);

/** Arco de círculo no gramado (vira elipse na perspectiva). */
function arc(cy: number, from: number, to: number): string {
  const steps = 20;
  return path(
    Array.from({ length: steps + 1 }, (_, i): Point => {
      const angle = from + ((to - from) * i) / steps;
      return [50 + 12 * Math.cos(angle), cy + 9.2 * Math.sin(angle)];
    }),
  );
}

/** Onde o arco da meia-lua encontra a linha da área. */
const EDGE = Math.asin(6 / 9.2);

export const GRASS = box(0, 0, 100, 100);
export const BANDS = [0, 1, 2, 3, 4].map((i) => box(0, i * 20, 100, i * 20 + 10)).join("");
export const LINES = [
  box(3, 2.5, 97, 97.5),
  path([[3, 50], [97, 50]]),
  arc(50, 0, 2 * Math.PI),
  // nossa área
  box(21, 80, 79, 97.5),
  box(36.5, 91.5, 63.5, 97.5),
  arc(86, Math.PI + EDGE, 2 * Math.PI - EDGE),
  // área do adversário
  box(21, 2.5, 79, 20),
  box(36.5, 2.5, 63.5, 8.5),
  arc(14, EDGE, Math.PI - EDGE),
].join("");
