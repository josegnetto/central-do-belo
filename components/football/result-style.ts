import type { FormResult } from "@/lib/football/types";

export const RESULT_LABEL: Record<FormResult, string> = { V: "Vitória", E: "Empate", D: "Derrota" };

export const RESULT_TONE: Record<FormResult, string> = {
  V: "bg-emerald-700 text-white",
  E: "bg-zinc-600 text-white",
  D: "bg-accent-deep text-white",
};
