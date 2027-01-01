import { createContext, use } from "react";

export interface StoryRoom {
  width: number;
  height: number;
  /** Onde o conteúdo pode começar, abaixo da ilha do alto. */
  top: number;
  /** Quanto a placa de vidro cobre no pé. */
  bottom: number;
  /** Momento da página que está passando. */
  beat: number;
  /** A página é a que está na tela. */
  active: boolean;
}
export const Room = createContext<StoryRoom>({ width: 390, height: 844, top: 90, bottom: 24, beat: 0, active: false });
/** O espaço e o momento da página de story em volta. */
export const useStory = () => use(Room);

/** Em que ponto da sequência a pessoa está, para o que fica na placa do pé. */
export interface Spot {
  id: string;
  at: number;
  beat: number;
  next: () => void;
  go: (to: number) => void;
}
export const SpotContext = createContext<Spot>({ id: "", at: 0, beat: 0, next: () => {}, go: () => {} });
export const useSpot = () => use(SpotContext);
