import { MOMENTS, type Moment } from "@/lib/historia/data";
import type { Pose } from "./engine";

/** Uma parada da viagem: a abertura, e depois cada momento da história. */
export interface Stop {
  moment: Moment | null;
  red: boolean;
  /** Onde fica o texto. O desenho vai para o outro lado. */
  text: "left" | "right" | "top";
  /** O que dá para fazer com o mouse, na bolinha que o acompanha. */
  verb: string;
  /** O mesmo, num botão, para quem não usa o mouse. */
  action?: string[];
  pose: Pose;
}

const cloth = { tilt: 0.06, sway: 0.5, dot: 0.0125, scale: 0.84 };
const turnable = { tilt: 0.08, sway: 0.45, dot: 0.0098, scale: 0.84 };

const HOW: Record<number, Omit<Stop, "moment">> = {
  1931: { red: true, text: "left", verb: "girar", pose: { ...cloth, side: 1 } },
  1932: { red: false, text: "right", verb: "girar", pose: { ...turnable, side: -1, tilt: 0.14, spin: 0.07, scale: 0.72, dot: 0.011 } },
  1936: { red: false, text: "left", verb: "girar", pose: { ...turnable, side: 1, tilt: 0.16, scale: 0.8 } },
  1937: { red: false, text: "right", verb: "girar", pose: { ...cloth, side: -1 } },
  1944: { red: true, text: "left", verb: "girar", pose: { ...cloth, side: 1 } },
  1951: { red: false, text: "right", verb: "girar", pose: { ...turnable, side: -1, sway: 0.3, scale: 0.8, y: 0.06 } },
  1955: { red: true, text: "left", verb: "gritar", action: ["Grite com Tonico", "De novo, mais alto", "De novo, mais alto", "Grite outra vez"], pose: { ...turnable, side: 1, sway: 0.28, scale: 0.8 } },
  1970: { red: false, text: "right", verb: "girar", pose: { ...turnable, side: -1, tilt: 0.3, sway: 0.5, scale: 0.74, dot: 0.0085 } },
  1973: { red: false, text: "left", verb: "pintar", action: ["Pintar a estrela de uma vez", "Essa é a estrela do Belo"], pose: { ...turnable, side: 1, still: true, sway: 0.06, tilt: 0, scale: 0.76, y: 0.06 } },
  1975: { red: false, text: "left", verb: "girar", pose: { side: 1, y: 0.1, tilt: 0.55, spin: 0.03, scale: 0.64, dot: 0.0088 } },
  1980: { red: false, text: "right", verb: "trocar", action: ["Ver o jogo contra o Inter", "Ver o jogo contra o Flamengo"], pose: { ...turnable, side: -1, sway: 0.3, scale: 0.78, y: 0.06 } },
  1998: { red: false, text: "top", verb: "ola", pose: { side: 0, y: -0.36, scale: 1, dot: 0.02, jump: 1 } },
  2003: { red: false, text: "right", verb: "girar", pose: { ...turnable, side: -1, tilt: 0.22, sway: 0.5, scale: 0.84 } },
  2013: { red: true, text: "left", verb: "girar", pose: { ...turnable, side: 1, sway: 0.32, scale: 0.78, y: 0.05 } },
  2019: { red: false, text: "right", verb: "girar", pose: { ...turnable, side: -1, tilt: 0.1, sway: 0.5, scale: 0.76 } },
  2026: { red: true, text: "left", verb: "girar", pose: { ...turnable, side: 1, tilt: 0.14, spin: 0.06, scale: 0.72, dot: 0.011 } },
};

export const STOPS: Stop[] = [
  { moment: null, red: false, text: "left", verb: "girar", pose: { side: 1, scale: 0.8, dot: 0.0098, tilt: 0.04, sway: 0.5 } },
  ...MOMENTS.map((moment) => ({ moment, ...HOW[moment.year] })),
];
