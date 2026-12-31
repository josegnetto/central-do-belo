// Deixa um escudo no padrão do site e grava os dois tamanhos (ver docs/escudos.md).
// Uso: node scripts/escudo.mjs "Nome do clube" caminho/do/escudo.svg [% do topo a cortar, para tirar as estrelas]
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const [name, file, cut = "0"] = process.argv.slice(2);
if (!name || !file) {
  console.error('Uso: node scripts/escudo.mjs "Nome do clube" escudo.svg (ou .png, .webp) [% do topo a cortar]');
  process.exit(1);
}

/** Quanto do quadrado o escudo ocupa: é o que dá o mesmo peso visual a todos. */
const AREA = 0.64;
/** Nem largura nem altura passam disto. */
const LIMIT = 0.97;

// O mesmo nome de arquivo que clubCrest() procura.
const slug = name
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, " ")
  .trim()
  .replaceAll(" ", "-");

const meta = await sharp(file).metadata();
const density = meta.format === "svg" ? Math.min(2400, Math.max(20, (72 * 1400) / Math.max(meta.width, meta.height))) : 72;
const { data, info } = await sharp(file, { density }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
data.fill(0, 0, Math.round((Number(cut) / 100) * height) * width * 4);
const visible = (x, y) => data[(y * width + x) * 4 + 3] > 24;

let [left, right, top, bottom, area] = [width, 0, height, 0, 0];
for (let y = 0; y < height; y++) {
  let first = -1;
  let last = -1;
  for (let x = 0; x < width; x++) {
    if (!visible(x, y)) continue;
    if (first < 0) first = x;
    last = x;
  }
  if (first < 0) continue;
  area += last - first + 1;
  left = Math.min(left, first);
  right = Math.max(right, last);
  top = Math.min(top, y);
  bottom = y;
}

const w = right - left + 1;
const h = bottom - top + 1;
if (visible(0, height - 1) && visible(width - 1, height - 1)) {
  console.error("Este arquivo tem fundo. Use um com fundo transparente.");
  process.exit(1);
}

const scale = Math.min(Math.sqrt(AREA / area), LIMIT / w, LIMIT / h);
if (Math.max(w, h) < 250) console.warn(`Atenção: o escudo só tem ${w} x ${h} px e pode ficar sem nitidez. Procure um maior ou em SVG.`);

const crest = await sharp(data, { raw: { width, height, channels: 4 } })
  .extract({ left, top, width: w, height: h })
  .png()
  .toBuffer();

for (const [size, folder] of [
  [256, ""],
  [128, "128/"],
]) {
  const cw = Math.round(w * scale * size);
  const ch = Math.round(h * scale * size);
  const x = Math.floor((size - cw) / 2);
  const y = Math.floor((size - ch) / 2);
  const output = fileURLToPath(new URL(`../public/escudos/${folder}${slug}.png`, import.meta.url));
  await sharp(await sharp(crest).resize(cw, ch, { fit: "fill" }).png().toBuffer())
    .extend({ left: x, right: size - cw - x, top: y, bottom: size - ch - y, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ palette: true, quality: 95, effort: 10, dither: 0.6 })
    .toFile(output);
  console.log(output);
}
