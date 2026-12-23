import { crowdLineup, type Lineup } from "@/lib/rules/lineup";
import type { Guess } from "@/lib/rules/points";
import { SAMPLE_FAN, SQUAD } from "@/lib/data";
import { storage } from "@/lib/storage";
import { suggestUsernames } from "@/lib/username";
import { createStore } from "./createStore";

/**
 * Momento do dia de jogo. No app de verdade sai do relógio e do servidor. Nesta
 * versão de teste a pessoa escolhe, para ver as telas de cada hora.
 */
export type Moment = "antes" | "aovivo" | "depois" | "semjogo";

export interface AppState {
  /** fora: ainda não entrou. novo: conta criada agora. exemplo: João Pereira, com três rodadas. */
  fan: "fora" | "novo" | "exemplo";
  account: { name: string; username: string } | null;
  warmupDone: boolean;
  moment: Moment;
  /** Palpite já lacrado. */
  guess: Guess | null;
  /** Time já enviado. */
  lineup: Lineup | null;
  /** Palpites do Mercado: verdadeiro é "vem" ou "sai". */
  votes: Record<string, boolean>;
  /** Jogos com aviso ligado. */
  reminders: string[];
  switches: Record<string, boolean>;
  nudged: string[];
  /** Notas de 0 a 10, por camisa. */
  ratings: Record<string, number>;
  /** Guias que a pessoa já viu, um por tela. */
  toursSeen: string[];
  /** A contagem de pontos do jogo já foi mostrada. */
  resultSeen: boolean;
}

export const INITIAL: AppState = {
  fan: "fora",
  account: null,
  warmupDone: false,
  moment: "antes",
  guess: null,
  lineup: null,
  votes: {},
  reminders: [],
  switches: { gols: true, escalacao: true, mercado: true, noticias: false },
  nudged: [],
  ratings: {},
  toursSeen: [],
  resultSeen: false,
};

export const app = createStore<AppState>(INITIAL);

const KEY = "cdb:v1";
let saving: ReturnType<typeof setTimeout> | undefined;

/** Lê o que ficou guardado e passa a guardar cada mudança. */
export async function hydrate(): Promise<void> {
  const saved = await storage.get<Partial<AppState>>(KEY);
  if (saved) {
    const { account } = saved;
    app.set({
      ...saved,
      moment: saved.moment === "aovivo" ? "antes" : (saved.moment ?? "antes"),
      // Conta guardada antes de existir nome de usuário: ele sai do nome.
      account: account && !account.username ? { name: account.name, username: suggestUsernames(account.name)[0] } : (account ?? null),
    });
  }
  app.subscribe(() => {
    clearTimeout(saving);
    saving = setTimeout(() => storage.set(KEY, app.get()), 200);
  });
}

/** Time que o torcedor de exemplo já tinha mandado: o mais votado, com Gabriel de capitão. */
const sampleLineup = (): Lineup => ({ ...crowdLineup(SQUAD, "4-3-3"), captain: 10 });

const FRESH_DAY = {
  moment: "antes" as Moment,
  guess: null,
  votes: {},
  reminders: [],
  nudged: [],
  ratings: {},
  resultSeen: false,
};

export const actions = {
  /** Entra com a conta de exemplo, a das telas aprovadas. */
  enterAsSample() {
    app.set({ ...FRESH_DAY, fan: "exemplo", account: SAMPLE_FAN, lineup: sampleLineup(), toursSeen: [] });
  },
  /** Entra como alguém que acabou de baixar o app. O time do aquecimento já vai junto. */
  enterAsNew(account: NonNullable<AppState["account"]>) {
    app.set((s) => ({ ...FRESH_DAY, fan: "novo", account, lineup: s.fan === "exemplo" ? null : s.lineup, toursSeen: [] }));
  },
  finishWarmup(lineup: Lineup | null) {
    app.set((s) => ({ warmupDone: true, lineup: s.fan === "fora" ? lineup : s.lineup }));
  },
  sealGuess: (guess: Guess) => app.set({ guess }),
  sendLineup: (lineup: Lineup) => app.set({ lineup }),
  vote: (id: string, yes: boolean) => app.set((s) => ({ votes: { ...s.votes, [id]: yes } })),
  unvote: (id: string) =>
    app.set((s) => ({ votes: Object.fromEntries(Object.entries(s.votes).filter(([key]) => key !== id)) })),
  toggleReminder: (id: string) =>
    app.set((s) => ({
      reminders: s.reminders.includes(id) ? s.reminders.filter((r) => r !== id) : [...s.reminders, id],
    })),
  toggleSwitch: (id: string) => app.set((s) => ({ switches: { ...s.switches, [id]: !s.switches[id] } })),
  nudge: (name: string) => app.set((s) => ({ nudged: [...s.nudged, name] })),
  rate: (shirt: number, value: number) => app.set((s) => ({ ratings: { ...s.ratings, [shirt]: value } })),
  markTour: (id: string) =>
    app.set((s) => (s.toursSeen.includes(id) ? {} : { toursSeen: [...s.toursSeen, id] })),
  setMoment: (moment: Moment) => app.set({ moment, resultSeen: false }),
  seeResult: () => app.set({ resultSeen: true }),
  /** Volta ao começo, como se o app tivesse acabado de ser baixado. */
  restart: () => app.set(INITIAL),
};
