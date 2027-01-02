/** Os minigames do site: endereço, nome e como se joga. */
export const MINIGAMES = [
  {
    slug: "quem-e-o-jogador",
    title: "Quem é o jogador?",
    teaser: "Um rosto escondido por dia. Você tem 5 chances.",
    how: "Chute um nome. A cada erro a foto fica mais nítida e você ganha uma pista.",
    seo: "Descubra o jogador do Botafogo-PB escondido na foto de hoje. Um por dia, igual para todo mundo, em até 5 chances.",
  },
  {
    slug: "penalti",
    title: "Pênalti",
    teaser: "Cinco cobranças. O goleiro aprende o seu canto.",
    how: "Segure o dedo no canto do gol e solte quando o anel encostar no alvo.",
    seo: "Bata cinco pênaltis pelo Botafogo-PB: escolha o canto, acerte a força e engane o goleiro.",
  },
  {
    slug: "mais-ou-menos",
    title: "Mais ou menos",
    teaser: "Dois jogadores, um número. Errou, acabou.",
    how: "Toque em quem tem o número maior. Cada acerto soma um. Errou, acabou.",
    seo: "Quem tem mais gols, jogos ou minutos pelo Botafogo-PB? Acerte em sequência e bata o seu recorde.",
  },
  {
    slug: "escalacao-historica",
    title: "Escalação histórica",
    teaser: "Jogos que marcaram o Belo, com seis nomes faltando.",
    how: "Toque em quem começou jogando nesse dia. Com três erros, acabou.",
    seo: "Complete o time do Botafogo-PB em jogos marcantes: Maracanã em 1980, o título da Série D de 2013 e outros.",
  },
] as const;

export type Minigame = (typeof MINIGAMES)[number];
export type MinigameSlug = Minigame["slug"];

export const minigameBySlug = (slug: string): Minigame | undefined => MINIGAMES.find((g) => g.slug === slug);

/** Um jogador nos minigames: a foto e os números da última temporada com dados suficientes. */
export interface PoolPlayer {
  key: string;
  name: string;
  photo: string;
  games: number;
  minutes: number;
  goals: number;
  assists: number;
  yellow: number;
}

/** O que cada jogo guarda no aparelho (ver lib/minigames/store.ts). */
export interface Saved {
  "quem-e-o-jogador": { day: number; guesses: string[]; streak: number; wonDay: number };
  penalti: { best: number };
  "mais-ou-menos": { best: number };
  /** Jogo completado → com quantos erros, na melhor vez. */
  "escalacao-historica": Record<string, number>;
}
