"use client";

import Image from "next/image";
import { useState } from "react";

/** A imagem do escudo; se ela não carregar, entra o círculo com a sigla (`fallback`). */
export function CrestImage({ src, px, fallback }: { src: string; px: number; fallback: React.ReactNode }) {
  const [failed, setFailed] = useState(false);
  if (failed) return fallback;
  return (
    <Image
      src={src}
      alt=""
      width={px}
      height={px}
      unoptimized
      // A imagem pode ter falhado antes de o React assumir a página: aí o onError não dispara.
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) setFailed(true);
      }}
      onError={() => setFailed(true)}
      className="crest-relief-sm h-full w-full object-contain"
    />
  );
}
