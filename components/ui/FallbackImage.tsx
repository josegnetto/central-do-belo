"use client";

import Image from "next/image";
import { useState } from "react";

/**
 * Imagem pequena que pode faltar: o escudo de um clube, a foto de um jogador. Se
 * ela não carregar, entra o `fallback` (a sigla, a camisa).
 */
export function FallbackImage({
  src,
  px,
  className,
  fallback,
}: {
  src: string;
  px: number;
  className: string;
  fallback: React.ReactNode;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  if (failed === src) return fallback;
  return (
    <Image
      src={src}
      alt=""
      width={px}
      height={px}
      unoptimized
      // A imagem pode ter falhado antes de o React assumir a página: aí o onError não dispara.
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) setFailed(src);
      }}
      onError={() => setFailed(src)}
      className={className}
    />
  );
}
