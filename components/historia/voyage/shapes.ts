/**
 * Os desenhos que a torcida forma. Cada um é uma nuvem de PEOPLE pontos no espaço:
 * um ponto por pessoa no maior público da Paraíba. Unidade: 1 é meia altura da tela.
 */
import { BODY, STAR } from "@/components/historia/Shirt";
import type { ShirtId } from "@/lib/historia/data";

export const PEOPLE = 44268;

export interface Cloud {
  at: Float32Array;
  color: Uint8Array;
  /** Os pontos que o mouse pinta, na cena da estrela. */
  paint?: Uint8Array;
}

type Rgb = [number, number, number];
const WHITE: Rgb = [244, 242, 239];
const RED: Rgb = [232, 53, 43];
const COAL: Rgb = [20, 20, 20];
const SMOKE: Rgb = [66, 65, 63];

const TAU = Math.PI * 2;
const rnd = Math.random;
/** Alguns ficam soltos no ar, em volta do desenho: dão profundidade. */
const LOOSE = 0.016;

function empty(): Cloud {
  return { at: new Float32Array(PEOPLE * 3), color: new Uint8Array(PEOPLE * 3) };
}

function put(cloud: Cloud, i: number, x: number, y: number, z: number, [r, g, b]: Rgb | number[], light = 1) {
  cloud.at[i * 3] = x;
  cloud.at[i * 3 + 1] = y;
  cloud.at[i * 3 + 2] = z;
  cloud.color[i * 3] = Math.min(255, r * light);
  cloud.color[i * 3 + 1] = Math.min(255, g * light);
  cloud.color[i * 3 + 2] = Math.min(255, b * light);
}

function loose(cloud: Cloud, i: number, colors: Rgb[]) {
  const angle = rnd() * TAU;
  const far = 0.85 + rnd() * 0.45;
  put(cloud, i, Math.cos(angle) * far, (rnd() - 0.5) * 2, Math.sin(angle) * far, colors[i % colors.length], 0.8);
}

/** Preenche a nuvem chamando `one` para cada pessoa; uma parte fica solta. */
function fill(one: (cloud: Cloud, i: number) => void, dust: Rgb[] | null): Cloud {
  const cloud = empty();
  for (let i = 0; i < PEOPLE; i++) {
    if (dust && i % Math.round(1 / LOOSE) === 0) loose(cloud, i, dust);
    else one(cloud, i);
  }
  return cloud;
}

/* ------------------------------ do papel para o espaço ------------------------------ */

interface Sheet {
  /** Cada ponto: x, y, metade da largura do trecho, posição no trecho (-1 a 1), borda, cor. */
  spots: Float32Array;
  total: number;
}

const FIELDS = 8;

/** Desenha num papel invisível e guarda os pontos pintados. `span` é a altura do papel no espaço. */
function sheet(width: number, height: number, span: number, draw: (ctx: CanvasRenderingContext2D) => void): Sheet {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  draw(ctx);
  const { data } = ctx.getImageData(0, 0, width, height);
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3] > 128;
  const spots: number[] = [];
  const k = span / height;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!solid(x, y)) continue;
      const from = x;
      while (solid(x, y)) x++;
      const half = (x - from) / 2;
      for (let at = from; at < x; at++) {
        const edge = at === from || at === x - 1 || !solid(at, y - 1) || !solid(at, y + 1);
        const p = (y * width + at) * 4;
        spots.push((at + 0.5 - width / 2) * k, (height / 2 - y - 0.5) * k, half * k, (at + 0.5 - from - half) / half, edge ? 1 : 0, data[p], data[p + 1], data[p + 2]);
      }
    }
  }
  return { spots: new Float32Array(spots), total: spots.length / FIELDS };
}

/** Escuro demais some no fundo preto: sobe até dar para ver. */
const visible = (c: Rgb): Rgb => (Math.max(...c) < 62 ? SMOKE : c);

/** Recorta o desenho em chapa grossa: frente, costas e a lateral mais escura. */
function slab({ spots, total }: Sheet, depth: number, dust: Rgb[], lift = true): Cloud {
  const edges: number[] = [];
  for (let n = 0; n < total; n++) if (spots[n * FIELDS + 4]) edges.push(n);
  return fill((cloud, i) => {
    const side = rnd() < 0.24;
    const n = (side ? edges[Math.floor(rnd() * edges.length)] : Math.floor(rnd() * total)) * FIELDS;
    const raw: Rgb = [spots[n + 5], spots[n + 6], spots[n + 7]];
    const color = lift ? visible(raw) : raw;
    const jitter = (rnd() - 0.5) * 0.005;
    const z = side ? (rnd() * 2 - 1) * depth : rnd() < 0.72 ? depth : -depth;
    put(cloud, i, spots[n] + jitter, spots[n + 1] + jitter, z, color, side ? 0.55 : z > 0 ? 1 : 0.7);
  }, dust);
}

/* ------------------------------------- camisas ------------------------------------- */

/** A camisa vestida: cada linha do desenho vira um tubo, com dobras no pano. */
export function shirt(id: ShirtId, onRed: boolean): Cloud {
  const dark = onRed ? COAL : SMOKE;
  const css = (c: Rgb) => `rgb(${c.join()})`;
  const paper = sheet(600, 600, 2.1, (ctx) => {
    ctx.scale(3, 3);
    ctx.save();
    ctx.clip(new Path2D(BODY));
    ctx.fillStyle = css(WHITE);
    ctx.fillRect(0, 0, 200, 200);
    const box = (color: Rgb, x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = css(color);
      ctx.fillRect(x, y, w, h);
    };
    if (id === "1931") box(dark, 0, 0, 100, 200);
    if (id === "1937") {
      box(dark, 0, 0, 200, 52);
      box(RED, 0, 76, 200, 24);
      box(dark, 0, 124, 200, 24);
      box(RED, 0, 172, 200, 28);
    }
    if (id === "1950" || id === "1970") for (let x = -4; x < 200; x += 32) box(dark, x, 0, 16, 200);
    ctx.restore();
    ctx.lineWidth = 8;
    ctx.strokeStyle = css(id === "1937" ? RED : dark);
    ctx.stroke(new Path2D("M70 21c6 17 54 17 60 0"));
    if (id === "1944") {
      ctx.translate(100, 92);
      ctx.scale(1.9, 1.9);
      ctx.fillStyle = css(dark);
      ctx.fill(new Path2D(STAR));
    }
  });
  const { spots, total } = paper;
  return fill((cloud, i) => {
    const n = Math.floor(rnd() * total) * FIELDS;
    const [x, y, half, u] = [spots[n], spots[n + 1], spots[n + 2], spots[n + 3]];
    const front = rnd() < 0.66 ? 1 : -1;
    const round = Math.sqrt(Math.max(0, 1 - u * u));
    const fold = Math.sin(x * 11 + y * 5) * 0.5 + Math.sin(x * 5 - y * 9) * 0.5;
    const z = front * (Math.min(0.3, half * 0.62) * round + fold * 0.02 * round);
    put(cloud, i, x, y, z, [spots[n + 5], spots[n + 6], spots[n + 7]], (0.84 - u * 0.2 + fold * 0.14) * (front > 0 ? 1 : 0.62));
  }, onRed ? [WHITE, COAL] : [WHITE, RED]);
}

/* -------------------------------------- taças -------------------------------------- */

/** O perfil da taça, de baixo para cima: raio e altura. Girado, vira a peça inteira. */
const CUP: [number, number][] = [
  [0, -1], [0.44, -1], [0.44, -0.8], [0.36, -0.78], [0.36, -0.62], [0.15, -0.58], [0.09, -0.46], [0.15, -0.36], [0.09, -0.27],
  [0.13, -0.16], [0.34, -0.02], [0.47, 0.22], [0.53, 0.52], [0.57, 0.86], [0.61, 0.9], [0.57, 0.92], [0.5, 0.86], [0.44, 0.5], [0, 0.18],
];

interface Lathe {
  point: (out: number[]) => number;
}

/** Sorteia pontos na superfície na proporção da área de cada faixa. Devolve a luz do ponto. */
function lathe(profile: [number, number][]): Lathe {
  const bands = profile.slice(1).map(([r, y], i) => {
    const [r0, y0] = profile[i];
    const long = Math.hypot(r - r0, y - y0);
    return { r0, y0, r, y, nx: (y - y0) / long, ny: (r0 - r) / long, area: ((r + r0) / 2) * long };
  });
  const sum = bands.reduce((a, b) => a + b.area, 0);
  const ears = 0.1;
  return {
    point(out) {
      const a = rnd() * TAU;
      if (rnd() < ears) {
        // As duas alças: um arco grosso de cada lado.
        const t = -1.15 + rnd() * 2.75;
        const b = rnd() * TAU;
        const reach = 0.3 + Math.cos(b) * 0.042;
        const side = rnd() < 0.5 ? 1 : -1;
        out[0] = side * (0.5 + Math.cos(t) * reach);
        out[1] = 0.47 + Math.sin(t) * reach * 1.08;
        out[2] = Math.sin(b) * 0.05;
        return 0.72 + Math.cos(b - 1) * 0.28;
      }
      let pick = rnd() * sum;
      const band = bands.find((b) => (pick -= b.area) <= 0) ?? bands[0];
      const t = rnd();
      const r = band.r0 + (band.r - band.r0) * t;
      out[0] = Math.cos(a) * r;
      out[1] = band.y0 + (band.y - band.y0) * t;
      out[2] = Math.sin(a) * r;
      const lit = Math.cos(a) * band.nx * -0.55 + band.ny * 0.5 + Math.sin(a) * band.nx * 0.65;
      // Dois brilhos verticais, como em metal polido.
      const shine = Math.cos(a * 3 + 0.9) > 0.82 && band.nx > 0.2 ? 0.34 : 0;
      return 0.64 + lit * 0.34 + shine;
    },
  };
}

interface Place {
  x: number;
  y: number;
  z: number;
  size: number;
  color?: Rgb;
}

export function cups(places: Place[], dust: Rgb[], color: Rgb = [226, 224, 220]): Cloud {
  const piece = lathe(CUP);
  const out = [0, 0, 0];
  const weights = places.map((p) => p.size ** 1.6);
  const sum = weights.reduce((a, b) => a + b, 0);
  return fill((cloud, i) => {
    let pick = rnd() * sum;
    const at = Math.max(0, weights.findIndex((w) => (pick -= w) <= 0));
    const { x, y, z, size, color: own } = places[at];
    const light = piece.point(out);
    put(cloud, i, x + out[0] * size, y + out[1] * size, z + out[2] * size, own ?? color, light);
  }, dust);
}

/* --------------------------------- letras e números --------------------------------- */

const font = (size: number) => `900 ${size}px ${getComputedStyle(document.documentElement).getPropertyValue("--font-archivo") || "sans-serif"}`;

/** Letras grossas em pé no espaço. Cada linha é ajustada para a mesma largura. */
export function letters(lines: { text: string; color: Rgb }[], dust: Rgb[], span = 1.9, depth = 0.13): Cloud {
  const width = 1100;
  const sizes = lines.map(({ text }) => {
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.font = font(100);
    return Math.min(620, (100 * (width - 40)) / ctx.measureText(text).width);
  });
  const height = Math.ceil(sizes.reduce((a, s) => a + s * 0.82, 0)) + 30;
  const scale = Math.min(span / height, (span * 1.15) / width);
  return slab(
    sheet(width, height, height * scale, (ctx) => {
      ctx.textAlign = "center";
      let y = 10;
      lines.forEach(({ text, color }, i) => {
        ctx.font = font(sizes[i]);
        ctx.fillStyle = `rgb(${color.join()})`;
        y += sizes[i] * 0.74;
        ctx.fillText(text, width / 2, y);
        y += sizes[i] * 0.08;
      });
    }),
    depth,
    dust,
    false,
  );
}

/* --------------------------------- escudos e placares --------------------------------- */

const images = new Map<string, Promise<HTMLImageElement>>();
function picture(src: string): Promise<HTMLImageElement> {
  const ready = images.get(src);
  if (ready) return ready;
  const wait = new Promise<HTMLImageElement>((done, fail) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = fail;
    img.src = src;
  });
  images.set(src, wait);
  return wait;
}

export async function crest(src: string, span = 1.95): Promise<Cloud> {
  const img = await picture(src);
  const height = 560;
  const width = Math.round((img.width / img.height) * height);
  return slab(sheet(width, height, span, (ctx) => ctx.drawImage(img, 0, 0, width, height)), 0.09, [WHITE, RED]);
}

interface Side {
  short: string;
  crest?: string;
  goals: number;
}

/** O placar: dois escudos em cima, os gols enormes embaixo. */
export async function score(home: Side, away: Side, onRed: boolean): Promise<Cloud> {
  const [a, b] = await Promise.all([home, away].map((side) => (side.crest ? picture(side.crest) : null)));
  const width = 900;
  const height = 800;
  return slab(
    sheet(width, height, 1.85, (ctx) => {
      ctx.textAlign = "center";
      [a, b].forEach((img, i) => {
        const x = i === 0 ? 220 : 680;
        if (img) return ctx.drawImage(img, x - 165, 0, 330, 330);
        ctx.font = font(150);
        ctx.fillStyle = `rgb(${WHITE.join()})`;
        ctx.fillText([home, away][i].short, x, 220);
      });
      ctx.font = font(520);
      [home.goals, away.goals].forEach((goals, i) => {
        const won = goals > [away.goals, home.goals][i];
        ctx.fillStyle = `rgb(${(won && !onRed ? RED : WHITE).join()})`;
        ctx.fillText(String(goals), i === 0 ? 220 : 680, 775);
      });
      ctx.font = font(120);
      ctx.fillStyle = `rgb(${WHITE.join()})`;
      ctx.fillText("×", 450, 620);
    }),
    0.08,
    [WHITE, onRed ? COAL : RED],
    !onRed,
  );
}

/** O escudo com a estrela ainda branca: quem pinta é o mouse. */
export function shield(): Cloud {
  const outline = new Path2D("M20 14h160v92c0 46-38 72-80 88-42-16-80-42-80-88z");
  const paper = sheet(600, 620, 2, (ctx) => {
    ctx.scale(3, 3);
    ctx.fillStyle = "rgb(52,51,50)";
    ctx.fill(outline);
    ctx.lineWidth = 9;
    ctx.strokeStyle = `rgb(${WHITE.join()})`;
    ctx.stroke(outline);
    ctx.translate(100, 94);
    ctx.scale(4.1, 4.1);
    ctx.fillStyle = "rgb(250,249,1)"; // Marca a estrela; a cor de verdade entra logo abaixo.
    ctx.fill(new Path2D(STAR));
  });
  const cloud = slab(paper, 0.08, [WHITE], false);
  cloud.paint = new Uint8Array(PEOPLE);
  for (let i = 0; i < PEOPLE; i++) {
    const c = i * 3;
    if (cloud.color[c] - cloud.color[c + 2] < 12) continue;
    cloud.paint[i] = 1;
    // A estrela salta um pouco do escudo.
    cloud.at[c + 2] += Math.sign(cloud.at[c + 2]) * 0.05;
    const light = cloud.color[c] / 250;
    cloud.color.set(WHITE.map((v) => v * light), c);
  }
  return cloud;
}

/* ---------------------------------- estádio e torcida ---------------------------------- */

const FANS: Rgb[] = [WHITE, WHITE, RED, [150, 148, 144], RED, WHITE, [92, 90, 87]];

/** O Almeidão visto de cima: campo, arquibancada em volta e quatro torres de luz. */
export function stadium(): Cloud {
  const LINE: Rgb = [235, 240, 235];
  const W = 0.78;
  const D = 0.5;
  return fill((cloud, i) => {
    const part = rnd();
    if (part < 0.24) {
      const x = (rnd() * 2 - 1) * W;
      const z = (rnd() * 2 - 1) * D;
      return put(cloud, i, x, -0.32, z, Math.floor((x / W + 1) * 6) % 2 ? [38, 122, 66] : [47, 143, 78]);
    }
    if (part < 0.31) {
      const at = rnd() * 2 - 1;
      const pick = Math.floor(rnd() * 8);
      const side = rnd() < 0.5 ? 1 : -1;
      const a = rnd() * TAU;
      const [x, z] =
        pick < 2 ? [at * W * 0.96, side * D * 0.94] : pick < 3 ? [side * W * 0.96, at * D * 0.94] : pick < 4 ? [0, at * D * 0.94]
        : pick < 6 ? [Math.cos(a) * 0.14, Math.sin(a) * 0.14] : pick < 7 ? [side * W * 0.74, at * 0.26] : [side * W * (0.85 + at * 0.11), (rnd() < 0.5 ? 1 : -1) * 0.26];
      return put(cloud, i, x, -0.31, z, LINE);
    }
    if (part < 0.335) {
      const tower = Math.floor(rnd() * 4);
      const x = (tower % 2 ? 1 : -1) * 1.16;
      const z = (tower < 2 ? 1 : -1) * 0.84;
      const head = rnd() < 0.55;
      return head
        ? put(cloud, i, x + (rnd() - 0.5) * 0.2, 0.74 + rnd() * 0.13, z + (rnd() - 0.5) * 0.03, [255, 255, 255], 1.1)
        : put(cloud, i, x + (rnd() - 0.5) * 0.018, -0.3 + rnd() * 1.05, z + (rnd() - 0.5) * 0.018, [120, 118, 115]);
    }
    // Degraus de verdade: a pessoa senta numa fileira, não entre duas.
    const row = Math.floor(rnd() ** 0.85 * 26);
    const a = rnd() * TAU;
    const aisle = Math.abs(((a / TAU) * 28) % 1) < 0.07;
    const reach = 1 + row * 0.019;
    const bow = (v: number) => Math.sign(v) * Math.abs(v) ** 0.72;
    return put(cloud, i, bow(Math.cos(a)) * 0.98 * reach, -0.27 + row * 0.0185, bow(Math.sin(a)) * 0.7 * reach, aisle ? SMOKE : FANS[(i * 7 + row) % FANS.length], 0.7 + row * 0.014);
  }, null);
}

/** De dentro da arquibancada: 44.268 pessoas, da grade lá embaixo até sumir de vista. */
export function crowd(aspect: number): Cloud {
  return fill((cloud, i) => {
    const depth = (i / PEOPLE) ** 0.62;
    const row = Math.floor(depth * 110);
    const z = 1.9 - row * 0.062;
    const wide = ((4 - z) / 4) * aspect * (1.12 + 0.3 * (1 - depth));
    const x = (rnd() * 2 - 1) * wide;
    const y = -0.66 + row * 0.0172 + (rnd() - 0.5) * 0.02;
    put(cloud, i, x, y, z, FANS[Math.floor(rnd() * FANS.length)], 1.05 - depth * 0.45);
  }, null);
}

/** O pódio da Série C de 2003: só dois subiam, e o Belo foi o terceiro. */
export function podium(): Cloud {
  const blocks = [
    { x: 0, top: 0.42, n: "1", color: [92, 90, 87] as Rgb },
    { x: -0.62, top: 0.08, n: "2", color: [92, 90, 87] as Rgb },
    { x: 0.62, top: -0.22, n: "3", color: RED },
  ];
  const digits = blocks.map(({ n }) =>
    sheet(200, 200, 0.5, (ctx) => {
      ctx.font = font(200);
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff";
      ctx.fillText(n, 100, 172);
    }),
  );
  const star = sheet(300, 300, 0.56, (ctx) => {
    ctx.translate(150, 150);
    ctx.scale(8.6, 8.6);
    ctx.fill(new Path2D(STAR));
  });
  return fill((cloud, i) => {
    if (rnd() < 0.13) {
      const n = Math.floor(rnd() * star.total) * FIELDS;
      return put(cloud, i, 0.62 + star.spots[n], 0.14 + star.spots[n + 1], (rnd() < 0.7 ? 1 : -1) * 0.07, WHITE);
    }
    const pick = Math.floor(rnd() * 3);
    const { x, top, color } = blocks[pick];
    if (rnd() < 0.24) {
      const { spots, total } = digits[pick];
      const n = Math.floor(rnd() * total) * FIELDS;
      return put(cloud, i, x + spots[n], top - 0.34 + spots[n + 1], 0.33, WHITE);
    }
    const h = top + 0.9;
    const face = rnd();
    const [u, v] = [rnd() * 2 - 1, rnd()];
    if (face < 0.45) return put(cloud, i, x + u * 0.3, top - v * h, 0.31, color, 0.82);
    if (face < 0.62) return put(cloud, i, x + u * 0.3, top, (v * 2 - 1) * 0.31, color, 1.25);
    return put(cloud, i, x + (u > 0 ? 1 : -1) * 0.3, top - v * h, (rnd() * 2 - 1) * 0.31, color, 0.5);
  }, [WHITE, RED]);
}

export const INK = { WHITE, RED, COAL };
