"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Flame, Heart, RotateCcw, X } from "lucide-react";
import { number } from "@/components/estatisticas/parts";
import { Confetti } from "@/components/minigames/Confetti";
import { ShareResult } from "@/components/minigames/ShareResult";
import type { PoolPlayer } from "@/lib/minigames/games";
import { bringIntoView, burst, flyText, shake } from "@/lib/minigames/juice";
import { addPoints } from "@/lib/minigames/points";
import { dice } from "@/lib/minigames/random";
import { sound } from "@/lib/minigames/sound";
import { save, useSaved, useSeed } from "@/lib/minigames/store";
import { cn } from "@/lib/cn";

const SLUG = "mais-ou-menos";
const LIVES = 3;
/** Quanto os números demoram para subir, e quanto o resultado fica na tela. */
const COUNTING = 950;
const VERDICT = 1350;

const QUESTIONS = [
  { stat: "goals", ask: "gols", one: "gol", many: "gols" },
  { stat: "games", ask: "jogos", one: "jogo", many: "jogos" },
  { stat: "minutes", ask: "minutos", one: "minuto", many: "minutos" },
  { stat: "assists", ask: "assistências", one: "assistência", many: "assistências" },
  { stat: "yellow", ask: "amarelos", one: "amarelo", many: "amarelos" },
] as const;
type Question = (typeof QUESTIONS)[number];

interface Duel {
  question: Question;
  pair: [PoolPlayer, PoolPlayer];
}

/** O próximo duelo, sempre com dois jogadores novos. Quanto mais acertos, menor a diferença entre eles. */
function nextDuel(pool: PoolPlayer[], roll: () => number, score: number, last?: Duel): Duel {
  const fresh = pool.filter((p) => !last?.pair.some((old) => old.key === p.key));
  for (let tries = 0; tries < 200; tries++) {
    const question = QUESTIONS[Math.floor(roll() * QUESTIONS.length)];
    if (tries < 50 && question === last?.question) continue;
    const top = Math.max(...pool.map((p) => p[question.stat]));
    const one = fresh[Math.floor(roll() * fresh.length)];
    const widest = top * Math.max(0.25, 1 - score * 0.06);
    const rivals = fresh.filter((p) => {
      const gap = Math.abs(p[question.stat] - one[question.stat]);
      return gap > 0 && gap <= widest;
    });
    if (rivals.length < 2) continue;
    return { question, pair: [one, rivals[Math.floor(roll() * rivals.length)]] };
  }
  // Banco pequeno demais para as regras: dois quaisquer com números diferentes.
  const ranked = [...pool].sort((a, b) => b.minutes - a.minutes);
  return { question: QUESTIONS[2], pair: [ranked[0], ranked[ranked.length - 1]] };
}

const CHEERS = ["Acertou!", "Boa!", "Isso!", "Na mosca!"];

type Phase = "ask" | "count" | "verdict" | "over";

function Side({ player, question, phase, shown, top, wins, picked, red, onPick }: {
  player: PoolPlayer;
  question: Question;
  phase: Phase;
  /** O número que já subiu até agora. */
  shown: number;
  top: number;
  wins: boolean;
  picked: boolean;
  red: boolean;
  onPick: (at: { x: number; y: number }) => void;
}) {
  const answered = phase !== "ask";
  const told = phase === "verdict" || phase === "over";
  return (
    <button
      type="button"
      disabled={answered}
      onClick={(event) => {
        // Pelo teclado, o toque não tem lugar: vale o meio do cartão.
        const box = event.currentTarget.getBoundingClientRect();
        onPick(event.detail > 0 ? { x: event.clientX, y: event.clientY } : { x: box.x + box.width / 2, y: box.y + box.height / 2 });
      }}
      className={cn(
        "group relative flex h-[max(21rem,min(50svh,27rem))] w-full min-w-0 cursor-pointer flex-col overflow-hidden text-left transition-[filter,transform] duration-300 active:scale-[0.97] disabled:cursor-default disabled:active:scale-100 md:h-[min(56svh,32rem)]",
        red ? "bg-accent text-white" : "bg-[#f4f2ef] text-black",
        told && !wins && "brightness-[0.35] grayscale",
      )}
    >
      {/* O número vira altura: a cor sobe junto com ele. */}
      <span
        aria-hidden
        className={cn("absolute inset-x-0 bottom-0", red ? "bg-accent-deep" : "bg-[#d9d5ce]")}
        style={{ height: answered ? `${Math.max(3, (shown / top) * 100)}%` : "0%" }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- já vem no tamanho certo, e o fundo branco some na cor do lado */}
      <img
        src={player.photo}
        alt=""
        className={cn(
          "absolute left-1/2 w-[118%] max-w-none -translate-x-1/2 mix-blend-multiply transition-[transform,bottom] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:w-[min(92%,26rem)]",
          red && "grayscale contrast-125",
          answered ? "bottom-[4.25rem] md:bottom-[5.75rem]" : "bottom-0 group-hover:scale-[1.04]",
          told && wins && "scale-[1.07]",
        )}
      />
      <span className="display-title relative block w-full p-3 text-[clamp(1.05rem,5.6vw,2.75rem)] md:p-5">{player.name}</span>
      {answered ? (
        <span className={cn("absolute inset-x-0 bottom-0 flex flex-wrap items-baseline gap-x-2 px-3 py-3 md:px-5 md:py-4", told && wins ? "bg-hit text-black" : "bg-black text-white")}>
          <span className="display-title text-4xl tabular-nums md:text-6xl">{number(shown)}</span>
          <span className="font-display text-sm font-bold md:text-base">{shown === 1 ? question.one : question.many}</span>
        </span>
      ) : null}
      {/* A moldura diz qual dos dois a pessoa escolheu. */}
      {picked ? (
        <span aria-hidden className={cn("pointer-events-none absolute inset-0 border-[6px]", told ? (wins ? "border-hit" : "border-white/70") : "border-black")} />
      ) : null}
    </button>
  );
}

export function MoreOrLess({ pool, source }: { pool: PoolPlayer[]; source: string }) {
  const seed = useSeed();
  const best = useSaved(SLUG)?.best ?? 0;
  const [match, setMatch] = useState(0);
  return seed === null ? (
    <div className="h-[min(60svh,34rem)] bg-paper-muted" />
  ) : (
    <Match key={match} seed={seed + match * 7919} pool={pool} source={source} best={best} onAgain={() => setMatch((m) => m + 1)} />
  );
}

function Match({ seed, pool, source, best, onAgain }: { seed: number; pool: PoolPlayer[]; source: string; best: number; onAgain: () => void }) {
  const first = useMemo(() => nextDuel(pool, dice(seed), 0), [pool, seed]);
  const [duel, setDuel] = useState(first);
  const [turn, setTurn] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [picked, setPicked] = useState<0 | 1 | null>(null);
  const [phase, setPhase] = useState<Phase>("ask");
  const [count, setCount] = useState(0);
  const [word, setWord] = useState("");
  /** O recorde de antes desta partida, para saber se ele caiu. */
  const [oldBest] = useState(best);
  const board = useRef<HTMLDivElement>(null);
  const arena = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      clearTimeout(timer.current);
    },
    [],
  );

  const { question, pair } = duel;
  const values = [pair[0][question.stat], pair[1][question.stat]] as const;
  const winner: 0 | 1 = values[0] > values[1] ? 0 : 1;
  const top = Math.max(...pool.map((p) => p[question.stat]));
  const right = picked === winner;
  const record = score > oldBest && oldBest > 0;

  function pick(side: 0 | 1, at: { x: number; y: number }) {
    if (phase !== "ask") return;
    setPicked(side);
    setPhase("count");
    setCount(0);
    navigator.vibrate?.(15);
    // O número sobe no pé do cartão: numa tela baixa, ele ficaria escondido.
    bringIntoView(board.current, arena.current);
    // Os dois sobem juntos; o menor para antes, e o maior segue: dá para torcer.
    const goal = Math.max(...values);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start = 0;
    let heard = -1;
    const step = (now: number) => {
      start ||= now;
      const t = calm ? 1 : Math.min(1, (now - start) / COUNTING);
      const value = Math.round(goal * t ** 1.6);
      setCount(value);
      const beat = Math.floor(t * 11);
      if (beat !== heard) {
        heard = beat;
        sound.tick(t);
      }
      if (t < 1) frame.current = requestAnimationFrame(step);
      else tell(side, at);
    };
    frame.current = requestAnimationFrame(step);
  }

  function tell(side: 0 | 1, at: { x: number; y: number }) {
    setPhase("verdict");
    if (side === winner) {
      const run = streak + 1;
      const total = score + 1;
      const points = 10 * Math.min(run, 5);
      setScore(total);
      setStreak(run);
      const beaten = oldBest > 0 && total === oldBest + 1;
      setWord(beaten ? "Recorde!" : run >= 3 ? `${run} seguidas!` : CHEERS[total % CHEERS.length]);
      sound.right(run - 1);
      burst(at, 28 + Math.min(run, 6) * 10);
      // Os pontos sobem do alto do cartão para o placar, longe do carimbo.
      const top = arena.current?.getBoundingClientRect().top ?? at.y;
      flyText({ x: at.x, y: top + 56 }, `+${points}`);
      navigator.vibrate?.([20, 30, 40]);
      addPoints(points);
      if (total > best) save(SLUG, { best: total });
      timer.current = setTimeout(() => next(total), VERDICT);
      return;
    }
    setStreak(0);
    setLives(lives - 1);
    setWord("Errou!");
    sound.wrong();
    shake(arena.current, 12);
    navigator.vibrate?.([70, 50, 70]);
    timer.current = setTimeout(() => (lives > 1 ? next(score) : finish()), VERDICT + 250);
  }

  function next(total: number) {
    setDuel(nextDuel(pool, dice(seed + (turn + 1) * 104729), total, duel));
    setPicked(null);
    setPhase("ask");
    setTurn(turn + 1);
  }

  function finish() {
    setPhase("over");
    if (score > oldBest && score > 0) sound.win();
  }

  return (
    <div ref={board}>
      {/* O placar fica sempre à vista: vidas, acertos e a sequência. */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <span className="flex gap-1.5" role="img" aria-label={`${lives} de ${LIVES} vidas`}>
          {Array.from({ length: LIVES }, (_, i) => (
            <Heart
              key={`${i}-${i < lives}`}
              aria-hidden
              className={cn("h-6 w-6 md:h-7 md:w-7", i < lives ? "fill-accent text-accent" : "life-lost text-white/25")}
            />
          ))}
        </span>
        <p aria-live="polite" className="text-center">
          <span className="sr-only">Acertos: </span>
          <strong key={score} className={cn("display-title inline-block text-5xl tabular-nums text-ink md:text-6xl", score > 0 && "score-pop")}>
            {score}
          </strong>
        </p>
        <p className="text-right text-sm text-muted">
          {streak >= 2 ? (
            <span key={streak} className="spot-in inline-flex items-center gap-1 font-display text-lg font-black text-ink md:text-xl">
              <Flame aria-hidden className="h-5 w-5 fill-accent text-accent" />
              {streak} seguidas
            </span>
          ) : oldBest > 0 ? (
            <>
              Recorde <strong className="font-display tabular-nums text-ink">{best}</strong>
            </>
          ) : null}
        </p>
      </div>

      <h2 key={`q${turn}`} className="ask-in mt-3 whitespace-nowrap text-center font-display text-[clamp(1rem,5.3vw,1.5rem)] font-black leading-tight text-ink md:mt-4 md:text-4xl" aria-live="polite">
        Quem tem mais <span className="bg-white px-2 text-black">{question.ask}</span>?
      </h2>

      <div ref={arena} className="relative mt-4 overflow-x-clip md:mt-6">
        {phase === "over" && score > oldBest && score > 0 ? <Confetti /> : null}
        <div key={turn} className="grid grid-cols-2 gap-1">
          {([0, 1] as const).map((side) => (
            <div key={side} className={side === 0 ? "duel-left" : "duel-right"}>
              <Side
                player={pair[side]}
                question={question}
                phase={phase}
                shown={Math.min(values[side], phase === "count" ? count : values[side])}
                top={top}
                wins={winner === side}
                picked={picked === side}
                red={side === 1}
                onPick={(at) => pick(side, at)}
              />
            </div>
          ))}
        </div>

        {phase === "ask" ? (
          <span
            key={`ou${turn}`}
            aria-hidden
            className="spot-in pointer-events-none absolute inset-0 m-auto flex h-12 w-12 items-center justify-center rounded-full bg-black font-display text-sm font-black text-white md:h-16 md:w-16 md:text-base"
          >
            ou
          </span>
        ) : null}

        {phase === "verdict" ? (
          <p role="status" className="pointer-events-none absolute inset-x-0 top-[38%] z-10 flex justify-center">
            <span
              className={cn(
                "stamp flex items-center gap-2 whitespace-nowrap px-4 py-2 md:gap-4 md:px-7 md:py-4",
                right ? "bg-hit text-black" : "bg-white text-black",
              )}
            >
              {right ? <Check aria-hidden strokeWidth={4} className="h-8 w-8 md:h-14 md:w-14" /> : <X aria-hidden strokeWidth={4} className="h-8 w-8 md:h-14 md:w-14" />}
              <span className="display-title text-[clamp(1.9rem,9.5vw,5rem)]">{word}</span>
            </span>
          </p>
        ) : null}

        {phase === "over" ? (
          <div className="over-in absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-black/92 p-4 text-center">
            <p className="font-display text-lg font-black text-ink md:text-2xl">{score > oldBest && score > 0 ? "Novo recorde!" : "Fim de jogo"}</p>
            <p>
              <span className="display-title block text-7xl tabular-nums text-ink md:text-9xl">{score}</span>
              <span className="mt-1 block text-sm text-muted md:text-base">
                {score === 1 ? "acerto" : "acertos"}
                {score <= oldBest ? `. Faltou ${oldBest - score + 1} para o recorde` : ""}
              </span>
            </p>
            <button type="button" onClick={onAgain} className="btn btn-solid w-full max-w-80">
              <RotateCcw aria-hidden className="h-4 w-4" />
              Jogar de novo
            </button>
            <ShareResult
              path={`/minigames/${SLUG}`}
              text={`Mais ou menos: fiz ${score === 1 ? "1 acerto" : `${score} acertos`}. Consegue mais?`}
              className="share-quiet w-full max-w-80 justify-center [&_.btn-solid]:flex-1"
            />
          </div>
        ) : null}
      </div>

      <p className="mt-4 text-sm text-muted">
        {record && phase !== "over" ? "Você já passou do seu recorde. " : ""}Números da {source}. Acertos seguidos valem mais pontos.
      </p>
    </div>
  );
}
