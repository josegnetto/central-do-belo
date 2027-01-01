/** Os limites da saúde do site: até o primeiro está bom; depois do segundo, ruim. */
export const HEALTH = {
  /** Segundos até a página aparecer. */
  speed: { good: 2.5, bad: 4 },
  /** Milissegundos entre o toque e a resposta. */
  touch: { good: 200, bad: 500 },
  /** Falhas na semana. */
  errors: { good: 0.5, bad: 20 },
  /** Quanto do limite diário do plano gratuito o dia mais cheio usou, em %. */
  room: { good: 60, bad: 85 },
  /** Milissegundos de processamento por pedido. */
  effort: { good: 10, bad: 50 },
  /** Quanto a página pula enquanto carrega. */
  shift: { good: 0.1, bad: 0.25 },
};

/** Pedidos por dia do plano gratuito da Cloudflare. */
export const DAILY_REQUESTS = 100_000;

export type Level = 0 | 1 | 2;

/** 0 é bom, 1 dá para melhorar, 2 é ruim. */
export const healthLevel = (value: number, { good, bad }: { good: number; bad: number }): Level =>
  value <= good ? 0 : value <= bad ? 1 : 2;
