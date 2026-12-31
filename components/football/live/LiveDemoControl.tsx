"use client";

import Link from "@/components/ui/SiteLink";
import { useState } from "react";
import { Pause, Play, Radio, RotateCcw, X } from "lucide-react";
import {
  SPEEDS,
  jumpTo,
  restart,
  setSpeed,
  startDemo,
  stopDemo,
  togglePause,
  useDemoClock,
} from "@/components/football/live/demo";
import { JUMP_POINTS, PHASE_LABEL, simulateLive } from "@/lib/football/live";
import { cn } from "@/lib/cn";

const chip = "border px-2.5 py-1.5 text-xs font-semibold transition-colors";

/**
 * Botão flutuante da prévia: liga e controla o jogo ao vivo SIMULADO, só na tela
 * de quem clica (nada é gravado nem aparece para os outros leitores). Só existe
 * enquanto o site usa dados de exemplo.
 */
export function LiveDemoControl({ fixtureId, label }: { fixtureId: number; label: string }) {
  const [open, setOpen] = useState(false);
  const clock = useDemoClock();
  const active = clock !== null && clock.fixtureId === fixtureId;
  const state = active ? simulateLive("home", clock.elapsed) : null;

  return (
    <div
      className={cn(
        "fixed bottom-[7.5rem] right-4 flex flex-col items-end gap-2 md:bottom-24",
        // Fechado, fica atrás do aviso "Saiu a escalação" (z-50), que no celular ocupa o mesmo lugar.
        open ? "z-[55]" : "z-40",
      )}
    >
      {open ? (
        <section
          aria-label="Controles do jogo ao vivo simulado"
          className="w-[min(19rem,calc(100vw-2rem))] border border-line bg-paper p-4 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-sm font-bold text-ink">Prévia: jogo ao vivo</h2>
              <p className="mt-0.5 text-xs text-muted">{label}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar controles"
              className="-mr-1 -mt-1 flex h-8 w-8 items-center justify-center text-ink-soft hover:text-accent"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-ink-soft">
            Simulação para ver como o jogo ao vivo vai ficar. Só aparece na sua tela e nada é gravado.
          </p>

          {!active ? (
            <button
              type="button"
              onClick={() => startDemo(fixtureId)}
              className="kicker mt-4 flex w-full items-center justify-center gap-2 bg-accent-deep px-4 py-3 text-white transition-colors hover:bg-accent"
            >
              <Play aria-hidden className="h-4 w-4" />
              Iniciar simulação
            </button>
          ) : (
            <>
              <p className="mt-4 flex items-baseline justify-between border-y border-line py-2.5 text-sm" aria-live="off">
                <span className="text-muted">{state ? PHASE_LABEL[state.phase] : ""}</span>
                <span className="font-display text-base font-bold tabular-nums text-ink">{state?.clock}</span>
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={togglePause}
                  className="kicker flex items-center justify-center gap-2 border border-line px-3 py-2.5 text-ink hover:border-accent hover:text-accent"
                >
                  {clock?.paused ? <Play aria-hidden className="h-4 w-4" /> : <Pause aria-hidden className="h-4 w-4" />}
                  {clock?.paused ? "Continuar" : "Pausar"}
                </button>
                <button
                  type="button"
                  onClick={restart}
                  className="kicker flex items-center justify-center gap-2 border border-line px-3 py-2.5 text-ink hover:border-accent hover:text-accent"
                >
                  <RotateCcw aria-hidden className="h-4 w-4" />
                  Reiniciar
                </button>
              </div>

              <fieldset className="mt-4">
                <legend className="text-xs font-semibold text-muted">Velocidade</legend>
                <div className="mt-1.5 flex gap-1.5">
                  {SPEEDS.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      aria-pressed={clock?.speed === s.value}
                      onClick={() => setSpeed(s.value)}
                      className={cn(
                        chip,
                        "flex-1",
                        clock?.speed === s.value
                          ? "border-accent-deep bg-accent-deep text-white"
                          : "border-line text-ink-soft hover:border-accent hover:text-accent",
                      )}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="mt-4">
                <legend className="text-xs font-semibold text-muted">Ir para</legend>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {JUMP_POINTS.map((point) => (
                    <button
                      key={point.label}
                      type="button"
                      onClick={() => jumpTo(point.elapsed)}
                      className={cn(chip, "border-line text-ink-soft hover:border-accent hover:text-accent")}
                    >
                      {point.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3 text-xs">
                <Link href={`/jogo/${fixtureId}`} className="font-semibold text-accent hover:underline">
                  Abrir a página do jogo
                </Link>
                <button type="button" onClick={stopDemo} className="text-ink-soft hover:text-accent">
                  Sair da simulação
                </button>
              </div>
            </>
          )}
        </section>
      ) : null}

      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "flex items-center gap-2 border px-3 py-2 font-display text-xs font-bold shadow-[0_10px_30px_-10px_rgba(0,0,0,0.9)] transition-colors",
          active ? "border-accent-deep bg-accent-deep text-white" : "border-line bg-paper text-ink hover:border-accent hover:text-accent",
        )}
      >
        <Radio aria-hidden className="h-4 w-4" />
        {active ? "Simulação ligada" : "Simular jogo ao vivo"}
      </button>
    </div>
  );
}
