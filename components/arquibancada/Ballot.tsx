"use client";

import { useState } from "react";
import { Stand } from "@/components/arquibancada/Stand";
import { ShareResult } from "@/components/minigames/ShareResult";
import type { Poll } from "@/lib/arquibancada/shared";
import { burst, centerOf, flyText } from "@/lib/minigames/juice";
import { addPoints } from "@/lib/minigames/points";
import { sound } from "@/lib/minigames/sound";
import { load, save, useSaved } from "@/lib/minigames/store";

/** A pergunta aberta: primeiro as respostas; depois do voto, a arquibancada se levanta com o resultado. */
export function Ballot({ poll }: { poll: Poll }) {
  const mine = useSaved("arquibancada")?.[poll.id];
  const [counts, setCounts] = useState(poll.counts);
  const [voting, setVoting] = useState(false);
  const [peek, setPeek] = useState(false);
  const [sending, setSending] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const results = !voting && (mine !== undefined || peek);

  async function vote(choice: number, button: HTMLElement) {
    if (sending !== null) return;
    setSending(choice);
    setError(null);
    const at = centerOf(button);
    const reply = await fetch("/api/arquibancada", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ pollId: poll.id, choice }),
    })
      .then((r) => r.json() as Promise<{ ok: boolean; error?: string; counts?: number[] | null }>)
      .catch(() => ({ ok: false, error: "Sem internet. Tente de novo.", counts: null }));
    setSending(null);
    if (!reply.ok) {
      sound.wrong();
      return setError(reply.error ?? "Seu voto não entrou. Tente de novo.");
    }
    if (reply.counts) setCounts(reply.counts);
    if (mine === undefined) {
      addPoints(30);
      flyText(at, "+30");
    }
    save("arquibancada", { ...load("arquibancada"), [poll.id]: choice });
    setVoting(false);
    sound.goal();
    burst(at, 70);
    navigator.vibrate?.([20, 40, 60]);
  }

  return (
    <div>
      <h2 className="max-w-4xl font-display text-[clamp(1.9rem,8vw,2.5rem)] font-black leading-[1.05] text-ink md:text-6xl">{poll.question}</h2>
      {results ? (
        <div key="resultado" className="swap-in">
          <Stand poll={{ ...poll, counts }} mine={mine} className="mt-7 md:mt-10" />
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {mine !== undefined ? (
              <ShareResult path="/arquibancada" text={`${poll.question} Eu votei em “${poll.options[mine]}”. E você?`} />
            ) : null}
            <button type="button" onClick={() => (setVoting(true), setPeek(false))} className={mine === undefined ? "btn btn-solid" : "btn btn-line max-sm:w-full"}>
              {mine === undefined ? "Votar" : "Mudar meu voto"}
            </button>
          </div>
        </div>
      ) : (
        <div key="voto" className="swap-in">
          <div className="mt-7 grid gap-2.5 sm:grid-cols-2 md:mt-10 md:gap-4">
            {poll.options.map((option, i) => (
              <button
                key={option}
                type="button"
                disabled={sending !== null}
                onClick={(event) => vote(i, event.currentTarget)}
                className="group flex min-h-20 cursor-pointer items-center bg-[#f4f2ef] px-5 py-4 text-left font-display text-lg font-black leading-tight text-black transition-[background-color,color,transform] duration-300 hover:bg-accent-deep hover:text-white active:scale-[0.97] disabled:opacity-50 md:min-h-32 md:px-8 md:text-2xl"
              >
                {sending === i ? "Levando seu voto…" : option}
              </button>
            ))}
          </div>
          <p role="alert" className="mt-4 min-h-6 text-ink-soft">{error}</p>
          <button type="button" onClick={() => (setPeek(true), setVoting(false))} className="min-h-11 cursor-pointer font-semibold text-ink-soft underline underline-offset-4 hover:text-ink">
            Só ver como está
          </button>
        </div>
      )}
    </div>
  );
}
