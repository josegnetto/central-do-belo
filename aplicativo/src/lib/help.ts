import type { IconName } from "@/components/ui/Icon";
import type { TourId } from "./tours";

export interface HelpTopic {
  title: string;
  items: { icon: IconName; title: string; text: string }[];
}

/** O que aparece ao tocar no ponto de interrogação de cada página. */
export const HELP: Record<TourId, HelpTopic> = {
  inicio: {
    title: "Como funciona o Início",
    items: [
      { icon: "cal", title: "O jogo", text: "O cartão vermelho muda com a hora: antes do jogo, ao vivo e depois do apito." },
      { icon: "check", title: "Para fazer hoje", text: "Três tarefas que valem ponto. Os pontos só entram quando o jogo acaba." },
      { icon: "cup", title: "Quem está na sua frente", text: "É o próximo torcedor que você pode passar no ranking." },
      { icon: "fire", title: "A chama", text: "Mostra quantos jogos seguidos você palpitou. A cada 5, são 5 pontos extras." },
    ],
  },
  jogos: {
    title: "Como funcionam os Jogos",
    items: [
      { icon: "cal", title: "Calendário", text: "Dia com bolinha tem jogo do Belo. Toque nele para ver hora e estádio, e para palpitar." },
      { icon: "plus", title: "O número em cima do dia", text: "É quantos pontos você fez naquele jogo." },
      { icon: "shield", title: "Folga guardada", text: "Esqueceu de palpitar uma vez? A folga segura sua sequência. Ela volta quando você completa 5 jogos." },
      { icon: "cup", title: "Tabelas", text: "Em dia de jogo, dá para ver como fica a classificação se o Belo vencer, empatar ou perder." },
    ],
  },
  mercado: {
    title: "Como funciona o Mercado",
    items: [
      { icon: "question", title: "Vem ou não vem?", text: "São negociações abertas. Diga o que você acha que vai acontecer." },
      { icon: "check", title: "Quando vale ponto", text: "No dia em que o clube confirma. Quem acertou ganha 5 pontos. Quem errou não perde nada." },
      { icon: "swap", title: "As setas", text: "Seta para dentro é jogador chegando. Seta para fora é jogador saindo." },
      { icon: "people", title: "Elenco", text: "Todos os jogadores do Belo, separados por posição." },
    ],
  },
  torcida: {
    title: "Como funciona a Torcida",
    items: [
      { icon: "cup", title: "Geral", text: "Soma os pontos de todos os jogos. Os 100 primeiros ficam no Camarote." },
      { icon: "replay", title: "Rodada", text: "Cada jogo é uma disputa nova: todo mundo começa do zero." },
      { icon: "people", title: "Amigos", text: "Um ranking só da sua turma. Ninguém vê o palpite de ninguém antes de a bola rolar." },
      { icon: "hand", title: "Cutucar", text: "Manda um lembrete para o amigo que ainda não palpitou." },
    ],
  },
  perfil: {
    title: "Como funciona o Perfil",
    items: [
      { icon: "user", title: "Seus números", text: "Pontos somados, lugar no ranking e jogos seguidos com palpite." },
      { icon: "cup", title: "Conquistas", text: "Selos que você ganha jogando. Toque em um para saber como." },
      { icon: "bell", title: "Notificações", text: "Escolha o que chega no seu celular." },
    ],
  },
};
