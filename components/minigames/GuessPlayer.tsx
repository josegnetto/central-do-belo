"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowRight, Eye, Type } from "lucide-react";
import { Confetti } from "@/components/minigames/Confetti";
import { PixelFace, SHARP } from "@/components/minigames/PixelFace";
import { ShareResult } from "@/components/minigames/ShareResult";
import { number, plural } from "@/components/estatisticas/parts";
import type { PoolPlayer } from "@/lib/minigames/games";
import { bringIntoView, burst, centerOf, flyText, shake } from "@/lib/minigames/juice";
import { addPoints } from "@/lib/minigames/points";
import { dice, pickOfDay, shuffle } from "@/lib/minigames/random";
import { sound } from "@/lib/minigames/sound";
import { save, useMinutesLeft, useSaved, useSeed, useToday } from "@/lib/minigames/store";
import { cn } from "@/lib/cn";

const SLUG = "quem-e-o-jogador";
/** Com as pistas, quem chuta sem conhecer ninguém acerta oito em cada dez vezes. */
const CHANCES = 3;
const OPTIONS = 12;
/** Quantos quadrados tem a foto depois de cada erro. */
const CELLS = [7, 13, 26];

const CLUES = [
  { stat: "games", one: "jogo", many: "jogos" },
  { stat: "goals", one: "gol", many: "gols" },
  { stat: "minutes", one: "minuto", many: "minutos" },
] as const;

/** Este nome ainda pode ser a resposta, pelo que os erros já ensinaram? */
const stillFits = (player: PoolPlayer, guesses: PoolPlayer[], answer: PoolPlayer) =>
  guesses.every(
    (guess) =>
      guess.key !== player.key &&
      CLUES.every(({ stat }) => Math.sign(player[stat] - guess[stat]) === Math.sign(answer[stat] - guess[stat])),
  );

/** O que o erro ensina: o escondido tem mais ou menos do que este jogador. */
function Clue({ guess, answer, clue }: { guess: PoolPlayer; answer: PoolPlayer; clue: (typeof CLUES)[number] }) {
  const mine = guess[clue.stat];
  const his = answer[clue.stat];
  const same = mine === his;
  return (
    <span className={cn("block px-2.5 py-2 text-[0.8125rem] leading-snug sm:px-3", same ? "bg-hit text-black" : "bg-paper-muted text-ink-soft")}>
      {same ? "Tem os mesmos" : his > mine ? "Tem mais de" : "Tem menos de"}
      <strong className={cn("block font-display font-bold", same ? "text-black" : "text-ink")}>
        {number(mine)} {mine === 1 ? clue.one : clue.many}
      </strong>
    </span>
  );
}

function NextDay() {
  const left = useMinutesLeft();
  if (left === null) return null;
  const hours = Math.floor(left / 60);
  return (
    <p className="text-sm text-muted">
      Próximo jogador em{" "}
      <strong className="tabular-nums text-ink">{hours > 0 ? `${hours}h ${String(left % 60).padStart(2, "0")}min` : `${left} min`}</strong>
    </p>
  );
}

export function GuessPlayer({ pool, source }: { pool: PoolPlayer[]; source: string }) {
  const day = useToday();
  const seed = useSeed();
  const saved = useSaved(SLUG);
  /** Treino: outros jogadores, à vontade, sem mexer no resultado do dia. */
  const [round, setRound] = useState(0);
  const [practice, setPractice] = useState<string[]>([]);
  /** Só a pessoa que acabou de acertar vê a festa, não quem volta à página. */
  const [party, setParty] = useState(false);
  /** Para quem não conhece o elenco: as opções viram fotos, e o jogo é achar o rosto. */
  const [faces, setFaces] = useState(false);
  const card = useRef<HTMLDivElement>(null);

  const byKey = useMemo(() => new Map(pool.map((p) => [p.key, p])), [pool]);
  const daily = day === null ? null : pickOfDay(pool, day);
  const training = round > 0;
  const answer = useMemo(() => {
    if (!daily || round === 0) return daily;
    const others = pool.filter((p) => p.key !== daily.key);
    // Cada rodada do treino sorteia de novo; de uma para a outra nunca é o mesmo.
    return others[Math.floor((dice(seed ?? 0)() + round * 0.381966) * others.length) % others.length];
  }, [daily, pool, round, seed]);

  /** As opções do dia são as mesmas para todo mundo. */
  const options = useMemo(() => {
    if (!answer || day === null) return [];
    const roll = dice(training ? (seed ?? 0) + round * 7919 : day * 31);
    const others = shuffle(pool.filter((p) => p.key !== answer.key), roll).slice(0, OPTIONS - 1);
    return shuffle([answer, ...others], roll);
  }, [answer, day, pool, round, seed, training]);

  const keys = training ? practice : saved && saved.day === day ? saved.guesses : [];
  const guesses = keys.flatMap((key) => byKey.get(key) ?? []);
  const won = answer !== null && guesses.some((g) => g.key === answer.key);
  const over = won || guesses.length >= CHANCES;
  const streak = saved?.streak ?? 0;
  const open = answer ? options.filter((p) => stillFits(p, guesses, answer)) : [];
  const before = answer ? options.filter((p) => stillFits(p, guesses.slice(0, -1), answer)) : [];
  const last = guesses.at(-1);

  function guess(player: PoolPlayer, button: HTMLElement) {
    if (!answer || day === null || over) return;
    const next = [...keys, player.key];
    const right = player.key === answer.key;
    navigator.vibrate?.(right ? [30, 40, 60] : [60, 40, 60]);
    if (right) {
      const points = training ? 20 : 100 - guesses.length * 30;
      setParty(true);
      sound.win();
      burst(centerOf(button), 90);
      flyText(centerOf(button), `+${points}`);
      addPoints(points);
    } else {
      sound.wrong();
      shake(card.current, 12);
      shake(button);
    }
    // No celular, a foto pode ter ficado para cima: ela acabou de mudar e tem de ser vista.
    bringIntoView(card.current);
    if (training) {
      setPractice(next);
      return;
    }
    const lost = !right && next.length >= CHANCES;
    save(SLUG, {
      day,
      guesses: next,
      streak: right ? (saved?.wonDay === day - 1 ? streak + 1 : 1) : lost ? 0 : streak,
      wonDay: right ? day : (saved?.wonDay ?? 0),
    });
  }

  function train() {
    setRound((r) => r + 1);
    setPractice([]);
    setParty(false);
    card.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  const cells = over ? SHARP : CELLS[Math.min(guesses.length, CELLS.length - 1)];
  const marks = Array.from({ length: CHANCES }, (_, i) => guesses[i] && (guesses[i].key === answer?.key ? "right" : "wrong"));

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start lg:gap-12">
      <div ref={card} className="relative scroll-mt-32 overflow-hidden bg-[#f4f2ef] text-black">
        {party ? <Confetti key={round} /> : null}
        <div className="mx-auto h-[min(34svh,22rem)] w-auto lg:h-auto lg:w-full">
          {answer ? (
            <PixelFace src={answer.photo} cells={cells} className="mx-auto block h-full w-auto lg:h-auto lg:w-full" />
          ) : (
            <div className="aspect-square h-full lg:w-full" />
          )}
        </div>
        {over && answer ? (
          <div className={cn("swap-in p-5 lg:p-6", won ? "bg-hit" : "border-t-2 border-black/10")}>
            <p className="text-sm font-semibold text-black/70">{won ? "Acertou! É o" : "Era o"}</p>
            <p className="display-title mt-1 text-4xl text-black md:text-5xl">{answer.name}.</p>
            <p className="mt-2 text-sm text-black/80">
              {[plural(answer.games, "jogo", "jogos"), plural(answer.goals, "gol", "gols"), `${number(answer.minutes)} minutos`].join(", ")} na{" "}
              {source}
            </p>
          </div>
        ) : null}
      </div>

      <div className="min-w-0">
        <div className="flex items-center justify-between gap-4">
          <h2 key={guesses.length} className="swap-in font-display text-xl font-black leading-tight text-ink md:text-2xl" aria-live="polite">
            {over
              ? won
                ? ["De primeira!", "Na segunda!", "No sufoco!"][guesses.length - 1]
                : "Hoje não deu"
              : last
                ? `Não é ${last.name}`
                : training
                  ? "Treino"
                  : "De quem é este rosto?"}
          </h2>
          <span className="flex shrink-0 gap-1.5" role="img" aria-label={`${guesses.length} de ${CHANCES} chances usadas`}>
            {marks.map((mark, i) => (
              <span
                key={`${i}-${mark}`}
                className={cn("h-3 w-7", mark && "spot-in", mark === "right" ? "bg-hit" : mark === "wrong" ? "bg-accent" : "bg-white/15")}
              />
            ))}
          </span>
        </div>

        {over && answer ? (
          <div className="swap-in mt-5 space-y-5">
            <ShareResult
              path={`/minigames/${SLUG}`}
              text={`Quem é o jogador? ${won ? guesses.length : "X"}/${CHANCES}\n${marks.map((m) => (m === "right" ? "🟩" : m === "wrong" ? "🟥" : "⬛")).join("")}`}
            />
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y border-line py-4">
              {training ? <p className="text-sm text-muted">O treino não conta no resultado do dia.</p> : <NextDay />}
              {!training && streak > 1 ? (
                <p className="text-sm text-muted">
                  <strong className="text-ink">{streak} dias</strong> seguidos acertando
                </p>
              ) : null}
            </div>
            <button type="button" onClick={train} className="btn btn-line max-sm:w-full">
              Treinar com outro jogador
              <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
            </button>
          </div>
        ) : (
          <>
            <div className="mt-2 flex min-h-11 items-center justify-between gap-4 text-sm text-ink-soft">
              <p aria-live="polite">
                {last ? (
                  <>
                    {before.length - open.length === 1 ? "Saiu 1" : `Saíram ${before.length - open.length}`},{" "}
                    <strong className="text-ink">{open.length === 1 ? "resta 1" : `restam ${open.length}`}</strong>
                  </>
                ) : faces ? (
                  "Ache a foto que combina"
                ) : (
                  "É um destes"
                )}
              </p>
              <button
                type="button"
                aria-pressed={faces}
                onClick={() => setFaces(!faces)}
                className="flex h-11 shrink-0 items-center gap-2 font-display text-sm font-bold text-ink underline decoration-accent decoration-2 underline-offset-4"
              >
                {faces ? <Type aria-hidden className="h-4 w-4" /> : <Eye aria-hidden className="h-4 w-4" />}
                {faces ? "Ver só os nomes" : "Não conheço, ver fotos"}
              </button>
            </div>
            <ul
              key={`${round}-${faces}`}
              aria-label="Opções"
              className={cn("swap-in mt-1", faces ? "grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-4" : "grid grid-cols-2 gap-1.5 sm:grid-cols-3")}
            >
              {options.map((player, i) => {
                const out = !open.includes(player);
                return (
                  <li key={player.key}>
                    <button
                      type="button"
                      disabled={out}
                      onClick={(event) => guess(player, event.currentTarget)}
                      style={{ transitionDelay: out ? `${i * 35}ms` : undefined }}
                      className={cn(
                        "relative w-full overflow-hidden text-left font-display font-bold transition-[opacity,scale,background-color] duration-300 active:scale-95",
                        faces ? "bg-[#f4f2ef] text-black" : "h-11 truncate bg-paper-muted px-3 text-[0.9375rem] text-ink hover:bg-accent-deep lg:h-12 lg:text-base",
                        out && "scale-[0.94] opacity-25",
                        out && !faces && "line-through decoration-accent decoration-2",
                      )}
                    >
                      {faces ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element -- já vem no tamanho certo */}
                          <img src={player.photo} alt="" className={cn("aspect-square w-full mix-blend-multiply", out && "grayscale")} />
                          <span className="block truncate bg-black px-1.5 py-1 text-xs text-white">{player.name}</span>
                        </>
                      ) : (
                        player.name
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        {guesses.length > 0 && answer ? (
          <ol aria-label="Pistas" className="mt-6 space-y-4">
            {[...guesses].reverse().map((g) =>
              g.key === answer.key ? null : (
                <li key={g.key} className="swap-in">
                  <p className="text-sm text-ink-soft">
                    Comparado com <strong className="font-display text-ink">{g.name}</strong>, o jogador escondido
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-px">
                    {CLUES.map((clue) => (
                      <Clue key={clue.stat} guess={g} answer={answer} clue={clue} />
                    ))}
                  </div>
                </li>
              ),
            )}
          </ol>
        ) : null}
      </div>
    </div>
  );
}
