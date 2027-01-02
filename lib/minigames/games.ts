/** Os minigames do site: endereço, nome e como se joga. */
export const MINIGAMES = [
  {
    slug: "quem-e-o-jogador",
    title: "Quem é o jogador?",
    teaser: "Um rosto escondido por dia. Dá para jogar sem conhecer o elenco.",
    how: "Descubra de quem é o rosto. Cada erro mostra mais.",
    seo: "Descubra o jogador do Botafogo-PB escondido na foto de hoje. Um por dia, igual para todo mundo, em até 3 chances.",
  },
  {
    slug: "penalti",
    title: "Pênalti",
    teaser: "Cinco cobranças. O goleiro aprende o seu canto.",
    how: "Segure no canto do gol e solte com o anel no alvo.",
    seo: "Bata cinco pênaltis pelo Botafogo-PB: escolha o canto, acerte a força e engane o goleiro.",
  },
  {
    slug: "mais-ou-menos",
    title: "Mais ou menos",
    teaser: "Dois jogadores, um número e três vidas.",
    how: "Toque em quem tem o número maior.",
    seo: "Quem tem mais gols, jogos ou minutos pelo Botafogo-PB? Acerte em sequência e bata o seu recorde.",
  },
  {
    slug: "escalacao-historica",
    title: "Escalação histórica",
    teaser: "Jogos que marcaram o Belo, com seis nomes faltando.",
    how: "Toque em quem começou jogando nesse dia.",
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
  /** Pontos somados em todos os jogos: dão o nível de torcedor. */
  pontos: { total: number };
  som: { off: boolean };
  /** Anos vistos na linha do tempo e figurinhas coladas no álbum. */
  historia: { seen?: number[]; stickers?: string[]; quiz?: number };
  /** O voto de cada semana na Arquibancada: semana e opção. */
  arquibancada: Record<string, number>;
  /** Letras já lidas no Belo de A a Z. */
  letras: { read: string[] };
}
