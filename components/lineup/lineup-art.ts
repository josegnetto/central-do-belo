/**
 * Arte da escalação para redes sociais, desenhada num <canvas> no navegador.
 *
 * Feita no aparelho de quem compartilha: não pesa no servidor e não depende
 * de serviço externo. Dois formatos: story (1080×1920) e feed (1080×1350).
 */

export interface ArtPlayer {
  /** Posição no campo, em %, igual à do componente Pitch. */
  x: number;
  y: number;
  name: string;
  number: number;
  note?: string;
}

export interface ArtOptions {
  format: "story" | "feed";
  heading: string;
  matchLine: string;
  details: string;
  formation: string;
  players: ArtPlayer[];
  footer: string;
}

const SIZE = { story: { w: 1080, h: 1920 }, feed: { w: 1080, h: 1350 } } as const;
const RED = "#c0231b";
const INK = "#f4f2ef";
const MUTED = "#9c9a95";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Família da fonte Archivo como o next/font a registrou na página. */
function displayFont(): string {
  const probe = document.querySelector("h1, h2");
  const family = probe ? getComputedStyle(probe).fontFamily : "";
  return family || "Arial, sans-serif";
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let cut = text;
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1);
  return `${cut}…`;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Troca "{site}" pelo endereço em que a página está aberta. Assim a arte
 * mostra o domínio certo na prévia e em produção, sem depender de variável.
 */
export function withHost(text: string): string {
  return text.replaceAll("{site}", window.location.host);
}

export async function renderLineupArt(options: ArtOptions): Promise<Blob> {
  const { w, h } = SIZE[options.format];
  const story = options.format === "story";
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const font = displayFont();
  await document.fonts?.ready;

  // Fundo e faixa vermelha no topo.
  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = RED;
  ctx.fillRect(0, 0, w, 14);

  // Cabeçalho: logo à esquerda, título e jogo.
  const top = story ? 110 : 70;
  const logo = await loadImage("/logo-cdb.png");
  const logoH = story ? 150 : 110;
  const logoW = logo ? (logo.width / logo.height) * logoH : 0;
  if (logo) ctx.drawImage(logo, 70, top, logoW, logoH);

  const textX = 70 + (logo ? logoW + 40 : 0);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = RED;
  ctx.font = `800 ${story ? 34 : 28}px ${font}`;
  ctx.fillText(options.heading.toUpperCase(), textX, top + (story ? 40 : 30));
  // O confronto diminui até caber na linha antes de ser cortado.
  ctx.fillStyle = INK;
  const maxLine = w - textX - 60;
  let size = story ? 58 : 46;
  ctx.font = `900 ${size}px ${font}`;
  while (size > 30 && ctx.measureText(options.matchLine.toUpperCase()).width > maxLine) {
    size -= 2;
    ctx.font = `900 ${size}px ${font}`;
  }
  ctx.fillText(fitText(ctx, options.matchLine.toUpperCase(), maxLine), textX, top + (story ? 108 : 84));
  ctx.fillStyle = MUTED;
  ctx.font = `600 ${story ? 30 : 25}px ${font}`;
  ctx.fillText(fitText(ctx, options.details, w - textX - 70), textX, top + (story ? 152 : 120));

  // Campo.
  const pitchTop = story ? 380 : 230;
  const pitchBottom = story ? 1700 : 1220;
  const pitchH = pitchBottom - pitchTop;
  const pitchW = Math.min(w - 120, pitchH * (68 / 90));
  const pitchX = (w - pitchW) / 2;

  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 ? "#11261a" : "#0f2116";
    ctx.fillRect(pitchX, pitchTop + (pitchH / 10) * i, pitchW, pitchH / 10 + 1);
  }
  const sx = pitchW / 68;
  const sy = pitchH / 90;
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 3;
  const line = (x: number, y: number, lw: number, lh: number) =>
    ctx.strokeRect(pitchX + x * sx, pitchTop + y * sy, lw * sx, lh * sy);
  line(2, 2, 64, 86);
  line(14, 72, 40, 16);
  line(24.5, 82.5, 19, 5.5);
  line(14, 2, 40, 16);
  line(24.5, 2, 19, 5.5);
  ctx.beginPath();
  ctx.moveTo(pitchX + 2 * sx, pitchTop + 45 * sy);
  ctx.lineTo(pitchX + 66 * sx, pitchTop + 45 * sy);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(pitchX + 34 * sx, pitchTop + 45 * sy, 8 * sx, 0, Math.PI * 2);
  ctx.stroke();

  // Formação no canto do campo.
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  roundRect(ctx, pitchX + 20, pitchTop + 20, story ? 190 : 160, story ? 64 : 54, 8);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = `900 ${story ? 38 : 32}px ${font}`;
  ctx.textAlign = "center";
  ctx.fillText(options.formation, pitchX + 20 + (story ? 95 : 80), pitchTop + (story ? 66 : 58));

  // Jogadores.
  const r = story ? 44 : 38;
  for (const player of options.players) {
    const cx = pitchX + (player.x / 100) * pitchW;
    const cy = pitchTop + (player.y / 100) * pitchH;

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = RED;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${story ? 36 : 31}px ${font}`;
    ctx.textBaseline = "middle";
    ctx.fillText(String(player.number), cx, cy + 2);

    ctx.font = `800 ${story ? 27 : 24}px ${font}`;
    const name = fitText(ctx, player.name, story ? 250 : 215);
    const nameW = ctx.measureText(name).width + 22;
    const nameY = cy + r + (story ? 26 : 22);
    ctx.fillStyle = "rgba(0,0,0,0.75)";
    roundRect(ctx, cx - nameW / 2, nameY - (story ? 21 : 18), nameW, story ? 42 : 36, 6);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(name, cx, nameY + 1);

    if (player.note) {
      ctx.fillStyle = INK;
      ctx.font = `700 ${story ? 25 : 22}px ${font}`;
      ctx.fillText(player.note, cx, nameY + (story ? 42 : 36));
    }
    ctx.textBaseline = "alphabetic";
  }

  // Rodapé.
  ctx.textAlign = "center";
  ctx.fillStyle = INK;
  ctx.font = `700 ${story ? 34 : 28}px ${font}`;
  ctx.fillText(withHost(options.footer), w / 2, h - (story ? 110 : 55));

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Falha ao gerar a imagem."))), "image/png"),
  );
}

/** Abre o compartilhamento do celular com a imagem; sem suporte, baixa o arquivo. */
export async function shareOrDownload(blob: Blob, filename: string, text: string): Promise<"shared" | "downloaded"> {
  const file = new File([blob], filename, { type: "image/png" });
  if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: withHost(text) });
      return "shared";
    } catch (error) {
      if ((error as Error).name === "AbortError") return "shared";
    }
  }
  downloadBlob(blob, filename);
  return "downloaded";
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
