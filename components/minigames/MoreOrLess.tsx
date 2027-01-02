"use client";

import { useMemo, useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { number } from "@/components/estatisticas/parts";
import { Confetti } from "@/components/minigames/Confetti";
import { ShareResult } from "@/components/minigames/ShareResult";
import { Count } from "@/components/ui/Count";
import type { PoolPlayer } from "@/lib/minigames/games";
import { dice } from "@/lib/minigames/random";
import { save, useSaved, useSeed } from "@/lib/minigames/store";
import { cn } from "@/lib/cn";

const SLUG = "mais-ou-menos";

const QUESTIONS = [
  { stat: "goals", ask: "gols", one: "gol", many: "gols" },
  { stat: "games", ask: "jogos", one: "jogo", many: "jogos" },
  { stat: "minutes", ask: "minutos em campo", one: "minuto", many: "minutos" },
  { stat: "assists", ask: "assistências", one: "assistência", many: "assistências" },
  { stat: "yellow", ask: "cartões amarelos", one: "amarelo", many: "amarelos" },
] as const;
type Question = (typeof QUESTIONS)[number];

interface Duel {
  question: Question;
  pair: [PoolPlayer, PoolPlayer];
}

/**
 * O próximo duelo. Quem ganhou fica (até três vezes) e chega um desafiante. Com o
 * tempo a diferença entre os dois diminui.
 */
function nextDuel(pool: PoolPlayer[], roll: () => number, score: number, stays?: { player: PoolPlayer; side: 0 | 1 }, last?: Duel): Duel {
  for (let tries = 0; tries < 200; tries++) {
    const question = QUESTIONS[Math.floor(roll() * QUESTIONS.length)];
    if (tries < 50 && question === last?.question && roll() < 0.7) continue;
    const top = Math.max(...pool.map((p) => p[question.stat]));
    const champion = stays?.player ?? pool[Math.floor(roll() * pool.length)];
    const widest = top * Math.max(0.25, 1 - score * 0.07);
    const rivals = pool.filter((p) => {
      const gap = Math.abs(p[question.stat] - champion[question.stat]);
      return gap > 0 && gap <= widest && !last?.pair.some((old) => old.key === p.key);
    });
    if (rivals.length < 2) continue;
    const rival = rivals[Math.floor(roll() * rivals.length)];
    const side = stays?.side ?? (roll() < 0.5 ? 0 : 1);
    return { question, pair: side === 0 ? [champion, rival] : [rival, champion] };
  }
  // Banco pequeno demais para as regras: dois quaisquer com números diferentes.
  const ranked = [...pool].sort((a, b) => b.minutes - a.minutes);
  return { question: QUESTIONS[2], pair: [ranked[0], ranked[ranked.length - 1]] };
}

function Side({ player, question, answered, right, picked, top, red, onPick }: {
  player: PoolPlayer;
  question: Question;
  answered: boolean;
  /** É o que tem mais. */
  right: boolean;
  picked: boolean;
  top: number;
  red: boolean;
  onPick: () => void;
}) {
  const value = player[question.stat];
  return (
    <button
      type="button"
      disabled={answered}
      onClick={onPick}
      className={cn(
        "group relative flex h-[min(52svh,27rem)] w-full min-w-0 cursor-pointer flex-col overflow-hidden text-left transition-[opacity,filter] duration-500 disabled:cursor-default md:h-[min(58svh,32rem)]",
        red ? "bg-accent text-white" : "bg-[#f4f2ef] text-black",
        answered && !right && "opacity-55",
      )}
    >
      {/* O número vira altura: a cor sobe até onde ele chega, em relação ao maior do elenco. */}
      <span
        aria-hidden
        className={cn("absolute inset-x-0 bottom-0 transition-[height] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)]", red ? "bg-accent-deep" : "bg-[#d9d5ce]")}
        style={{ height: answered ? `${Math.max(3, (value / top) * 100)}%` : "0%" }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- já vem no tamanho certo, e o fundo branco some na cor do lado */}
      <img
        key={player.key}
        src={player.photo}
        alt=""
        className={cn(
          "absolute left-1/2 w-[118%] max-w-none -translate-x-1/2 mix-blend-multiply transition-[transform,bottom] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] md:w-[min(92%,26rem)]",
          red && "grayscale contrast-125",
          answered ? "bottom-[4.25rem] md:bottom-[5.75rem]" : "bottom-0",
          !answered && "group-hover:scale-[1.04] group-active:scale-[0.98]",
        )}
      />
      <span className="display-title relative block w-full p-3 text-[clamp(1.25rem,5.6vw,2.75rem)] md:p-5">{player.name}</span>
      {/* A marca fica junto do número: ao lado do nome, ela partia a palavra no celular. */}
      {answered && (picked || right) ? (
        <span
          className={cn(
            "spot-in absolute bottom-[5rem] right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full md:bottom-[7rem] md:right-5 md:h-11 md:w-11",
            right ? "bg-black text-white" : "bg-white text-black",
          )}
        >
          {right ? <Check aria-hidden className="h-5 w-5" /> : <X aria-hidden className="h-5 w-5" />}
        </span>
      ) : null}
      {answered ? (
        <span className="swap-in absolute inset-x-0 bottom-0 flex flex-wrap items-baseline gap-x-2 bg-black px-3 py-3 text-white md:px-5 md:py-4">
          <span className="display-title text-4xl md:text-6xl">{value < 1000 ? <Count value={value} /> : number(value)}</span>
          <span className="font-display text-sm font-bold md:text-base">{value === 1 ? question.one : question.many}</span>
        </span>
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
  const [picked, setPicked] = useState<0 | 1 | null>(null);
  const [reign, setReign] = useState<{ side: 0 | 1; wins: number } | null>(null);
  /** O recorde de antes desta partida, para saber se ele caiu. */
  const [oldBest] = useState(best);

  const { question, pair } = duel;
  const winner: 0 | 1 = pair[0][question.stat] > pair[1][question.stat] ? 0 : 1;
  const answered = picked !== null;
  const lost = answered && picked !== winner;
  const top = Math.max(...pool.map((p) => p[question.stat]));
  const record = lost && score > oldBest && score > 0;

  function pick(side: 0 | 1) {
    if (answered) return;
    setPicked(side);
    const right = side === winner;
    navigator.vibrate?.(right ? 25 : [60, 40, 60]);
    if (!right) return;
    const total = score + 1;
    setScore(total);
    if (total > best) save(SLUG, { best: total });
    const wins = reign?.side === winner ? reign.wins + 1 : 1;
    setTimeout(() => {
      const stays = wins < 3 ? { player: pair[winner], side: winner } : undefined;
      setDuel(nextDuel(pool, dice(seed + total * 104729), total, stays, duel));
      setReign(stays ? { side: winner, wins } : null);
      setPicked(null);
      setTurn((t) => t + 1);
    }, 1500);
  }

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <h2 key={turn} className="swap-in font-display text-xl font-black leading-tight text-ink md:text-3xl" aria-live="polite">
          Quem tem mais <span className="text-accent">{question.ask}</span>?
        </h2>
        <p className="flex shrink-0 items-baseline gap-4 text-sm text-muted">
          <span>
            Acertos <strong key={score} className="tick inline-block font-display text-2xl font-black tabular-nums text-ink">{score}</strong>
          </span>
          <span className="max-sm:hidden">
            Recorde <strong className="font-display text-2xl font-black tabular-nums text-ink">{best}</strong>
          </span>
        </p>
      </div>

      <div className="relative mt-4 grid grid-cols-2 gap-1 md:mt-6">
        {record ? <Confetti /> : null}
        {([0, 1] as const).map((side) => (
          <div key={`${side}-${pair[side].key}`} className={cn(turn > 0 && "duel-in")}>
            <Side
              player={pair[side]}
              question={question}
              answered={answered}
              right={winner === side}
              picked={picked === side}
              top={top}
              red={side === 1}
              onPick={() => pick(side)}
            />
          </div>
        ))}
        {!answered ? (
          <span
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black font-display text-sm font-black text-white md:h-16 md:w-16 md:text-base"
          >
            ou
          </span>
        ) : null}
      </div>

      {lost ? (
        <div className="swap-in mt-5 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <p className="font-display text-2xl font-black text-ink">
            {record ? "Novo recorde: " : "Você fez "}
            <span className="text-accent">{score === 1 ? "1 acerto" : `${score} acertos`}</span>
            {!record && best > score ? <span className="mt-1 block font-sans text-sm font-normal text-muted">Seu recorde é {best}</span> : null}
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onAgain} className="btn btn-solid max-sm:w-full">
              <RotateCcw aria-hidden className="h-4 w-4" />
              Jogar de novo
            </button>
            {score > 0 ? (
              <ShareResult slug={SLUG} text={`Mais ou menos: fiz ${score === 1 ? "1 acerto" : `${score} acertos seguidos`}. Consegue mais?`} className="share-quiet max-sm:w-full" />
            ) : null}
          </div>
        </div>
      ) : (
        <p className="mt-4 text-sm text-muted">Números da {source}.</p>
      )}
    </div>
  );
}
