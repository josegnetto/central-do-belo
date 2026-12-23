/** Classificação e a simulação de "E se hoje o Belo…". */

export interface TableRow {
  code: string;
  name: string;
  played: number;
  won: number;
  /** Saldo de gols. */
  balance: number;
  points: number;
}

export type WhatIf = "vencer" | "empatar" | "perder";

/** Pontos, vitórias e saldo. Empatados em tudo ficam na ordem em que vieram. */
export function sortTable(rows: readonly TableRow[]): TableRow[] {
  return rows
    .map((row, index) => ({ row, index }))
    .sort(
      (a, b) =>
        b.row.points - a.row.points ||
        b.row.won - a.row.won ||
        b.row.balance - a.row.balance ||
        a.index - b.index,
    )
    .map(({ row }) => row);
}

/** Soma um jogo à tabela. `balance` é a diferença de gols a favor de `a`. */
export function applyMatch(
  rows: readonly TableRow[],
  a: string,
  b: string,
  balance: number,
): TableRow[] {
  const add = (row: TableRow, diff: number): TableRow => ({
    ...row,
    played: row.played + 1,
    won: row.won + (diff > 0 ? 1 : 0),
    balance: row.balance + diff,
    points: row.points + (diff > 0 ? 3 : diff === 0 ? 1 : 0),
  });
  return sortTable(
    rows.map((row) => (row.code === a ? add(row, balance) : row.code === b ? add(row, -balance) : row)),
  );
}

/** Tabela com um resultado imaginado. Vitória e derrota contam um gol de saldo. */
export function simulate(rows: readonly TableRow[], belo: string, rival: string, what: WhatIf) {
  return applyMatch(rows, belo, rival, what === "vencer" ? 1 : what === "perder" ? -1 : 0);
}

export function placeOf(rows: readonly TableRow[], code: string): number {
  return rows.findIndex((row) => row.code === code) + 1;
}
