"use client";

import { useEffect, useRef, useState } from "react";
import { Grid3x3, PackageOpen, Shuffle } from "lucide-react";
import { Card, PACK, useAlbum } from "@/components/historia/album";
import { Confetti } from "@/components/minigames/Confetti";
import { IDOLS } from "@/lib/historia/data";
import { sound } from "@/lib/minigames/sound";
import { cn } from "@/lib/cn";

const ACROSS = 6;

interface Spot {
  /** Centro da figurinha, em parte da mesa (0 a 1). */
  x: number;
  y: number;
  turn: number;
}

/** O primeiro espalhado é sempre igual, para a página pronta bater com a do navegador. */
const LEAN = [-7, 4, -3, 8, -5, 3, 6, -4, 7, -8, 5, -2];
const DROP = [0.02, -0.03, 0.03, -0.01, 0.02, -0.02, -0.02, 0.03, -0.01, 0.02, -0.03, 0.01];
const place = (i: number) => ({ x: ((i % ACROSS) + 0.5) / ACROSS, y: i < ACROSS ? 0.27 : 0.74 });
const START: Spot[] = IDOLS.map((_, i) => ({ x: place(i).x, y: place(i).y + DROP[i], turn: LEAN[i] }));

/** O álbum para o mouse: as figurinhas ficam jogadas numa mesa. Dá para arrastar, atirar e virar. */
export function AlbumTable() {
  const { glued, pack, party, left, glue } = useAlbum();
  const [spots, setSpots] = useState(START);
  const [order, setOrder] = useState(() => IDOLS.map((_, i) => i));
  const [held, setHeld] = useState<number | null>(null);
  const table = useRef<HTMLUListElement>(null);
  const grab = useRef<{ i: number; x: number; y: number; dx: number; dy: number; vx: number; vy: number; at: number; moved: boolean } | null>(null);
  const justDragged = useRef(false);
  const slide = useRef(0);

  useEffect(() => () => cancelAnimationFrame(slide.current), []);

  const clamp = (v: number, edge: number) => Math.min(1 - edge, Math.max(edge, v));
  const move = (i: number, x: number, y: number, turn?: number) =>
    setSpots((all) => all.map((spot, k) => (k === i ? { x: clamp(x, 0.07), y: clamp(y, 0.2), turn: turn ?? spot.turn } : spot)));
  const lift = (ids: number[]) => setOrder((all) => [...all.filter((i) => !ids.includes(i)), ...ids]);

  function openPack(button: Element) {
    const ids = left.slice(0, PACK);
    // As três do pacote caem no meio da mesa, lado a lado.
    const at = ids.map((idol) => IDOLS.indexOf(idol));
    setSpots((all) => all.map((spot, i) => (at.includes(i) ? { x: 0.5 + (at.indexOf(i) - (at.length - 1) / 2) * 0.19, y: 0.5, turn: (at.indexOf(i) - 1) * 4 } : spot)));
    lift(at);
    glue(ids.map((idol) => idol.id), button);
  }

  function down(event: React.PointerEvent, i: number) {
    if (event.button !== 0 || !table.current) return;
    cancelAnimationFrame(slide.current);
    const box = table.current.getBoundingClientRect();
    event.currentTarget.setPointerCapture(event.pointerId);
    grab.current = { i, x: event.clientX, y: event.clientY, dx: event.clientX - box.left - spots[i].x * box.width, dy: event.clientY - box.top - spots[i].y * box.height, vx: 0, vy: 0, at: event.timeStamp, moved: false };
    justDragged.current = false;
    lift([i]);
    setHeld(i);
  }

  function drag(event: React.PointerEvent) {
    const hand = grab.current;
    if (!hand || !table.current) return;
    if (!hand.moved && Math.hypot(event.clientX - hand.x, event.clientY - hand.y) < 5) return;
    const box = table.current.getBoundingClientRect();
    const dt = Math.max(1, event.timeStamp - hand.at);
    const [stepX, stepY] = [event.clientX - hand.x, event.clientY - hand.y];
    Object.assign(hand, { vx: hand.vx * 0.6 + (stepX / dt) * 0.4, vy: hand.vy * 0.6 + (stepY / dt) * 0.4, x: event.clientX, y: event.clientY, at: event.timeStamp, moved: true });
    justDragged.current = true;
    move(hand.i, (event.clientX - box.left - hand.dx) / box.width, (event.clientY - box.top - hand.dy) / box.height, Math.max(-16, Math.min(16, hand.vx * 9)));
  }

  function drop(event: React.PointerEvent) {
    const hand = grab.current;
    grab.current = null;
    setHeld(null);
    if (!hand?.moved || !table.current || event.timeStamp - hand.at > 80) return;
    // Solta no embalo: a figurinha desliza e para.
    const box = table.current.getBoundingClientRect();
    let [x, y, vx, vy] = [(hand.x - box.left - hand.dx) / box.width, (hand.y - box.top - hand.dy) / box.height, hand.vx, hand.vy];
    let last = event.timeStamp;
    const step = (now: number) => {
      const dt = Math.min(40, now - last);
      last = now;
      x += (vx * dt) / box.width;
      y += (vy * dt) / box.height;
      if (x < 0.07 || x > 0.93) vx *= -0.6;
      if (y < 0.2 || y > 0.8) vy *= -0.6;
      vx *= Math.exp(-dt / 170);
      vy *= Math.exp(-dt / 170);
      move(hand.i, x, y);
      [x, y] = [clamp(x, 0.07), clamp(y, 0.2)];
      if (Math.hypot(vx, vy) > 0.03) slide.current = requestAnimationFrame(step);
    };
    slide.current = requestAnimationFrame(step);
  }

  return (
    <div className="relative">
      {party ? <Confetti /> : null}
      <div className="flex items-center justify-between gap-6 px-[5vw]">
        <p className="text-lg text-ink-soft">
          <strong className="display-title mr-1 text-5xl tabular-nums text-ink">{glued.length}</strong> de {IDOLS.length} figurinhas
          {left.length === 0 ? ". Álbum completo!" : ""}
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            className="btn btn-line"
            onClick={() => {
              sound.kick();
              setSpots(IDOLS.map(() => ({ x: 0.08 + Math.random() * 0.84, y: 0.22 + Math.random() * 0.56, turn: Math.random() * 36 - 18 })));
            }}
          >
            <Shuffle aria-hidden className="h-4 w-4" />
            Espalhar
          </button>
          <button
            type="button"
            className="btn btn-line"
            onClick={() => {
              sound.kick();
              setSpots(IDOLS.map((_, i) => ({ ...place(i), turn: 0 })));
            }}
          >
            <Grid3x3 aria-hidden className="h-4 w-4" />
            Arrumar
          </button>
          {left.length > 0 ? (
            <button type="button" onClick={(event) => openPack(event.currentTarget)} className="btn btn-solid">
              <PackageOpen aria-hidden className="h-4 w-4" />
              Abrir um pacotinho
            </button>
          ) : null}
        </div>
      </div>
      <ul ref={table} className="relative mt-9 h-[min(50vw,52rem)] overflow-x-clip">
        {IDOLS.map((idol, i) => (
          <li
            key={idol.id}
            className={cn(
              "absolute h-[max(21rem,min(25.5vw,26rem))] w-[max(12rem,min(15vw,15.5rem))] -translate-x-1/2 -translate-y-1/2",
              held !== i && "transition-[left,top] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
            )}
            style={{ left: `${spots[i].x * 100}%`, top: `${spots[i].y * 100}%`, zIndex: order.indexOf(i) }}
          >
            <button
              type="button"
              onPointerDown={(event) => down(event, i)}
              onPointerMove={drag}
              onPointerUp={drop}
              onPointerCancel={drop}
              onClick={(event) => {
                if (!justDragged.current) glue([idol.id], event.currentTarget);
              }}
              className={cn("block h-full w-full touch-none select-none text-left transition-transform duration-300", held === i ? "cursor-grabbing" : "cursor-grab")}
              style={{ transform: `rotate(${spots[i].turn}deg) scale(${held === i ? 1.07 : 1})` }}
            >
              <Card idol={idol} index={i} glued={glued.includes(idol.id)} wait={Math.max(0, pack.indexOf(idol.id)) * 220} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
