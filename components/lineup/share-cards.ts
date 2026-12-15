import { displayFont, fitText, loadImage, roundRect, withHost } from "@/components/lineup/lineup-art";

/**
 * Cartões de compartilhar do "Monte sua escalação", no espírito dos resumos de
 * treino do Strava: a escalação vira um cartaz com números grandes que dizem
 * algo sobre quem montou (sintonia com a torcida, escolha ousada, perfil).
 *
 * Tudo é desenhado no aparelho, num <canvas>. A foto do modelo "Sua foto" não
 * sai do celular de ninguém.
 */

export type CardTemplate = "campo" | "ficha" | "foto" | "adesivo";

export const TEMPLATES: { id: CardTemplate; label: string; hint: string }[] = [
  { id: "campo", label: "Campo", hint: "O time no gramado, com seus números" },
  { id: "ficha", label: "Ficha", hint: "Cartaz com os números em destaque" },
  { id: "foto", label: "Sua foto", hint: "Sua foto com a escalação por cima" },
  { id: "adesivo", label: "Adesivo", hint: "Fundo transparente para pôr no seu story" },
];

export interface CardPlayer {
  x: number;
  y: number;
  name: string;
  number: number;
  captain: boolean;
}

export interface CardStat {
  label: string;
  value: string;
  sub?: string;
}

export interface CardData {
  matchLine: string;
  details: string;
  formation: string;
  profile: string;
  players: CardPlayer[];
  /** Nomes por setor, da defesa para o ataque, para os modelos em texto. */
  lines: { label: string; names: string[] }[];
  stats: CardStat[];
  /** Destaque grande do modelo "Ficha": a sintonia, ou o perfil sem votos. */
  hero: { value: string; label: string };
  photo?: CanvasImageSource & { width: number; height: number };
}

const W = 1080;
const H = 1920;
const RED = "#c0231b";
const RED_BRIGHT = "#e8352b";
const INK = "#f4f2ef";
const MUTED = "#a8a6a1";

type Ctx = CanvasRenderingContext2D;

function setFont(ctx: Ctx, font: string, weight: number, size: number) {
  ctx.font = `${weight} ${size}px ${font}`;
}

/** Diminui a fonte até o texto caber; abaixo do mínimo, corta com reticências. */
function fitFont(ctx: Ctx, font: string, weight: number, text: string, max: number, start: number, min: number) {
  let size = start;
  setFont(ctx, font, weight, size);
  while (size > min && ctx.measureText(text).width > max) {
    size -= 2;
    setFont(ctx, font, weight, size);
  }
  return fitText(ctx, text, max);
}

function shadow(ctx: Ctx, on: boolean) {
  ctx.shadowColor = on ? "rgba(0,0,0,0.65)" : "transparent";
  ctx.shadowBlur = on ? 18 : 0;
  ctx.shadowOffsetY = on ? 4 : 0;
}

async function drawLogo(ctx: Ctx, x: number, y: number, height: number) {
  const logo = await loadImage("/logo-cdb.png");
  if (!logo) return 0;
  const width = (logo.width / logo.height) * height;
  ctx.drawImage(logo, x, y, width, height);
  return width;
}

/** Gramado, linhas e jogadores. `transparent` desenha só as linhas (adesivo). */
function drawPitch(
  ctx: Ctx,
  font: string,
  box: { x: number; y: number; w: number; h: number },
  players: CardPlayer[],
  options: { transparent?: boolean; scale?: number } = {},
) {
  const { x, y, w, h } = box;
  const k = options.scale ?? 1;

  if (!options.transparent) {
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 ? "#11261a" : "#0f2116";
      ctx.fillRect(x, y + (h / 10) * i, w, h / 10 + 1);
    }
  }

  const sx = w / 68;
  const sy = h / 90;
  ctx.strokeStyle = options.transparent ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.22)";
  ctx.lineWidth = options.transparent ? 4 : 3;
  const rect = (rx: number, ry: number, rw: number, rh: number) =>
    ctx.strokeRect(x + rx * sx, y + ry * sy, rw * sx, rh * sy);
  rect(2, 2, 64, 86);
  rect(14, 72, 40, 16);
  rect(24.5, 82.5, 19, 5.5);
  rect(14, 2, 40, 16);
  rect(24.5, 2, 19, 5.5);
  ctx.beginPath();
  ctx.moveTo(x + 2 * sx, y + 45 * sy);
  ctx.lineTo(x + 66 * sx, y + 45 * sy);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 34 * sx, y + 45 * sy, 8 * sx, 0, Math.PI * 2);
  ctx.stroke();

  const r = 40 * k;
  ctx.textAlign = "center";
  for (const player of players) {
    const cx = x + (player.x / 100) * w;
    const cy = y + (player.y / 100) * h;

    shadow(ctx, true);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = RED;
    ctx.fill();
    shadow(ctx, false);
    ctx.lineWidth = 5 * k;
    ctx.strokeStyle = "rgba(255,255,255,0.92)";
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.textBaseline = "middle";
    setFont(ctx, font, 900, 34 * k);
    ctx.fillText(String(player.number), cx, cy + 2 * k);

    if (player.captain) {
      const bx = cx + r * 0.78;
      const by = cy - r * 0.78;
      ctx.beginPath();
      ctx.arc(bx, by, 17 * k, 0, Math.PI * 2);
      ctx.fillStyle = "#facc15";
      ctx.fill();
      ctx.fillStyle = "#0a0a0a";
      setFont(ctx, font, 900, 20 * k);
      ctx.fillText("C", bx, by + 1);
    }

    setFont(ctx, font, 800, 26 * k);
    const name = fitText(ctx, player.name, 230 * k);
    const nameW = ctx.measureText(name).width + 22 * k;
    const nameY = cy + r + 25 * k;
    ctx.fillStyle = "rgba(0,0,0,0.78)";
    roundRect(ctx, cx - nameW / 2, nameY - 20 * k, nameW, 40 * k, 6 * k);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(name, cx, nameY + 1);
    ctx.textBaseline = "alphabetic";
  }
  ctx.textAlign = "left";
}

/** Bloco de número no estilo Strava: rótulo pequeno, valor grande, detalhe embaixo. */
function drawStat(ctx: Ctx, font: string, stat: CardStat, x: number, y: number, maxW: number, size = 64) {
  ctx.textAlign = "left";
  ctx.fillStyle = MUTED;
  ctx.fillText(fitFont(ctx, font, 700, stat.label, maxW, Math.round(size * 0.42), Math.round(size * 0.3)), x, y);
  ctx.fillStyle = INK;
  const value = fitFont(ctx, font, 900, stat.value, maxW, size, Math.round(size * 0.55));
  ctx.fillText(value, x, y + size * 1.05);
  if (stat.sub) {
    ctx.fillStyle = MUTED;
    setFont(ctx, font, 600, Math.round(size * 0.38));
    ctx.fillText(fitText(ctx, stat.sub, maxW), x, y + size * 1.05 + size * 0.55);
  }
}

function drawStatsGrid(ctx: Ctx, font: string, stats: CardStat[], x: number, y: number, w: number, columns: number) {
  const colW = w / columns;
  stats.forEach((stat, i) => {
    const col = i % columns;
    const row = Math.floor(i / columns);
    const cx = x + col * colW;
    const cy = y + row * 190;
    if (col > 0) {
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.fillRect(cx - 24, cy - 30, 2, 150);
    }
    drawStat(ctx, font, stat, cx, cy, colW - 48);
  });
}

function drawFooter(ctx: Ctx, font: string, y: number) {
  ctx.textAlign = "center";
  ctx.fillStyle = INK;
  setFont(ctx, font, 800, 32);
  ctx.fillText(withHost("Monte a sua em {site}/escalacao"), W / 2, y);
  ctx.textAlign = "left";
}

async function drawHeader(ctx: Ctx, font: string, data: CardData, top: number) {
  const logoW = await drawLogo(ctx, 70, top, 130);
  const x = 70 + logoW + 40;
  const max = W - x - 60;
  ctx.fillStyle = RED_BRIGHT;
  setFont(ctx, font, 800, 32);
  ctx.fillText("MINHA ESCALAÇÃO", x, top + 36);
  ctx.fillStyle = INK;
  ctx.fillText(fitFont(ctx, font, 900, data.matchLine.toUpperCase(), max, 54, 32), x, top + 96);
  ctx.fillStyle = MUTED;
  setFont(ctx, font, 600, 28);
  ctx.fillText(fitText(ctx, data.details, max), x, top + 138);
}

/* -------------------------------- Modelos -------------------------------- */

async function campo(ctx: Ctx, font: string, data: CardData) {
  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = RED;
  ctx.fillRect(0, 0, W, 14);

  await drawHeader(ctx, font, data, 90);

  const pitchH = 1060;
  const pitchW = pitchH * (68 / 90);
  drawPitch(ctx, font, { x: (W - pitchW) / 2, y: 290, w: pitchW, h: pitchH }, data.players, { scale: 0.92 });

  // Formação sobre o canto do gramado.
  ctx.fillStyle = "rgba(0,0,0,0.65)";
  roundRect(ctx, (W - pitchW) / 2 + 18, 308, 170, 58, 8);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  setFont(ctx, font, 900, 34);
  ctx.fillText(data.formation, (W - pitchW) / 2 + 103, 349);
  ctx.textAlign = "left";

  drawStatsGrid(ctx, font, data.stats.slice(0, 4), 110, 1440, W - 160, 2);
  drawFooter(ctx, font, H - 70);
}

async function ficha(ctx: Ctx, font: string, data: CardData) {
  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(0, 0, W, H);
  // Faixa vermelha diagonal ao fundo, como nas peças do clube.
  ctx.save();
  ctx.translate(W, 0);
  ctx.rotate(Math.PI / 7);
  ctx.fillStyle = "rgba(192,35,27,0.22)";
  ctx.fillRect(-200, 300, 520, 2400);
  ctx.restore();

  await drawLogo(ctx, 70, 90, 120);
  ctx.fillStyle = MUTED;
  setFont(ctx, font, 700, 30);
  ctx.textAlign = "right";
  ctx.fillText("MINHA ESCALAÇÃO", W - 70, 140);
  ctx.fillStyle = INK;
  setFont(ctx, font, 800, 30);
  ctx.fillText(fitText(ctx, data.matchLine, 620), W - 70, 186);
  ctx.textAlign = "left";

  // Formação gigante.
  ctx.fillStyle = INK;
  const formation = fitFont(ctx, font, 900, data.formation, W - 140, 280, 160);
  ctx.fillText(formation, 62, 560);
  ctx.fillStyle = RED_BRIGHT;
  setFont(ctx, font, 900, 54);
  ctx.fillText(`PERFIL ${data.profile.toUpperCase()}`, 70, 640);

  // Número de destaque.
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fillRect(70, 700, W - 140, 2);
  ctx.fillStyle = INK;
  ctx.fillText(fitFont(ctx, font, 900, data.hero.value, W - 140, 190, 90), 62, 900);
  ctx.fillStyle = MUTED;
  setFont(ctx, font, 700, 38);
  ctx.fillText(fitText(ctx, data.hero.label, W - 140), 70, 960);
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fillRect(70, 1010, W - 140, 2);

  // Time em texto, setor por setor.
  let y = 1090;
  for (const line of data.lines) {
    ctx.fillStyle = RED_BRIGHT;
    setFont(ctx, font, 900, 30);
    ctx.fillText(line.label, 70, y);
    ctx.fillStyle = INK;
    setFont(ctx, font, 800, 38);
    const text = line.names.join(" · ");
    ctx.fillText(fitFont(ctx, font, 800, text, W - 250, 38, 26), 190, y);
    y += 74;
  }

  const extra = data.stats.filter((stat) => stat.label === "Escolha ousada" || stat.label === "Capitão");
  drawStatsGrid(ctx, font, extra.slice(0, 2), 70, 1480, W - 140, 2);
  drawFooter(ctx, font, H - 80);
}

async function foto(ctx: Ctx, font: string, data: CardData) {
  ctx.fillStyle = "#151515";
  ctx.fillRect(0, 0, W, H);

  if (data.photo) {
    // Recorte que cobre a tela inteira, como o "cover" do CSS.
    const ratio = Math.max(W / data.photo.width, H / data.photo.height);
    const pw = data.photo.width * ratio;
    const ph = data.photo.height * ratio;
    ctx.drawImage(data.photo, (W - pw) / 2, (H - ph) / 2, pw, ph);
  } else {
    ctx.fillStyle = MUTED;
    ctx.textAlign = "center";
    setFont(ctx, font, 800, 40);
    ctx.fillText("Escolha uma foto sua", W / 2, H / 2 - 260);
    ctx.textAlign = "left";
  }

  const fade = ctx.createLinearGradient(0, H * 0.32, 0, H);
  fade.addColorStop(0, "rgba(0,0,0,0)");
  fade.addColorStop(0.35, "rgba(0,0,0,0.72)");
  fade.addColorStop(1, "rgba(0,0,0,0.94)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, W, H);
  const topFade = ctx.createLinearGradient(0, 0, 0, 320);
  topFade.addColorStop(0, "rgba(0,0,0,0.55)");
  topFade.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = topFade;
  ctx.fillRect(0, 0, W, 320);

  await drawLogo(ctx, 70, 80, 110);

  shadow(ctx, true);
  ctx.fillStyle = RED_BRIGHT;
  setFont(ctx, font, 800, 32);
  ctx.fillText("MINHA ESCALAÇÃO", 70, 1010);
  ctx.fillStyle = INK;
  ctx.fillText(fitFont(ctx, font, 900, data.matchLine.toUpperCase(), W - 140, 64, 36), 70, 1084);
  ctx.fillStyle = MUTED;
  setFont(ctx, font, 600, 30);
  ctx.fillText(fitText(ctx, data.details, W - 140), 70, 1130);
  shadow(ctx, false);

  // Três números lado a lado, como no resumo de um treino.
  drawStatsGrid(ctx, font, data.stats.slice(0, 3), 70, 1230, W - 100, 3);

  let y = 1480;
  for (const line of data.lines) {
    ctx.fillStyle = RED_BRIGHT;
    setFont(ctx, font, 900, 26);
    ctx.fillText(line.label, 70, y);
    ctx.fillStyle = INK;
    ctx.fillText(fitFont(ctx, font, 700, line.names.join(" · "), W - 230, 32, 22), 170, y);
    y += 58;
  }
  drawFooter(ctx, font, H - 80);
}

async function adesivo(ctx: Ctx, font: string, data: CardData) {
  // Fundo transparente: o torcedor cola por cima da própria foto no story.
  ctx.clearRect(0, 0, W, H);
  await drawLogo(ctx, (W - 220) / 2, 120, 160);

  shadow(ctx, true);
  ctx.textAlign = "center";
  ctx.fillStyle = INK;
  ctx.fillText(fitFont(ctx, font, 900, data.matchLine.toUpperCase(), W - 140, 56, 32), W / 2, 380);
  ctx.textAlign = "left";
  shadow(ctx, false);

  const pitchH = 1000;
  const pitchW = pitchH * (68 / 90);
  drawPitch(ctx, font, { x: (W - pitchW) / 2, y: 430, w: pitchW, h: pitchH }, data.players, {
    transparent: true,
    scale: 0.92,
  });

  shadow(ctx, true);
  drawStatsGrid(ctx, font, data.stats.slice(0, 3), 90, 1530, W - 120, 3);
  ctx.textAlign = "center";
  ctx.fillStyle = INK;
  setFont(ctx, font, 800, 30);
  ctx.fillText(withHost("{site}/escalacao"), W / 2, H - 100);
  ctx.textAlign = "left";
  shadow(ctx, false);
}

const DRAW: Record<CardTemplate, (ctx: Ctx, font: string, data: CardData) => Promise<void>> = {
  campo,
  ficha,
  foto,
  adesivo,
};

export async function renderShareCard(template: CardTemplate, data: CardData): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  await document.fonts?.ready;
  const font = displayFont();
  ctx.textBaseline = "alphabetic";
  await DRAW[template](ctx, font, data);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Falha ao gerar a imagem."))), "image/png"),
  );
}
