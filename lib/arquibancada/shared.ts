import { z } from "zod";

export interface Poll {
  id: number;
  question: string;
  options: string[];
  created_at: string;
  /** Votos de cada resposta, na mesma ordem. */
  counts: number[];
}

export const MAX_OPTIONS = 6;

export const pollSchema = z.object({
  question: z.string().trim().min(5, "Escreva a pergunta.").max(120, "A pergunta ficou comprida: use até 120 letras."),
  options: z
    .array(z.string().trim().min(1).max(60, "Cada resposta pode ter até 60 letras."))
    .min(2, "Escreva pelo menos duas respostas.")
    .max(MAX_OPTIONS)
    .refine((list) => new Set(list.map((o) => o.toLowerCase())).size === list.length, "Há duas respostas iguais."),
});

export const totalOf = (counts: number[]) => counts.reduce((sum, n) => sum + n, 0);

/** As respostas da mais votada para a menos votada, com a porcentagem. */
export function ranking({ options, counts }: Pick<Poll, "options" | "counts">) {
  const total = totalOf(counts);
  return options
    .map((label, index) => ({ label, index, votes: counts[index] ?? 0, percent: total ? Math.round(((counts[index] ?? 0) / total) * 100) : 0 }))
    .sort((a, b) => b.votes - a.votes || a.index - b.index);
}
