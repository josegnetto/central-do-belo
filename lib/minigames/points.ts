import { load, save } from "@/lib/minigames/store";

/** O nível de torcedor: os pontos de todos os jogos somam no mesmo lugar. */
export const LEVELS = [
  { name: "Curioso", from: 0 },
  { name: "Torcedor", from: 100 },
  { name: "Arquibancada", from: 300 },
  { name: "Titular", from: 700 },
  { name: "Craque", from: 1500 },
  { name: "Capitão", from: 3000 },
  { name: "Ídolo", from: 6000 },
  { name: "Lenda do Belo", from: 12000 },
] as const;

export function levelOf(total: number) {
  const index = LEVELS.findLastIndex((level) => total >= level.from);
  const level = LEVELS[index];
  const next = LEVELS[index + 1];
  return { index, name: level.name, next, progress: next ? (total - level.from) / (next.from - level.from) : 1 };
}

export const LEVEL_UP = "cdb:subiu-de-nivel";

export function addPoints(amount: number) {
  const before = load("pontos")?.total ?? 0;
  const total = before + amount;
  save("pontos", { total });
  const level = levelOf(total);
  if (level.index > levelOf(before).index) window.dispatchEvent(new CustomEvent(LEVEL_UP, { detail: level.name }));
}
