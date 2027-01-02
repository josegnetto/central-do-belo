"use client";

import { useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { openPoll } from "@/app/admin/arquibancada/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { MAX_OPTIONS } from "@/lib/arquibancada/shared";

const EMPTY = ["", "", ""];

export function PollForm() {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(EMPTY);
  const [note, setNote] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      className="mt-6 max-w-2xl border border-line p-4 md:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        start(async () => {
          const result = await openPoll({ question, options }).catch(() => ({ ok: false as const, error: "Sem internet. Tente de novo." }));
          if (!result.ok) return setNote(result.error);
          setQuestion("");
          setOptions(EMPTY);
          setNote("Pergunta aberta. Ela aparece no site em até dois minutos.");
        });
      }}
    >
      <label className="block">
        <span className="text-sm font-semibold text-ink">Pergunta nova</span>
        <Input value={question} maxLength={120} onChange={(event) => setQuestion(event.target.value)} placeholder="Quem foi o craque do mês?" className="mt-1.5" />
      </label>
      <fieldset className="mt-4">
        <legend className="text-sm font-semibold text-ink">Respostas</legend>
        <div className="mt-1.5 grid gap-2">
          {options.map((option, i) => (
            <Input
              key={i}
              value={option}
              maxLength={60}
              aria-label={`Resposta ${i + 1}`}
              placeholder={`Resposta ${i + 1}`}
              onChange={(event) => setOptions(options.map((old, at) => (at === i ? event.target.value : old)))}
            />
          ))}
        </div>
      </fieldset>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Abrindo…" : "Abrir votação"}
        </Button>
        {options.length < MAX_OPTIONS ? (
          <button type="button" onClick={() => setOptions([...options, ""])} className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink">
            <Plus aria-hidden className="h-4 w-4" />
            Mais uma resposta
          </button>
        ) : null}
      </div>
      <p aria-live="polite" className="mt-3 min-h-5 text-sm text-ink-soft">{note}</p>
    </form>
  );
}
