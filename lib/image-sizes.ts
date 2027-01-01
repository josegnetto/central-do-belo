// Larguras em que as capas são geradas. Ficam aqui, num lugar só, porque dois
// lados precisam concordar: o next.config, que monta o srcset com elas, e a
// rota /covers, que só aceita essas. A lista curta também protege a cota de
// transformações da Cloudflare (5.000 por mês no plano gratuito): ninguém
// consegue gerar milhares de variações pedindo larguras arbitrárias.

/** Larguras para imagens que ocupam boa parte da tela (manchete, capa da matéria). */
export const DEVICE_SIZES = [640, 828, 1080, 1280, 1920];

/** Larguras para imagens menores (cards, miniaturas). */
export const IMAGE_SIZES = [256, 384];

export const IMAGE_WIDTHS = [...IMAGE_SIZES, ...DEVICE_SIZES].sort((a, b) => a - b);
