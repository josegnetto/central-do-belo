import { PHOTOS, photoSrc, type PhotoId } from "@/lib/historia/photos";
import { cn } from "@/lib/cn";

/** Uma foto da história. Preenche a caixa em que está; as largas passeiam devagar, para todo mundo aparecer. */
export function HistoryPhoto({ id, color, sizes, className, pan = false, lazy, alt }: { id: PhotoId; color?: boolean; sizes: string; className?: string; pan?: boolean; lazy?: boolean; alt?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- já sai pronta em dois tamanhos
    <img
      {...photoSrc(id, color)}
      sizes={sizes}
      alt={alt ?? PHOTOS[id].note}
      draggable={false}
      style={pan ? { objectPosition: `50% ${PHOTOS[id].y ?? 50}%` } : undefined}
      decoding="async"
      loading={lazy ? "lazy" : undefined}
      className={cn("h-full object-cover", pan ? "photo-pan w-auto min-w-full max-w-none" : "w-full", !pan && PHOTOS[id].y === 0 && "object-top", className)}
    />
  );
}
