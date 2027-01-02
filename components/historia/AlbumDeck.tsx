"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, PackageOpen } from "lucide-react";
import { Card, PACK, useAlbum } from "@/components/historia/album";
import { Confetti } from "@/components/minigames/Confetti";
import { IDOLS } from "@/lib/historia/data";
import { sound } from "@/lib/minigames/sound";
import { cn } from "@/lib/cn";

const LEAN = [0, 5, -6, 3, -3];
const SHOWN = LEAN.length;

/** O álbum para o dedo: um monte de figurinhas. Tocar vira a de cima; jogar para o lado passa para a próxima. */
export function AlbumDeck() {
  const { glued, pack, party, left, glue } = useAlbum();
  /** A ordem do monte: a primeira é a de cima. */
  const [order, setOrder] = useState(() => IDOLS.map((_, i) => i));
  const [held, setHeld] = useState(false);
  /** A que acabou de ser jogada, e para que lado. */
  const [flung, setFlung] = useState<{ i: number; side: number } | null>(null);
  const hand = useRef<{ x: number; at: number; dx: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const top = order[0];

  function toss(side: number) {
    if (flung) return;
    sound.tick(0.4);
    setFlung({ i: top, side });
    setTimeout(() => {
      setOrder((all) => [...all.slice(1), all[0]]);
      setFlung(null);
    }, 260);
  }

  function back() {
    if (flung) return;
    sound.tick(0.2);
    setOrder((all) => [all[all.length - 1], ...all.slice(0, -1)]);
  }

  function drag(event: React.PointerEvent<HTMLElement>) {
    if (!hand.current) return;
    hand.current.dx = event.clientX - hand.current.x;
    if (!hand.current.moved && Math.abs(hand.current.dx) < 6) return;
    hand.current.moved = dragged.current = true;
    event.currentTarget.style.setProperty("--dx", `${hand.current.dx}px`);
  }

  function drop(event: React.PointerEvent<HTMLElement>, throwIt: boolean) {
    const last = hand.current;
    hand.current = null;
    setHeld(false);
    event.currentTarget.style.removeProperty("--dx");
    if (!last?.moved || !throwIt) return;
    const speed = Math.abs(last.dx) / Math.max(1, event.timeStamp - last.at);
    if (Math.abs(last.dx) > 80 || (Math.abs(last.dx) > 24 && speed > 0.45)) toss(Math.sign(last.dx));
  }

  return (
    <div className="relative mx-auto max-w-2xl overflow-hidden px-5">
      {party ? <Confetti /> : null}
      <div className="flex items-end justify-between gap-4">
        <p className="text-base text-ink-soft">
          <strong className="display-title mr-1 text-5xl tabular-nums text-ink">{glued.length}</strong>{" "}
          <span className="whitespace-nowrap max-[359px]:mt-1 max-[359px]:block">de {IDOLS.length}</span>
        </p>
        <ol aria-label="Figurinhas que você já virou" className="grid grid-cols-6 gap-1">
          {IDOLS.map((idol, i) => (
            <li key={idol.id}>
              <button
                type="button"
                aria-label={`Ver a figurinha ${i + 1}${glued.includes(idol.id) ? ", virada" : ""}`}
                aria-current={i === top}
                onClick={() => {
                  sound.tick(i / IDOLS.length);
                  setOrder((all) => [i, ...all.filter((k) => k !== i)]);
                }}
                className={cn("flex h-8 w-8 items-center justify-center font-display text-sm font-bold transition-colors", glued.includes(idol.id) ? "bg-accent-deep text-white" : "bg-white/10 text-ink-soft", i === top && "outline-2 outline-offset-[-2px] outline-white")}
              >
                {i + 1}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <ul className="relative mx-auto mt-8 h-[min(112vw,31rem)] w-[min(76vw,21rem)]">
        {IDOLS.map((idol, i) => {
          const at = order.indexOf(i);
          const gone = flung?.i === i;
          const on = at === 0;
          return (
            <li
              key={idol.id}
              aria-hidden={!on}
              inert={!on}
              data-held={on && held}
              onPointerDown={(event) => {
                if (!on || flung || event.button !== 0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                hand.current = { x: event.clientX, at: event.timeStamp, dx: 0, moved: false };
                dragged.current = false;
                setHeld(true);
              }}
              onPointerMove={drag}
              onPointerUp={(event) => drop(event, true)}
              onPointerCancel={(event) => drop(event, false)}
              className={cn("deck-card absolute inset-0 touch-pan-y select-none", at >= SHOWN && "opacity-0")}
              style={
                {
                  zIndex: IDOLS.length - at,
                  "--rest-x": gone ? `${flung.side * 120}vw` : "0px",
                  "--lean": gone ? `${flung.side * 24}deg` : `${LEAN[Math.min(at, SHOWN - 1)]}deg`,
                } as React.CSSProperties
              }
            >
              <button
                type="button"
                onClick={(event) => {
                  if (dragged.current) return;
                  if (glued.includes(idol.id)) return toss(-1);
                  navigator.vibrate?.(20);
                  glue([idol.id], event.currentTarget);
                }}
                className="block h-full w-full text-left"
              >
                <Card idol={idol} index={i} glued={glued.includes(idol.id)} wait={Math.max(0, pack.indexOf(idol.id)) * 220} />
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-8 flex gap-2">
        <button type="button" onClick={back} aria-label="Figurinha anterior" className="btn btn-line w-13 shrink-0 px-0">
          <ArrowLeft aria-hidden className="h-5 w-5" />
        </button>
        {left.length > 0 ? (
          <button
            type="button"
            onClick={(event) => {
              // As três do pacote sobem para o alto do monte.
              const fresh = left.slice(0, PACK).map((idol) => IDOLS.indexOf(idol));
              setOrder((all) => [...fresh, ...all.filter((i) => !fresh.includes(i))]);
              navigator.vibrate?.([20, 40, 20]);
              glue(fresh.map((i) => IDOLS[i].id), event.currentTarget);
            }}
            className="btn btn-solid flex-1"
          >
            <PackageOpen aria-hidden className="h-4 w-4" />
            Abrir um pacotinho
          </button>
        ) : (
          <p className="flex flex-1 items-center justify-center font-display font-bold text-ink">Álbum completo!</p>
        )}
        <button type="button" onClick={() => toss(-1)} aria-label="Próxima figurinha" className="btn btn-line w-13 shrink-0 px-0">
          <ArrowRight aria-hidden className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
