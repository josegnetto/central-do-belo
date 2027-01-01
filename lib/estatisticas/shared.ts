import { z } from "zod";
import { FIXTURE_COMPETITIONS } from "@/lib/football/competitions";
import { normalize } from "@/lib/football/text";

/**
 * Estatísticas dos jogadores, lançadas no painel (/admin/estatisticas): tipos,
 * validação, leitura da planilha colada e a soma. Não fala com o banco, então
 * serve ao formulário, no navegador, e ao servidor.
 *
 * Cada linha da tabela stat_sheets é uma folha: a de um jogo, ou a planilha com o
 * total de uma competição até um certo dia. O site soma as folhas.
 */

export const STATS = ["games", "minutes", "goals", "assists", "yellow", "red"] as const;
export type Stat = (typeof STATS)[number];

/** Os números de um jogador numa folha. `id` é o do elenco do site, quando se sabe. */
export type StatLine = { id?: number; name: string } & Record<Stat, number>;

/** Uma linha da tabela stat_sheets. */
export type SheetRow = {
  /** "2026:serie-c:total" ou "2027:paraibano:1234" (o número é o do jogo). */
  id: string;
  season: number;
  competition: string;
  competition_name: string;
  /** null = planilha com o total da competição. */
  fixture_id: number | null;
  /** "Botafogo-PB 2 × 0 Treze", ou o nome da planilha. */
  title: string;
  /** O dia do jogo; na planilha, até que dia ela conta. */
  happened_on: string;
  lines: StatLine[];
  created_at: string;
  updated_at: string;
};

export const sheetId = (season: number, competition: string, fixtureId: number | null) =>
  `${season}:${competition}:${fixtureId ?? "total"}`;

/** As competições que a planilha pode ter. */
export const SHEET_COMPETITIONS = Object.values(FIXTURE_COMPETITIONS).map(({ id, shortName }) => ({ id, name: shortName }));

/* -------------------------------- Validação ------------------------------- */

const amount = (max: number, label: string) =>
  z.number({ message: `Confira os ${label}.` }).int(`Confira os ${label}.`).min(0).max(max, `Número alto demais em ${label}.`);

const lineSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z
    .string()
    .transform((value) => value.trim().replace(/\s+/g, " "))
    .pipe(z.string().min(2, "Tem um jogador sem nome.").max(40, "Tem um nome comprido demais.")),
  games: amount(99, "jogos"),
  minutes: amount(9999, "minutos"),
  goals: amount(99, "gols"),
  assists: amount(99, "assistências"),
  yellow: amount(99, "cartões amarelos"),
  red: amount(99, "cartões vermelhos"),
});

export const linesSchema = z
  .array(lineSchema)
  .min(1, "Coloque pelo menos um jogador.")
  .max(80, "São jogadores demais: o limite é 80.")
  .superRefine((lines, ctx) => {
    const seen = new Set<string>();
    for (const { name } of lines) {
      const key = normalize(name);
      if (seen.has(key)) {
        ctx.addIssue({ code: "custom", message: `${name} aparece duas vezes. Deixe uma linha só para cada jogador.` });
        return;
      }
      seen.add(key);
    }
  });

/* ----------------------------- Planilha colada ---------------------------- */

const HEADERS: [RegExp, Stat | "name"][] = [
  [/^(atletas?|jogador(es)?|nomes?)$/, "name"],
  [/^(jogos?|j|partidas?)$/, "games"],
  [/^min/, "minutes"],
  [/^(gol|gols|g)$/, "goals"],
  [/^(assist|ass$|a$)/, "assists"],
  [/^(c ?a$|amarelo|cartoes amarelos|cartao amarelo)/, "yellow"],
  [/^(c ?v$|vermelho|cartoes vermelhos|cartao vermelho)/, "red"],
];
const DEFAULT_COLUMNS: (Stat | "name")[] = ["name", ...STATS];

const columnOf = (title: string) => HEADERS.find(([pattern]) => pattern.test(normalize(title)))?.[1];

/** "1.430’" → 1430; "-" ou vazio → 0. */
const toNumber = (cell: string | undefined) => Number((cell ?? "").replace(/\D/g, "").slice(0, 5)) || 0;

/** Colunas separadas por tabulação (Excel, Planilhas Google), ponto e vírgula ou espaços. */
function splitRow(row: string): string[] {
  if (row.includes("\t")) return row.split("\t");
  if (row.includes(";")) return row.split(";");
  // Texto copiado de uma mensagem: o nome e, no fim, os números ou traços.
  const loose = row.trim().match(/^(.*?)((?:\s+(?:[\d.]+\S?|[-–—]))+)$/);
  return loose ? [loose[1], ...loose[2].trim().split(/\s+/)] : [row];
}

/** Lê o que foi copiado da planilha. Com a linha de títulos, as colunas podem vir em qualquer ordem. */
export function parsePasted(text: string): StatLine[] {
  const rows = text.split(/\r?\n/).filter((row) => row.trim()).map((row) => splitRow(row).map((cell) => cell.trim()));
  let columns = DEFAULT_COLUMNS as (Stat | "name" | undefined)[];
  const lines: StatLine[] = [];
  for (const cells of rows) {
    const titles = cells.map(columnOf);
    if (titles.includes("name") && titles.filter(Boolean).length > 1) {
      columns = titles;
      continue;
    }
    const at = (column: Stat | "name") => (columns.includes(column) ? cells[columns.indexOf(column)] : undefined);
    const name = at("name") ?? "";
    if (cells.length < 2 || !/[a-zà-ú]{2}/i.test(name) || /^total/i.test(name)) continue;
    lines.push({ name, ...(Object.fromEntries(STATS.map((s) => [s, toNumber(at(s))])) as Record<Stat, number>) });
  }
  return lines;
}

/* ----------------------------------- Soma --------------------------------- */

/**
 * As folhas que entram na soma. O jogo que já está dentro da planilha da mesma
 * competição (aconteceu até o dia dela) não conta de novo.
 */
export function countedSheets<T extends Pick<SheetRow, "season" | "competition" | "fixture_id" | "happened_on">>(sheets: T[]): T[] {
  return sheets.filter((s) => s.fixture_id === null || !isCovered(s, sheets));
}

/** Este jogo já está dentro de uma planilha? */
export function isCovered(
  game: Pick<SheetRow, "season" | "competition" | "happened_on">,
  sheets: Pick<SheetRow, "season" | "competition" | "fixture_id" | "happened_on">[],
): boolean {
  return sheets.some(
    (t) =>
      t.fixture_id === null &&
      t.season === game.season &&
      t.competition === game.competition &&
      t.happened_on >= game.happened_on,
  );
}

/** Um jogador na página do site, já somado. */
export type PlayerTotal = { key: string; name: string; photo?: string } & Record<Stat, number>;

/** Soma as linhas por jogador. `identify` diz quem é cada um no elenco do site. */
export function sumLines(
  lines: StatLine[],
  identify: (line: StatLine) => { key: string; name: string; photo?: string },
): PlayerTotal[] {
  const totals = new Map<string, PlayerTotal>();
  for (const line of lines) {
    const who = identify(line);
    const total = totals.get(who.key) ?? { ...who, games: 0, minutes: 0, goals: 0, assists: 0, yellow: 0, red: 0 };
    for (const stat of STATS) total[stat] += line[stat];
    totals.set(who.key, total);
  }
  return [...totals.values()];
}

/** Do maior para o menor; no empate, quem precisou de menos minutos (em gols e passes) vem antes. */
export function rankBy(players: PlayerTotal[], stat: Stat): PlayerTotal[] {
  const tie = (a: PlayerTotal, b: PlayerTotal) =>
    stat === "goals" || stat === "assists" ? a.minutes - b.minutes : b.minutes - a.minutes;
  return players
    .filter((p) => p[stat] > 0)
    .sort((a, b) => b[stat] - a[stat] || tie(a, b) || a.name.localeCompare(b.name, "pt-BR"));
}
