"use client";

import { useId, useMemo, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { Confetti } from "@/components/minigames/Confetti";
import { PixelFace, SHARP } from "@/components/minigames/PixelFace";
import { ShareResult } from "@/components/minigames/ShareResult";
import { number, plural } from "@/components/estatisticas/parts";
import { normalize } from "@/lib/football/text";
import type { PoolPlayer } from "@/lib/minigames/games";
import { dice, pickOfDay } from "@/lib/minigames/random";
import { save, useMinutesLeft, useSaved, useSeed, useToday } from "@/lib/minigames/store";
import { cn } from "@/lib/cn";

const SLUG = "quem-e-o-jogador";
const CHANCES = 5;
/** Quantos quadrados tem a foto depois de cada erro. */
const CELLS = [7, 10, 14, 20, 32];

const CLUES = [
  { stat: "games", one: "jogo", many: "jogos" },
  { stat: "goals", one: "gol", many: "gols" },
  { stat: "minutes", one: "minuto", many: "minutos" },
] as const;

/** O que o chute ensina: o escondido tem mais ou menos do que este jogador. */
function Clue({ guess, answer, clue }: { guess: PoolPlayer; answer: PoolPlayer; clue: (typeof CLUES)[number] }) {
  const mine = guess[clue.stat];
  const his = answer[clue.stat];
  const same = mine === his;
  return (
    <span className={cn("block px-2.5 py-2 text-[0.8125rem] leading-snug sm:px-3", same ? "bg-accent-deep text-white" : "bg-paper-muted text-ink-soft")}>
      {same ? "Tem os mesmos" : his > mine ? "Tem mais de" : "Tem menos de"}
      <strong className={cn("block font-display font-bold", same ? "text-white" : "text-ink")}>
        {number(mine)} {mine === 1 ? clue.one : clue.many}
      </strong>
    </span>
  );
}

function NameField({ options, onPick }: { options: PoolPlayer[]; onPick: (player: PoolPlayer) => void }) {
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const asked = normalize(text);
  const found = asked
    ? options
        .filter((p) => normalize(p.name).split(" ").some((word) => word.startsWith(asked)) || normalize(p.name).startsWith(asked))
        .slice(0, 5)
    : [];
  const current = Math.min(active, Math.max(0, found.length - 1));

  function pick(player: PoolPlayer) {
    setText("");
    setActive(0);
    onPick(player);
  }

  return (
    <div className="relative">
      <label className="flex h-14 items-center gap-3 border-2 border-line bg-paper px-4 transition-colors focus-within:border-accent">
        <Search aria-hidden className="h-5 w-5 shrink-0 text-muted" />
        <span className="sr-only">Nome do jogador</span>
        <input
          type="text"
          role="combobox"
          aria-expanded={found.length > 0}
          aria-controls={listId}
          aria-activedescendant={found.length > 0 ? `${listId}-${current}` : undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder="Digite o nome do jogador"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setActive(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              if (found.length) setActive((current + (event.key === "ArrowDown" ? 1 : found.length - 1)) % found.length);
            } else if (event.key === "Enter" && found[current]) {
              event.preventDefault();
              pick(found[current]);
            }
          }}
          className="h-full min-w-0 flex-1 bg-transparent font-display text-lg font-bold text-ink outline-none focus-visible:outline-none placeholder:font-sans placeholder:text-base placeholder:font-normal placeholder:text-muted"
        />
      </label>
      {/* No lugar, e não por cima: no celular, com o teclado aberto, a lista flutuante ficava escondida. */}
      <ul id={listId} role="listbox" aria-label="Jogadores" className="mt-2 flex flex-wrap gap-2 empty:hidden">
        {found.map((player, i) => (
          <li key={player.key} id={`${listId}-${i}`} role="option" aria-selected={i === current}>
            <button
              type="button"
              tabIndex={-1}
              onClick={() => pick(player)}
              className={cn(
                "h-11 border px-4 font-display text-[0.9375rem] font-bold transition-colors",
                i === current ? "border-accent-deep bg-accent-deep text-white" : "border-line text-ink hover:border-ink-soft",
              )}
            >
              {player.name}
            </button>
          </li>
        ))}
      </ul>
      {asked && found.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Ninguém com esse nome por aqui. Tente o apelido ou o sobrenome.</p>
      ) : null}
    </div>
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

  const byKey = useMemo(() => new Map(pool.map((p) => [p.key, p])), [pool]);
  const daily = day === null ? null : pickOfDay(pool, day);
  const answer = useMemo(() => {
    if (!daily || round === 0) return daily;
    const others = pool.filter((p) => p.key !== daily.key);
    // Cada rodada do treino sorteia de novo; de uma para a outra nunca é o mesmo.
    return others[Math.floor((dice(seed ?? 0)() + round * 0.381966) * others.length) % others.length];
  }, [daily, pool, round, seed]);

  const training = round > 0;
  const keys = training ? practice : saved && saved.day === day ? saved.guesses : [];
  const guesses = keys.flatMap((key) => byKey.get(key) ?? []);
  const won = answer !== null && guesses.some((g) => g.key === answer.key);
  const over = won || guesses.length >= CHANCES;
  const streak = saved?.streak ?? 0;

  function guess(player: PoolPlayer) {
    if (!answer || day === null || over) return;
    const next = [...guesses.map((g) => g.key), player.key];
    const right = player.key === answer.key;
    if (right) setParty(true);
    navigator.vibrate?.(right ? [30, 40, 60] : 40);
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
  }

  const cells = over ? SHARP : CELLS[Math.min(guesses.length, CELLS.length - 1)];
  const marks = Array.from({ length: CHANCES }, (_, i) => guesses[i] && (guesses[i].key === answer?.key ? "right" : "wrong"));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start lg:gap-12">
      <div className="relative overflow-hidden bg-[#f4f2ef] text-black">
        {party ? <Confetti key={round} /> : null}
        <div className="mx-auto h-[min(38svh,22rem)] w-auto lg:h-auto lg:w-full">
          {answer ? (
            <PixelFace src={answer.photo} cells={cells} className="mx-auto block h-full w-auto lg:h-auto lg:w-full" />
          ) : (
            <div className="aspect-square h-full lg:w-full" />
          )}
        </div>
        {over && answer ? (
          <div className="swap-in border-t-2 border-black/10 p-5 lg:p-6">
            <p className="text-sm font-semibold text-black/60">{won ? "Acertou! É o" : "Era o"}</p>
            <p className="display-title mt-1 text-4xl text-black md:text-5xl">
              {answer.name}
              <span className="text-accent">.</span>
            </p>
            <p className="mt-2 text-sm text-black/70">
              {[plural(answer.games, "jogo", "jogos"), plural(answer.goals, "gol", "gols"), `${number(answer.minutes)} minutos`].join(", ")} na{" "}
              {source}
            </p>
          </div>
        ) : null}
      </div>

      <div className="min-w-0">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-black text-ink md:text-2xl" aria-live="polite">
            {over
              ? won
                ? ["De primeira!", "Em duas!", "Em três!", "Em quatro!", "No sufoco!"][guesses.length - 1]
                : "Hoje não deu"
              : training
                ? "Treino"
                : "Jogador do dia"}
          </h2>
          <span className="flex gap-1.5" role="img" aria-label={`${guesses.length} de ${CHANCES} chances usadas`}>
            {marks.map((mark, i) => (
              <span
                key={i}
                className={cn(
                  "h-3 w-7 transition-colors duration-500",
                  mark === "right" ? "bg-accent" : mark === "wrong" ? "bg-white/45" : "bg-white/12",
                )}
              />
            ))}
          </span>
        </div>

        {over && answer ? (
          <div className="swap-in mt-5 space-y-5">
            <ShareResult
              slug={SLUG}
              text={`Quem é o jogador? ${won ? guesses.length : "X"}/${CHANCES}\n${marks.map((m) => (m === "right" ? "🟥" : m === "wrong" ? "⬜" : "⬛")).join("")}`}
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
          <div className="mt-4">
            <NameField options={pool.filter((p) => !keys.includes(p.key))} onPick={guess} />
            {guesses.length === 0 ? (
              <p className="mt-4 text-sm leading-relaxed text-muted">
                É alguém que jogou pelo Belo na {source}. Cada erro deixa a foto mais nítida.
              </p>
            ) : null}
          </div>
        )}

        {guesses.length > 0 && answer ? (
          <ol aria-label="Seus chutes" className="mt-6 space-y-4">
            {[...guesses].reverse().map((g) =>
              g.key === answer.key ? null : (
                <li key={g.key} className="swap-in">
                  <p className="font-display font-bold text-ink">
                    <span className="text-muted line-through decoration-accent decoration-2">{g.name}</span>
                    <span className="sr-only">: errado</span>
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-px">
                    {CLUES.map((clue) => (
                      <Clue key={clue.stat} guess={g} answer={answer} clue={clue} />
                    ))}
                  </div>
                </li>
              ),
            )}
            {!over && guesses.length >= 3 ? (
              <li className="swap-in border-l-2 border-accent pl-3 text-sm text-ink-soft">
                O nome começa com <strong className="text-ink">{answer.name[0]}</strong>
              </li>
            ) : null}
          </ol>
        ) : null}
      </div>
    </div>
  );
}
