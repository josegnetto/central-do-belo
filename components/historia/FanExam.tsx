"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { Confetti } from "@/components/minigames/Confetti";
import { ShareResult } from "@/components/minigames/ShareResult";
import Link from "@/components/ui/SiteLink";
import { QUIZ } from "@/lib/historia/data";
import { burst, centerOf, flyText, shake } from "@/lib/minigames/juice";
import { addPoints } from "@/lib/minigames/points";
import { dice, shuffle } from "@/lib/minigames/random";
import { sound } from "@/lib/minigames/sound";
import { load, save, useSaved, useSeed } from "@/lib/minigames/store";
import { cn } from "@/lib/cn";

const ROUND = 5;
const VERDICT = ["Hora de voltar à linha do tempo", "Hora de voltar à linha do tempo", "Está no caminho", "Torcedor de verdade", "Quase historiador", "Memória viva do Belo"];

/** Cinco perguntas sobre o que a página contou. */
export function FanExam() {
  const seed = useSeed();
  const best = useSaved("historia")?.quiz;
  const [round, setRound] = useState(0);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [marks, setMarks] = useState<boolean[]>([]);
  const questions = useMemo(() => {
    const roll = dice((seed ?? 7) + round * 101);
    return shuffle(QUIZ, roll).slice(0, ROUND).map((q) => ({ ...q, shown: shuffle(q.options, roll) }));
  }, [seed, round]);

  const hits = marks.filter(Boolean).length;
  const over = step === ROUND;

  function answer(option: string, button: HTMLElement) {
    if (picked) return;
    const right = option === questions[step].options[0];
    setPicked(option);
    setMarks([...marks, right]);
    if (right) {
      const streak = marks.length - (marks.lastIndexOf(false) + 1);
      sound.right(streak);
      burst(centerOf(button), 40);
      flyText(centerOf(button), "+20");
      addPoints(20);
      navigator.vibrate?.(20);
    } else {
      sound.wrong();
      shake(button);
      navigator.vibrate?.([40, 40, 40]);
    }
  }

  function next() {
    setPicked(null);
    setStep(step + 1);
    if (step + 1 < ROUND) return;
    const book = load("historia");
    save("historia", { ...book, quiz: Math.max(hits, book?.quiz ?? 0) });
    if (hits >= 4) sound.win();
  }

  if (over) {
    return (
      <div className="relative overflow-hidden border border-line p-6 text-center md:p-12">
        {hits >= 4 ? <Confetti /> : null}
        <p className="display-title text-7xl tabular-nums text-ink md:text-9xl">
          {hits}
          <span className="text-4xl text-muted md:text-6xl">/{ROUND}</span>
        </p>
        <p className="mt-3 font-display text-2xl font-black text-ink md:text-3xl">{VERDICT[hits]}</p>
        {best !== undefined ? <p className="mt-1 text-sm text-muted">Sua melhor nota: {best} de {ROUND}</p> : null}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            className="btn btn-solid max-sm:w-full"
            onClick={() => {
              setRound(round + 1);
              setStep(0);
              setMarks([]);
            }}
          >
            Fazer outra prova
          </button>
          <Link href="/minigames/escalacao-historica" className="btn btn-line max-sm:w-full">
            Montar times históricos
          </Link>
        </div>
        <ShareResult
          path="/historia"
          text={`Acertei ${hits} de ${ROUND} na prova sobre a história do Belo. E você?`}
          className="share-quiet mt-3 justify-center"
        />
      </div>
    );
  }

  const question = questions[step];
  return (
    <div className="border border-line p-4 md:p-8 lg:border-0 lg:p-0">
      <ol aria-label={`Pergunta ${step + 1} de ${ROUND}`} className="flex gap-1.5">
        {questions.map((q, i) => (
          <li key={q.ask} className={cn("h-2 flex-1 transition-colors", i < marks.length ? (marks[i] ? "bg-hit" : "bg-accent") : i === step ? "bg-ink" : "bg-white/15")} />
        ))}
      </ol>
      <div key={`${round}${step}`} className="swap-in">
        <h3 className="mt-5 min-h-[3.75rem] font-display text-2xl font-black leading-tight text-ink md:mt-7 md:min-h-0 md:text-4xl lg:mt-9 lg:text-5xl xl:text-6xl">{question.ask}</h3>
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2 md:mt-7 md:gap-3 lg:mt-9 lg:grid-cols-4 lg:gap-0">
          {question.shown.map((option) => {
            const right = option === question.options[0];
            const shown = picked !== null;
            return (
              <button
                key={option}
                type="button"
                disabled={shown || seed === null}
                onClick={(event) => answer(option, event.currentTarget)}
                className={cn(
                  "flex min-h-14 items-center justify-between gap-3 border px-4 py-3 text-left font-display font-bold transition-colors md:min-h-16 md:text-lg lg:min-h-48 lg:flex-col lg:items-start lg:justify-between lg:p-7 lg:text-2xl lg:font-black xl:min-h-56 xl:text-3xl",
                  !shown && "cursor-pointer border-line text-ink hover:border-ink lg:hover:bg-[#f4f2ef] lg:hover:text-black",
                  shown && right && "border-hit bg-hit text-black",
                  shown && !right && option === picked && "border-accent-deep bg-accent-deep text-white",
                  shown && !right && option !== picked && "border-line text-muted",
                )}
              >
                {option}
                {shown && right ? <Check aria-label="Certa" className="h-5 w-5 shrink-0" strokeWidth={3} /> : null}
                {shown && !right && option === picked ? <X aria-label="Errada" className="h-5 w-5 shrink-0" strokeWidth={3} /> : null}
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-4 flex min-h-[6.5rem] flex-col justify-between gap-3 sm:min-h-12 sm:flex-row sm:items-center">
        <p aria-live="polite" className="text-ink-soft lg:text-xl">{picked ? question.why : ""}</p>
        {picked ? (
          <button type="button" onClick={next} className="btn btn-solid shrink-0">
            {step + 1 === ROUND ? "Ver minha nota" : "Próxima"}
            <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
