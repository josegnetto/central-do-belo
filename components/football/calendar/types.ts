import type { LiveFixtureProps } from "@/components/football/live/types";
import type { FormResult } from "@/lib/football/types";

/**
 * Dados de cada jogo já formatados no servidor: assim o navegador não depende
 * do fuso horário de quem lê, e o horário sai sempre o de Brasília.
 */
export interface FixtureView {
  fixture: LiveFixtureProps;
  /** Para o filtro: "paraibano", "copa-do-brasil"... */
  competitionId: string;
  competition: string;
  /** "4ª rodada"; vazio quando a fonte não informou. */
  round: string;
  /** "Almeidão, João Pessoa": só o que a fonte informou. */
  venue: string;
  /** "16", "sáb". */
  day: string;
  weekday: string;
  /** "outubro" e "2026", para agrupar por mês. */
  month: string;
  year: string;
  /** "sábado, 16 de janeiro". */
  date: string;
  /** "sáb, 16/01". */
  shortDate: string;
  /** "18h"; null enquanto o horário não sai, ou com o jogo adiado. */
  time: string | null;
  isToday: boolean;
  /** Placar final; null enquanto o jogo não acaba (ou a fonte não o informa). */
  score: [number, number] | null;
  result: FormResult | null;
  /** "Adiado", "Aguardando resultado", "4 × 2 nos pênaltis"... */
  note: string | null;
}

export interface CompetitionOption {
  id: string;
  label: string;
}
