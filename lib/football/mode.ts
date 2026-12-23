/**
 * De onde vêm os dados da área "Belo em campo".
 *
 * Enquanto `NEXT_PUBLIC_FOOTBALL_DATA` não for "api", o site usa os dados de
 * exemplo e avisa o leitor disso em cada tela. Com "api" (e a chave
 * `API_FOOTBALL_KEY` cadastrada como segredo do Worker), jogos, tabela, elenco,
 * escalação do técnico e jogo ao vivo passam a vir da API-Football.
 *
 * É variável `NEXT_PUBLIC_` porque o navegador também precisa saber (a barra ao
 * vivo consulta o placar só com a API ligada); por isso a troca vale a partir
 * do próximo deploy. A chave da API nunca vai para o navegador.
 *
 * Arquivo separado e sem dependências para poder ser lido dos dois lados.
 */
export const IS_SAMPLE_DATA = process.env.NEXT_PUBLIC_FOOTBALL_DATA !== "api";
