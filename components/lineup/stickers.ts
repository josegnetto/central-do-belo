import { displayFont, fitText, loadImage, withHost } from "@/components/lineup/lineup-art";
import type { CardData, CardPlayer } from "@/components/lineup/share-cards";

/**
 * Adesivos transparentes da escalação, no molde dos do Strava: só os números
 * e o desenho do time, sem fundo nenhum. O torcedor cola por cima da própria
 * foto no story do Instagram e posiciona onde quiser.
 *
 * O desenho é feito numa tela grande e depois recortado rente ao conteúdo,
 * para o adesivo chegar no Instagram sem borda sobrando.
 */

export type StickerStyle = "numeros" | "esquema" | "faixa" | "time";
export type StickerColor = "branco" | "preto";

export const STICKER_STYLES: { id: StickerStyle; label: string }[] = [
  { id: "numeros", label: "Números" },
  { id: "esquema", label: "Esquema" },
  { id: "faixa", label: "Faixa" },
  { id: "time", label: "Time" },
];

type Ctx = CanvasRenderingContext2D;

interface Ink {
  main: string;
  soft: string;
  accent: string;
  shadow: string;
}

const INKS: Record<StickerColor, Ink> = {
  branco: { main: "#ffffff", soft: "rgba(255,255,255,0.82)", accent: "#ffffff", shadow: "rgba(0,0,0,0.35)" },
  preto: { main: "#0a0a0a", soft: "rgba(10,10,10,0.78)", accent: "#c0231b", shadow: "transparent" },
};

const RED = "#e8352b";
const CAPTAIN = "#facc15";

function bodyFont(): string {
  return getComputedStyle(document.body).fontFamily || "Arial, sans-serif";
}

interface Fonts {
  display: string;
  body: string;
}

function font(ctx: Ctx, family: string, weight: number, size: number) {
  ctx.font = `${weight} ${size}px ${family}`;
}

/** Sombra bem leve: segura a leitura em fotos claras sem virar "fundo". */
function softShadow(ctx: Ctx, ink: Ink, on: boolean) {
  ctx.shadowColor = on ? ink.shadow : "transparent";
  ctx.shadowBlur = on ? 10 : 0;
  ctx.shadowOffsetY = on ? 2 : 0;
}

function fitSize(ctx: Ctx, family: string, weight: number, text: string, max: number, start: number, min: number) {
  let size = start;
  font(ctx, family, weight, size);
  while (size > min && ctx.measureText(text).width > max) {
    size -= 2;
    font(ctx, family, weight, size);
  }
  return fitText(ctx, text, max);
}

/** Logo pintada na cor do adesivo (a estrela fica vermelha no branco). */
async function drawLogo(ctx: Ctx, color: StickerColor, cx: number, y: number, height: number) {
  const logo = await loadImage("/logo-cdb.png");
  if (!logo) return;
  const width = (logo.width / logo.height) * height;
  if (color === "branco") {
    ctx.drawImage(logo, cx - width / 2, y, width, height);
    return;
  }
  const tint = document.createElement("canvas");
  tint.width = Math.ceil(width);
  tint.height = Math.ceil(height);
  const t = tint.getContext("2d")!;
  t.drawImage(logo, 0, 0, width, height);
  t.globalCompositeOperation = "source-in";
  t.fillStyle = INKS.preto.main;
  t.fillRect(0, 0, width, height);
  ctx.drawImage(tint, cx - width / 2, y);
}

/** Bloco rótulo + valor, empilhado e centralizado, como os do Strava. */
function stackedStat(ctx: Ctx, f: Fonts, ink: Ink, label: string, value: string, cx: number, y: number, max: number) {
  ctx.textAlign = "center";
  ctx.fillStyle = ink.soft;
  font(ctx, f.body, 600, 40);
  ctx.fillText(label, cx, y);
  ctx.fillStyle = ink.main;
  ctx.fillText(fitSize(ctx, f.display, 900, value, max, 118, 64), cx, y + 122);
  return y + 122;
}

/**
 * Desenho do time como uma "rede de passes": cada jogador é um ponto, ligado
 * aos colegas da mesma linha e ao mais próximo da linha da frente. Faz o papel
 * do percurso no adesivo do Strava.
 */
function drawNetwork(
  ctx: Ctx,
  f: Fonts,
  ink: Ink,
  players: CardPlayer[],
  box: { x: number; y: number; w: number; h: number },
  options: { names?: boolean } = {},
) {
  const pos = (p: CardPlayer) => ({ x: box.x + (p.x / 100) * box.w, y: box.y + (p.y / 100) * box.h });

  const rows = new Map<number, CardPlayer[]>();
  for (const player of players) {
    const key = Math.round(player.y);
    rows.set(key, [...(rows.get(key) ?? []), player]);
  }
  const ordered = [...rows.entries()].sort((a, b) => b[0] - a[0]).map(([, row]) => row.sort((a, b) => a.x - b.x));

  ctx.strokeStyle = ink.main;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  softShadow(ctx, ink, true);
  ctx.beginPath();
  ordered.forEach((row, i) => {
    for (let j = 1; j < row.length; j++) {
      const a = pos(row[j - 1]);
      const b = pos(row[j]);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    const next = ordered[i + 1];
    if (!next) return;
    for (const player of row) {
      // Liga ao mais próximo da linha da frente; em empate (o goleiro entre os
      // dois zagueiros, por exemplo), liga aos dois.
      const closest = Math.min(...next.map((cand) => Math.abs(cand.x - player.x)));
      for (const cand of next.filter((c) => Math.abs(c.x - player.x) - closest < 1)) {
        const a = pos(player);
        const b = pos(cand);
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
    }
  });
  ctx.stroke();

  for (const player of players) {
    const { x, y } = pos(player);
    const r = player.captain ? 26 : 20;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = player.captain ? CAPTAIN : RED;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = ink.main;
    ctx.stroke();
    if (player.captain) {
      softShadow(ctx, ink, false);
      ctx.fillStyle = "#0a0a0a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      font(ctx, f.display, 900, 26);
      ctx.fillText("C", x, y + 1);
      ctx.textBaseline = "alphabetic";
      softShadow(ctx, ink, true);
    }
    if (options.names) {
      ctx.textAlign = "center";
      font(ctx, f.body, 700, 30);
      const name = fitText(ctx, player.name.split(" ").slice(-1)[0], 200);
      const nameY = y + r + 40;
      // Abre um vão nas linhas atrás do nome (o adesivo segue transparente).
      const width = ctx.measureText(name).width + 20;
      softShadow(ctx, ink, false);
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillRect(x - width / 2, nameY - 30, width, 42);
      ctx.restore();
      softShadow(ctx, ink, true);
      ctx.fillStyle = ink.main;
      ctx.fillText(name, x, nameY);
    }
  }
  softShadow(ctx, ink, false);
}

/* -------------------------------- Estilos -------------------------------- */

const CW = 1200;
const CH = 2000;

async function numeros(ctx: Ctx, f: Fonts, ink: Ink, color: StickerColor, data: CardData) {
  const cx = CW / 2;
  softShadow(ctx, ink, true);
  ctx.textAlign = "center";
  ctx.fillStyle = ink.main;
  font(ctx, f.display, 900, 44);
  ctx.fillText(fitSize(ctx, f.display, 900, data.matchLine.toUpperCase(), 900, 44, 30), cx, 120);

  let y = 240;
  for (const stat of data.stats.slice(0, 3)) {
    y = stackedStat(ctx, f, ink, stat.label, stat.value, cx, y, 960) + 120;
  }
  softShadow(ctx, ink, false);

  drawNetwork(ctx, f, ink, data.players, { x: cx - 230, y: y - 40, w: 460, h: 560 });
  softShadow(ctx, ink, true);
  await drawLogo(ctx, color, cx, y + 560, 110);
  softShadow(ctx, ink, false);
}

async function esquema(ctx: Ctx, f: Fonts, ink: Ink, color: StickerColor, data: CardData) {
  const cx = CW / 2;
  drawNetwork(ctx, f, ink, data.players, { x: 140, y: 60, w: 920, h: 1100 }, { names: true });

  softShadow(ctx, ink, true);
  ctx.textAlign = "center";
  ctx.fillStyle = ink.main;
  font(ctx, f.display, 900, 180);
  ctx.fillText(data.formation, cx, 1250);
  ctx.fillStyle = ink.soft;
  font(ctx, f.body, 700, 44);
  ctx.fillText(`Perfil ${data.profile.toLowerCase()} · ${data.matchLine}`, cx, 1330);
  await drawLogo(ctx, color, cx, 1390, 110);
  softShadow(ctx, ink, false);
}

async function faixa(ctx: Ctx, f: Fonts, ink: Ink, color: StickerColor, data: CardData) {
  const stats = data.stats.slice(0, 3);
  const colW = 360;
  const left = (CW - colW * stats.length) / 2;
  softShadow(ctx, ink, true);
  stats.forEach((stat, i) => {
    const cx = left + colW * i + colW / 2;
    ctx.textAlign = "center";
    ctx.fillStyle = ink.soft;
    ctx.fillText(fitSize(ctx, f.body, 600, stat.label, colW - 30, 34, 24), cx, 300);
    ctx.fillStyle = ink.main;
    ctx.fillText(fitSize(ctx, f.display, 900, stat.value, colW - 30, 78, 40), cx, 390);
  });
  ctx.textAlign = "center";
  ctx.fillStyle = ink.main;
  ctx.fillText(fitSize(ctx, f.display, 900, data.matchLine.toUpperCase(), 1000, 40, 28), CW / 2, 200);
  await drawLogo(ctx, color, CW / 2, 440, 90);
  softShadow(ctx, ink, false);
}

async function time(ctx: Ctx, f: Fonts, ink: Ink, color: StickerColor, data: CardData) {
  const cx = CW / 2;
  softShadow(ctx, ink, true);
  ctx.textAlign = "center";
  ctx.fillStyle = ink.soft;
  font(ctx, f.body, 700, 40);
  ctx.fillText("Minha escalação", cx, 120);
  ctx.fillStyle = ink.main;
  ctx.fillText(fitSize(ctx, f.display, 900, data.matchLine.toUpperCase(), 1000, 56, 32), cx, 196);

  // Do ataque para o gol, como se lê um time na escalação oficial.
  let y = 330;
  for (const line of [...data.lines].reverse()) {
    ctx.fillStyle = ink.soft;
    font(ctx, f.display, 900, 30);
    ctx.fillText(line.label, cx, y);
    ctx.fillStyle = ink.main;
    ctx.fillText(fitSize(ctx, f.display, 900, line.names.join(" · "), 1080, 52, 30), cx, y + 66);
    y += 160;
  }
  ctx.fillStyle = ink.main;
  font(ctx, f.display, 900, 96);
  ctx.fillText(data.formation, cx, y + 40);
  ctx.fillStyle = ink.soft;
  font(ctx, f.body, 600, 34);
  ctx.fillText(withHost("Monte a sua em {site}/escalacao"), cx, y + 110);
  await drawLogo(ctx, color, cx, y + 150, 100);
  softShadow(ctx, ink, false);
}

const DRAW: Record<StickerStyle, (ctx: Ctx, f: Fonts, ink: Ink, color: StickerColor, data: CardData) => Promise<void>> = {
  numeros,
  esquema,
  faixa,
  time,
};

/** Recorta a tela rente aos pixels desenhados, com uma margem para a sombra. */
function trim(canvas: HTMLCanvasElement, pad = 24): HTMLCanvasElement {
  const ctx = canvas.getContext("2d")!;
  const { width, height } = canvas;
  const pixels = ctx.getImageData(0, 0, width, height).data;
  let top = height;
  let left = width;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (pixels[(y * width + x) * 4 + 3] > 8) {
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
  }
  if (right < 0) return canvas;
  left = Math.max(0, left - pad);
  top = Math.max(0, top - pad);
  right = Math.min(width - 1, right + pad);
  bottom = Math.min(height - 1, bottom + pad);
  const out = document.createElement("canvas");
  out.width = right - left + 1;
  out.height = bottom - top + 1;
  out.getContext("2d")!.drawImage(canvas, left, top, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

export async function renderSticker(style: StickerStyle, color: StickerColor, data: CardData): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = CW;
  canvas.height = CH;
  const ctx = canvas.getContext("2d")!;
  await document.fonts?.ready;
  const fonts = { display: displayFont(), body: bodyFont() };
  ctx.textBaseline = "alphabetic";
  await DRAW[style](ctx, fonts, INKS[color], color, data);
  const out = trim(canvas);
  return new Promise((resolve, reject) =>
    out.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Falha ao gerar o adesivo."))), "image/png"),
  );
}
