import { Bebas_Neue } from "next/font/google";

/**
 * Fonte condensada da página do jogo (placar, times, minuto), no espírito das
 * artes do CDB. Carregada só onde é usada: as outras páginas não baixam nada a
 * mais.
 */
export const condensed = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bebas",
});
