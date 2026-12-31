/** Sem acento, minúsculo, só letras e números separados por um espaço: para comparar nomes. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Palavras que a API-Football manda sem acento ("Atletico", "Joao Pessoa").
 * Vale para clubes e cidades que não estão no cadastro do site.
 */
const ACCENTED: Record<string, string> = Object.fromEntries(
  (
    "Água Águia América Anápolis André Atlético Avaí Bagé Brasília Camboriú Cametá Ceará Ceilândia Confiança Corrêa " +
    "Criciúma Cuiabá Decisão Ferroviário Goiás Goiânia Grêmio Humaitá Iguaçu Independência Iporá Itaúna Jequié João " +
    "José Macaé Maceió Marabá Maracanã Maranhão Marcílio Maringá Mossoró Náutico Operário Paraíba Paraná Parnaíba " +
    "Piauí Retrô São Sergipano Tocantinópolis Uberlândia União Vitória"
  )
    .split(" ")
    .map((word) => [normalize(word), word]),
);

export function withAccents(text: string): string {
  return text.replace(/[A-Za-zÀ-ÿ]+/g, (word) => ACCENTED[normalize(word)] ?? word);
}
