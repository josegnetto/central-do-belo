import NextLink from "next/link";
import type { ComponentProps } from "react";

/**
 * O link das páginas públicas: a página de destino só é pedida no clique.
 *
 * O do Next baixa de antemão tudo o que aparece na tela (eram umas 50 chamadas
 * ao servidor por visita), e adiantar só quando o dedo encosta ainda custava de
 * 3 a 6 por clique, sem abrir mais rápido. Assim, cada clique é uma chamada: o
 * plano gratuito da Cloudflare dá 100 mil por dia.
 */
export default function Link(props: Omit<ComponentProps<typeof NextLink>, "prefetch">) {
  return <NextLink {...props} prefetch={false} />;
}
