import { createClient } from "@/lib/supabase/client";
import { PHOTO_BUCKET, PHOTO_FOLDER } from "@/lib/elenco/shared";

/**
 * A foto do jogador, no aparelho de quem usa o painel: abrir, recortar no círculo
 * e mandar para o Storage.
 */

export interface PhotoSize {
  width: number;
  height: number;
}

/** Como a foto está no círculo. As medidas são em "círculos": 1 = a largura dele. */
export interface Crop {
  /** 1 = a foto cobre o círculo justo. */
  zoom: number;
  /** Do centro do círculo até o centro da foto. */
  x: number;
  y: number;
}

/** Aproxima até caber só o rosto numa foto de corpo inteiro. */
export const MAX_ZOOM = 5;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Largura e altura da foto, em círculos. */
export function photoInCircles({ width, height }: PhotoSize, zoom: number) {
  const side = Math.min(width, height);
  return { w: (width / side) * zoom, h: (height / side) * zoom };
}

/** Não deixa sobrar espaço vazio dentro do círculo. */
export function clampCrop(photo: PhotoSize, crop: Crop): Crop {
  const zoom = clamp(crop.zoom, 1, MAX_ZOOM);
  const { w, h } = photoInCircles(photo, zoom);
  return { zoom, x: clamp(crop.x, (1 - w) / 2, (w - 1) / 2), y: clamp(crop.y, (1 - h) / 2, (h - 1) / 2) };
}

/** Foto em pé começa pelo topo, onde costuma estar o rosto; deitada, pelo meio. */
export function startCrop(photo: PhotoSize): Crop {
  return clampCrop(photo, { zoom: 1, x: 0, y: Infinity });
}

/** Aproxima ou afasta sem sair do lugar o ponto sob os dedos (contado do centro do círculo). */
export function zoomCrop(photo: PhotoSize, crop: Crop, zoom: number, at = { x: 0, y: 0 }): Crop {
  const next = clamp(zoom, 1, MAX_ZOOM);
  const k = next / crop.zoom;
  return clampCrop(photo, { zoom: next, x: at.x - (at.x - crop.x) * k, y: at.y - (at.y - crop.y) * k });
}

/** Abre o arquivo escolhido; null se este navegador não souber abrir (HEIC no Android, por exemplo). */
export async function openPhoto(file: File): Promise<HTMLImageElement | null> {
  const image = new Image();
  image.src = URL.createObjectURL(file);
  try {
    await image.decode();
    return image;
  } catch {
    URL.revokeObjectURL(image.src);
    return null;
  }
}

const SIDE = 640;

/** O quadrado em volta do círculo, em JPEG. Foto sem fundo ganha um cinza bem escuro. */
export function cropPhoto(photo: HTMLImageElement, crop: Crop): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = SIDE;
  canvas.height = SIDE;
  const context = canvas.getContext("2d");
  if (!context) return Promise.resolve(null);
  context.fillStyle = "#1c1c1c";
  context.fillRect(0, 0, SIDE, SIDE);
  context.imageSmoothingQuality = "high";
  const { w, h } = photoInCircles({ width: photo.naturalWidth, height: photo.naturalHeight }, crop.zoom);
  context.drawImage(photo, (0.5 + crop.x - w / 2) * SIDE, (0.5 + crop.y - h / 2) * SIDE, w * SIDE, h * SIDE);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
}

/** Manda a foto já recortada; devolve o endereço dela ou null se não deu. */
export async function uploadPhoto(photo: Blob): Promise<string | null> {
  const bucket = createClient().storage.from(PHOTO_BUCKET);
  // Nome novo a cada envio: a rota /covers guarda cada endereço por um ano.
  const path = `${PHOTO_FOLDER}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const { error } = await bucket.upload(path, photo, { cacheControl: "31536000", contentType: "image/jpeg" });
  return error ? null : bucket.getPublicUrl(path).data.publicUrl;
}
