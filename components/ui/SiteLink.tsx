"use client";

import NextLink from "next/link";
import { useState, type ComponentProps } from "react";

/**
 * O link das páginas públicas. O do Next baixa de antemão tudo o que aparece na
 * tela: eram umas 50 chamadas ao servidor por visita, e o plano gratuito da
 * Cloudflare dá 100 mil por dia. Aqui a página de destino só é adiantada quando
 * o leitor vai até o link (mouse, dedo ou teclado), e continua abrindo na hora.
 */
export default function Link({
  onMouseEnter,
  onTouchStart,
  onFocus,
  ...props
}: Omit<ComponentProps<typeof NextLink>, "prefetch">) {
  const [aimed, setAimed] = useState(false);
  return (
    <NextLink
      {...props}
      prefetch={aimed ? null : false}
      onMouseEnter={(event) => {
        setAimed(true);
        onMouseEnter?.(event);
      }}
      onTouchStart={(event) => {
        setAimed(true);
        onTouchStart?.(event);
      }}
      onFocus={(event) => {
        setAimed(true);
        onFocus?.(event);
      }}
    />
  );
}
