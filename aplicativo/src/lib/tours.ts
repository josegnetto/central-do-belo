import type { TourStep } from "@/components/guide/tour";

/** O que o guia mostra na primeira visita a cada página. Poucos passos, uma ideia por vez. */
export const TOURS = {
  inicio: [
    { target: "jogo", icon: "cal", title: "Este é o próximo jogo", text: "Dê seu palpite até a bola rolar. Depois disso ele fica lacrado.", radius: 40 },
    { target: "hoje", icon: "check", title: "Aqui está o que fazer hoje", text: "Cada tarefa mostra quantos pontos pode render. Comece pela primeira." },
    { target: "fogo", icon: "fire", title: "Sua sequência", text: "Conta os jogos seguidos em que você palpitou. Com 5, você ganha 5 pontos extras.", radius: 26 },
    { target: "abas", icon: "home", title: "O resto fica aqui embaixo", text: "Em qualquer página, toque no ponto de interrogação se tiver dúvida.", radius: 40 },
  ],
  jogos: [
    { target: "mes", icon: "cal", title: "Toque num dia com bolinha", text: "É dia de jogo do Belo. O número em cima é quanto você pontuou nele." },
    { target: "abas-jogos", icon: "cup", title: "Tem mais aqui", text: "Em Tabelas fica a classificação. Em Resultados, os jogos que já passaram." },
  ],
  mercado: [
    { target: "voto", icon: "swap", title: "O que você acha que vai dar?", text: "Escolha uma resposta. Quando o clube confirmar, quem acertou ganha 5 pontos.", radius: 38 },
    { target: "olheiro", icon: "hand", title: "Acertou os três?", text: "Aí o Selo Olheiro vai para o seu perfil." },
  ],
  torcida: [
    { target: "lugar", icon: "cup", title: "Seu lugar na torcida", text: "Soma os pontos de todos os jogos. Quem tem mais fica em cima." },
    { target: "simular", icon: "plus", title: "Faça as contas aqui", text: "Ligue o que você acha que acerta hoje e veja até onde dá para subir." },
    { target: "abas-torcida", icon: "people", title: "São três disputas", text: "Geral soma tudo. Rodada vale um jogo só. Amigos é a sua turma." },
  ],
  perfil: [
    { target: "conquistas", icon: "cup", title: "Seus selos", text: "Toque em qualquer um para saber como se ganha." },
    { target: "aprender", icon: "question", title: "Esqueceu alguma coisa?", text: "As regras dos pontos e o aquecimento ficam guardados aqui." },
  ],
} satisfies Record<string, readonly TourStep[]>;

export type TourId = keyof typeof TOURS;
export const TOUR_IDS = Object.keys(TOURS) as TourId[];
