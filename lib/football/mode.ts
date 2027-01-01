import "server-only";

/**
 * De onde vêm os dados da área "Belo em campo".
 *
 * Basta a chave da API-Football existir no servidor (segredo `API_FOOTBALL_KEY`
 * do Worker) para jogos, tabela, elenco, escalação do técnico e jogo ao vivo
 * passarem a vir dela. Sem a chave, o site publicado fica com as telas vazias; no
 * computador de quem desenvolve, usa os dados de exemplo e avisa isso em cada tela.
 *
 * A decisão é do servidor, a cada visita. O navegador nunca vê a chave: o placar
 * ao vivo só recebe de onde vem ("api" ou "simulacao").
 */

/**
 * Deixa o site publicado usar dados de exemplo quando não há chave.
 *
 * Desligado desde que a API entrou: se um dia a chave sumir, melhor uma tela vazia
 * do que um jogo inventado.
 */
export const SAMPLE_DATA_ALLOWED: boolean = false;

/**
 * A chave, lida a cada uso: no Worker os segredos só existem durante uma visita.
 * O trim() perdoa o espaço ou a quebra de linha que vem junto ao copiar e colar.
 */
export function apiKey(): string | null {
  return process.env.API_FOOTBALL_KEY?.trim() || null;
}

export function isSampleData(): boolean {
  if (apiKey()) return false;
  return SAMPLE_DATA_ALLOWED || process.env.NODE_ENV === "development";
}
