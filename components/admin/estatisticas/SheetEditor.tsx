"use client";

import { useState, useTransition } from "react";
import { ClipboardPaste, Plus, Trash2 } from "lucide-react";
import { saveTotal } from "@/app/admin/estatisticas/actions";
import { Saved } from "@/components/admin/estatisticas/Saved";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SHEET_COMPETITIONS, STATS, parsePasted, type SheetRow, type Stat, type StatLine } from "@/lib/estatisticas/shared";

const COLUMNS: Record<Stat, { short: string; full: string }> = {
  games: { short: "Jogos", full: "jogos" },
  minutes: { short: "Min.", full: "minutos" },
  goals: { short: "Gols", full: "gols" },
  assists: { short: "Assist.", full: "assistências" },
  yellow: { short: "Amar.", full: "cartões amarelos" },
  red: { short: "Verm.", full: "cartões vermelhos" },
};
const EMPTY: StatLine = { name: "", games: 0, minutes: 0, goals: 0, assists: 0, yellow: 0, red: 0 };
const GRID = "grid grid-cols-6 gap-1.5 sm:grid-cols-[minmax(0,1fr)_repeat(6,4.25rem)_2.75rem] sm:gap-2";

const pick = (line: StatLine) => Object.fromEntries(STATS.map((stat) => [stat, line[stat]])) as Record<Stat, number>;

type Row = StatLine & { row: number };
let nextRow = 0;
const toRows = (lines: StatLine[]): Row[] => lines.map((line) => ({ ...line, row: nextRow++ }));

const EXAMPLE = [
  ["Atleta", "Jogos", "Min.", "Gols", "Assist.", "C.A", "C.V"],
  ["Rodolfo", "17", "1430", "6", "5", "4", "-"],
  ["Nenê", "14", "1203", "7", "5", "4", "-"],
];

/** A planilha com o total de uma competição: cola, confere e salva. */
export function SheetEditor({
  sheet,
  existing,
  today,
  editable,
}: {
  sheet: SheetRow | null;
  existing: { season: number; competition: string }[];
  today: string;
  editable: boolean;
}) {
  const [rows, setRows] = useState<Row[]>(() => toRows(sheet?.lines ?? []));
  const [pasting, setPasting] = useState(!sheet);
  const [notice, setNotice] = useState<string | null>(null);
  const [competition, setCompetition] = useState(sheet?.competition ?? "paraibano");
  const [season, setSeason] = useState(sheet?.season ?? Number(today.slice(0, 4)));
  const [until, setUntil] = useState(sheet?.happened_on ?? today);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  const replaces = !sheet && existing.some((s) => s.season === season && s.competition === competition);

  function read(text: string) {
    const lines = parsePasted(text);
    if (lines.length === 0) {
      setNotice(
        text.trim() ? "Não achei jogadores nesse texto. Copie a tabela inteira, com os nomes e os números." : null,
      );
      return;
    }
    setNotice(null);
    setRows(toRows(lines));
    setPasting(false);
  }

  const change = (row: number, values: Partial<StatLine>) =>
    setRows((old) => old.map((line) => (line.row === row ? { ...line, ...values } : line)));

  function save() {
    setNotice(null);
    const lines = rows.filter((line) => line.name.trim()).map((line) => ({ name: line.name, ...pick(line) }));
    start(async () => {
      const result = await saveTotal({ season, competition, until }, lines).catch(() => ({
        ok: false as const,
        error: "Não deu para salvar. Confira a internet e tente de novo.",
      }));
      if (result.ok) setSaved(true);
      else setNotice(result.error);
    });
  }

  if (saved) return <Saved text="O ranking do site muda em alguns minutos. Os jogos que você lançar depois somam por cima." />;

  const sum = (stat: Stat) => rows.reduce((total, line) => total + line[stat], 0);

  return (
    <div className="mt-6 pb-16">
      {pasting ? (
        <section className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <h2 className="text-lg font-bold text-ink">1. Copie a tabela</h2>
            <p className="mt-1 text-ink-soft">
              No Excel ou no Google Planilhas, selecione tudo, com a linha dos títulos, e copie (Ctrl + C).
            </p>
            <div aria-hidden className="mt-4 overflow-hidden border-2 border-dashed border-accent p-1">
              <table className="w-full table-fixed text-center text-xs text-ink-soft sm:text-sm">
                <tbody>
                  {EXAMPLE.map((cells, i) => (
                    <tr key={i} className={i === 0 ? "font-bold text-ink" : undefined}>
                      {cells.map((cell, j) => (
                        <td key={j} className="border border-line py-2">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-muted">
              As colunas podem estar em outra ordem. Traço ou casa vazia vale zero.
            </p>
          </div>
          <div>
            <label htmlFor="planilha" className="text-lg font-bold text-ink">
              2. Cole aqui
            </label>
            <p className="mt-1 text-ink-soft">Cole no quadro (Ctrl + V; no celular, segure o dedo e toque em Colar). A tabela se monta sozinha.</p>
            <textarea
              id="planilha"
              rows={6}
              placeholder="Cole a tabela aqui"
              onChange={(event) => read(event.target.value)}
              className="mt-4 w-full resize-none border border-line bg-paper-muted p-4 text-base text-ink placeholder:text-muted focus:border-accent focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (rows.length === 0) setRows(toRows([EMPTY]));
                setNotice(null);
                setPasting(false);
              }}
              className="mt-2 min-h-11 cursor-pointer text-sm font-semibold text-ink-soft underline hover:text-accent"
            >
              {rows.length > 0 ? "Voltar para a tabela que já está aí" : "Não tenho planilha, quero digitar"}
            </button>
          </div>
        </section>
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <p className="text-ink-soft">
              <strong className="text-lg text-ink">
                {rows.length} {rows.length === 1 ? "jogador" : "jogadores"}, {sum("goals")} gols, {sum("assists")} assistências
              </strong>
              <span className="block text-sm">Confira e, se precisar, toque no número para corrigir.</span>
            </p>
            <Button type="button" variant="secondary" onClick={() => setPasting(true)} className="py-3 max-sm:w-full">
              <ClipboardPaste aria-hidden className="h-4 w-4" />
              {sheet ? "Colar uma planilha nova por cima" : "Colar de novo"}
            </Button>
          </div>

          <div aria-hidden className={`${GRID} sticky top-0 z-10 mt-6 border-b border-line bg-paper py-2 text-center text-xs font-semibold text-muted`}>
            <span className="hidden text-left sm:block">Jogador</span>
            {STATS.map((stat) => (
              <span key={stat}>{COLUMNS[stat].short}</span>
            ))}
          </div>
          <ul className="divide-y divide-line border-b border-line">
            {rows.map((line) => (
              <li key={line.row} className={`${GRID} items-center py-3 sm:py-2`}>
                <div className="col-span-6 flex items-center gap-2 sm:contents">
                  <Input
                    aria-label="Nome do jogador"
                    value={line.name}
                    maxLength={40}
                    placeholder="Nome do jogador"
                    onChange={(event) => change(line.row, { name: event.target.value })}
                    className="font-semibold"
                  />
                  <button
                    type="button"
                    aria-label={`Tirar ${line.name || "esta linha"}`}
                    onClick={() => setRows((old) => old.filter((other) => other.row !== line.row))}
                    className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-muted hover:text-accent sm:order-last"
                  >
                    <Trash2 aria-hidden className="h-4 w-4" />
                  </button>
                </div>
                {STATS.map((stat) => (
                  <Input
                    key={stat}
                    aria-label={`${COLUMNS[stat].full} de ${line.name || "jogador sem nome"}`}
                    inputMode="numeric"
                    value={line[stat] || ""}
                    placeholder="–"
                    onChange={(event) =>
                      change(line.row, { [stat]: Number(event.target.value.replace(/\D/g, "").slice(0, 4)) })
                    }
                    className="h-11 px-0.5! text-center tabular-nums sm:h-auto"
                  />
                ))}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setRows((old) => [...old, ...toRows([EMPTY])])}
            className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-ink hover:text-accent"
          >
            <Plus aria-hidden className="h-4 w-4" />
            Mais um jogador
          </button>

          <section className="mt-10 border border-line p-5 sm:p-7">
            <h2 className="text-lg font-bold text-ink">De onde são esses números?</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <label className="block text-sm font-semibold text-ink">
                Competição
                <select
                  value={competition}
                  disabled={Boolean(sheet)}
                  onChange={(event) => setCompetition(event.target.value)}
                  className="mt-1.5 h-11 w-full border border-line bg-paper px-3 text-base text-ink disabled:opacity-60"
                >
                  {SHEET_COMPETITIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-semibold text-ink">
                Ano
                <Input
                  inputMode="numeric"
                  value={season || ""}
                  disabled={Boolean(sheet)}
                  onChange={(event) => setSeason(Number(event.target.value.replace(/\D/g, "").slice(0, 4)))}
                  className="mt-1.5 h-11 md:text-base disabled:opacity-60"
                />
              </label>
              <label className="block text-sm font-semibold text-ink">
                Conta os jogos até
                <Input
                  type="date"
                  value={until}
                  max={today}
                  onChange={(event) => setUntil(event.target.value)}
                  className="mt-1.5 h-11 [color-scheme:dark] md:text-base"
                />
              </label>
            </div>
            <p className="mt-3 text-sm text-muted">
              Os jogos até essa data já estão na planilha, então não somam de novo. Os de depois somam por cima.
            </p>
            {replaces ? (
              <p role="note" className="mt-3 text-sm font-semibold text-ink">
                Já existe uma planilha dessa competição nesse ano. Ao salvar, esta fica no lugar dela.
              </p>
            ) : null}
            <Button
              type="button"
              onClick={save}
              disabled={!editable || pending || rows.length === 0}
              className="mt-6 w-full px-8 py-3.5 text-base sm:w-auto"
            >
              {pending ? "Salvando…" : "Salvar no site"}
            </Button>
          </section>
        </>
      )}
      {notice ? (
        <p role="alert" className="mt-4 border border-accent/40 bg-accent-soft px-4 py-3 text-sm font-medium text-ink">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
