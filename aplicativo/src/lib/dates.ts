/**
 * Datas no horário da Paraíba (UTC-3, sem horário de verão). Feito à mão para
 * dar o mesmo resultado em qualquer celular, sem depender do idioma do aparelho.
 */
const OFFSET = 3 * 3600_000;
const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const DAYS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

export interface LocalDate {
  year: number;
  month: number;
  day: number;
  weekday: number;
  hour: number;
  minute: number;
}

export function local(iso: string): LocalDate {
  const d = new Date(Date.parse(iso) - OFFSET);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth(),
    day: d.getUTCDate(),
    weekday: d.getUTCDay(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
  };
}

const two = (n: number) => String(n).padStart(2, "0");

/** "19h30" ou "16h". */
export function hour(iso: string): string {
  const { hour: h, minute } = local(iso);
  return minute ? `${h}h${two(minute)}` : `${h}h`;
}
/** "19:30". */
export function clock(iso: string): string {
  const { hour: h, minute } = local(iso);
  return `${two(h)}:${two(minute)}`;
}
/** "25 de janeiro". */
export const dayMonth = (iso: string) => `${local(iso).day} de ${MONTHS[local(iso).month]}`;
/** "25 jan". */
export const dayShort = (iso: string) => `${local(iso).day} ${MONTHS[local(iso).month].slice(0, 3)}`;
/** "fev". */
export const monthShort = (iso: string) => MONTHS[local(iso).month].slice(0, 3);
export const monthName = (month: number) => MONTHS[month][0].toUpperCase() + MONTHS[month].slice(1);
/** "Segunda". */
export function weekday(iso: string): string {
  const name = DAYS[local(iso).weekday];
  return name[0].toUpperCase() + name.slice(1);
}

/** Dias do mês em semanas de domingo a sábado. Zero é casa vazia. */
export function monthGrid(year: number, month: number): number[][] {
  const blanks = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const total = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells = [...Array(blanks).fill(0), ...Array.from({ length: total }, (_, i) => i + 1)] as number[];
  while (cells.length % 7) cells.push(0);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

/** "2h 14min", "14min", "menos de 1min". */
export function countdown(ms: number): string {
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return "menos de 1min";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? (m ? `${h}h ${m}min` : `${h}h`) : `${m}min`;
}
