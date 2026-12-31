"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, RefreshCw, X } from "lucide-react";
import { Grass } from "@/components/home/Grass";
import { project } from "@/components/home/pitch";
import { firstEmpty, placePlayer, saveDraft, useDraft, withFormation } from "@/components/lineup/draft";
import { PlayerFace } from "@/components/lineup/PlayerFace";
import { Segmented } from "@/components/ui/Segmented";
import Link from "@/components/ui/SiteLink";
import {
  FORMATIONS,
  FORMATION_IDS,
  POSITION_ORDER,
  compactName,
  nameRoom,
  type Slot,
  type SquadPlayer,
} from "@/lib/football/lineup";
import { cn } from "@/lib/cn";

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

/** Quem cabe na vaga e ainda não está em campo; sem ninguém, o resto do elenco. */
function candidatesFor(slot: Slot, squad: SquadPlayer[], used: Set<number>): SquadPlayer[] {
  const free = squad.filter((player) => !used.has(player.id));
  const from = (positions: SquadPlayer["position"][]) =>
    positions.flatMap((position) => free.filter((player) => player.position === position));
  const fits = from(slot.fits);
  return fits.length > 0 ? fits : from(POSITION_ORDER);
}

/**
 * "Monte sua escalação" jogável na página inicial. O campo pede uma posição por
 * vez: a pessoa toca num nome, o jogador vai para o lugar e a próxima vaga acende.
 * O time fica no mesmo rascunho da página da escalação, onde ela dá a braçadeira,
 * compartilha e envia.
 */
export function HomeLineup({
  fixtureId,
  squad,
  children,
}: {
  fixtureId: number;
  squad: SquadPlayer[];
  /** O título desta parte da página. */
  children: React.ReactNode;
}) {
  const draft = useDraft(fixtureId, squad);
  const { formation, picks, captain, sent } = draft;
  /** A vaga que a pessoa tocou; sem ela, vale a primeira vazia. */
  const [chosen, setChosen] = useState<string | null>(null);

  const slots = FORMATIONS[formation].slots;
  const targetId = chosen ?? firstEmpty(picks, formation);
  const target = slots.find((slot) => slot.id === targetId) ?? null;
  const byId = new Map(squad.map((player) => [player.id, player]));
  const used = new Set(Object.values(picks));
  const filled = slots.filter((slot) => picks[slot.id] !== undefined).length;
  const candidates = target ? candidatesFor(target, squad, used) : [];
  const occupant = target ? byId.get(picks[target.id]) : undefined;

  const pitch = useRef<HTMLDivElement>(null);
  const tray = useRef<HTMLUListElement>(null);
  /** De onde sai o jogador escolhido: ele viaja do nome tocado até o lugar no campo. */
  const flight = useRef<{ slot: string; from: DOMRect } | null>(null);

  useLayoutEffect(() => {
    const leaving = flight.current;
    flight.current = null;
    if (!leaving || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const face = pitch.current?.querySelector(`[data-slot="${leaving.slot}"] [data-face]`);
    const to = face?.getBoundingClientRect();
    if (!face || !to) return;
    const dx = leaving.from.x + leaving.from.width / 2 - (to.x + to.width / 2);
    const dy = leaving.from.y + leaving.from.height / 2 - (to.y + to.height / 2);
    face.animate([{ transform: `translate(${dx}px, ${dy}px) scale(0.8)` }, { transform: "none" }], {
      duration: 520,
      easing: EASE,
    });
    tray.current?.animate([{ opacity: 0, transform: "translateX(18px)" }, { opacity: 1, transform: "none" }], {
      duration: 380,
      easing: EASE,
    });
    tray.current?.scrollTo({ left: 0 });
  }, [picks]);

  function pick(player: SquadPlayer, from: HTMLElement) {
    if (!target) return;
    flight.current = { slot: target.id, from: from.getBoundingClientRect() };
    saveDraft(fixtureId, { ...draft, picks: placePlayer(picks, target.id, player.id), sent: false });
    setChosen(null);
  }

  function changeFormation(next: string) {
    saveDraft(fixtureId, withFormation(draft, next));
    setChosen(null);
  }

  function remove() {
    if (!target) return;
    const next = { ...picks };
    delete next[target.id];
    saveDraft(fixtureId, { ...draft, picks: next, captain: picks[target.id] === captain ? null : captain, sent: false });
  }

  return (
    <>
      {/* No celular, um botão só, que passa para a formação seguinte; no computador, todas à vista. */}
      <div className="flex min-h-11 items-center justify-between gap-2 lg:min-h-0">
        {children}
        <button
          type="button"
          onClick={() => changeFormation(FORMATION_IDS[(FORMATION_IDS.indexOf(formation) + 1) % FORMATION_IDS.length])}
          aria-label={`Formação ${formation}. Trocar`}
          className="-mr-1 flex h-11 shrink-0 items-center gap-1.5 px-1 font-display text-sm font-bold tabular-nums text-ink-soft lg:hidden"
        >
          <span key={formation} className="tick">
            {formation}
          </span>
          <RefreshCw aria-hidden className="h-3.5 w-3.5 text-accent" />
        </button>
      </div>
      <Segmented
        label="Formação"
        options={FORMATION_IDS.map((id) => ({ value: id, label: id }))}
        value={formation}
        onChange={changeFormation}
        className="mt-4 hidden grid-cols-6 lg:grid"
        buttonClassName="border-transparent! px-0! py-2.5! text-xs! tabular-nums"
      />

      <div
        ref={pitch}
        className="@container relative z-10 mt-1 h-[clamp(13.5rem,34svh,19rem)] lg:mt-3 lg:h-auto lg:min-h-72 lg:flex-1"
      >
        <Grass />
        {slots.map((slot, index) => {
          const player = byId.get(picks[slot.id]);
          const at = project(slot.x, slot.y);
          const active = slot.id === targetId;
          return (
            // A chave é a ordem da vaga, que não muda: na troca de formação ela desliza até o lugar novo.
            <button
              key={index}
              type="button"
              data-slot={slot.id}
              onClick={() => setChosen(slot.id)}
              aria-pressed={active}
              aria-label={
                player
                  ? `${player.name}, ${slot.label}${player.id === captain ? ", capitão" : ""}. Trocar`
                  : `${slot.role}: escolher ${slot.label.toLowerCase()}`
              }
              style={{ left: `${at.x}%`, top: `${at.y}%`, scale: String(at.scale), zIndex: active ? 2 : undefined }}
              className="absolute h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[left,top,scale] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] before:absolute before:-inset-2 before:content-[''] after:absolute after:inset-x-1 after:-bottom-1 after:-z-10 after:h-2 after:rounded-[50%] after:bg-black/45 after:content-[''] motion-reduce:transition-none lg:h-11 lg:w-11"
            >
              {active ? (
                <span
                  aria-hidden
                  className="absolute inset-0 animate-ping rounded-full bg-white/45 [animation-duration:1.8s] motion-reduce:animate-none"
                />
              ) : null}
              <span
                data-face
                className={cn(
                  "relative flex h-full w-full items-center justify-center rounded-full font-display text-xs font-black transition-colors duration-300 lg:text-sm",
                  player
                    ? "bg-accent-deep text-white ring-2 ring-white/85"
                    : active
                      ? "bg-white text-black"
                      : "bg-[#0c1b12] text-white/75 ring-[1.5px] ring-white/40",
                  player && active && "ring-4 ring-white",
                )}
              >
                {player ? (
                  <span aria-hidden className="contents">
                    <PlayerFace player={player} px={44} />
                  </span>
                ) : (
                  <span className="text-[0.65rem]">{slot.role}</span>
                )}
                {player && player.id === captain ? (
                  <span
                    aria-hidden
                    className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[0.6rem] font-black text-black"
                  >
                    C
                  </span>
                ) : null}
              </span>
              {player ? (
                <span
                  style={{ maxWidth: `${nameRoom(slot, slots)}cqw` }}
                  className="spot-in absolute left-1/2 top-full mt-1 w-max -translate-x-1/2 truncate rounded-sm bg-black/75 px-1.5 py-0.5 font-display text-[0.65rem] font-bold leading-tight text-white lg:text-[0.7rem]"
                >
                  {compactName(player.name)}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* A altura é sempre a mesma, com nomes ou com o time pronto: nada pula embaixo. */}
      <div className="mt-3 min-h-[4.75rem] lg:min-h-[6.75rem]">
        <p className="flex items-baseline justify-between gap-3 text-sm text-ink-soft" aria-live="polite">
          {target ? (
            <span>
              Escolha o <strong className="text-ink">{target.label.toLowerCase()}</strong>
            </span>
          ) : sent ? (
            <strong className="text-ink">Escalação enviada</strong>
          ) : (
            <strong className="text-ink">Time completo</strong>
          )}
          <span className="shrink-0 tabular-nums text-muted">{filled} de 11</span>
        </p>

        {target ? (
          <ul
            ref={tray}
            aria-label="Jogadores para a vaga"
            className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0 lg:grid lg:auto-cols-max lg:grid-flow-col lg:grid-rows-2"
          >
            {occupant ? (
              <li>
                <button
                  type="button"
                  onClick={remove}
                  className="flex h-11 items-center gap-1.5 whitespace-nowrap border border-dashed border-line px-3 text-sm text-ink-soft transition-colors hover:border-accent hover:text-ink lg:h-9"
                >
                  <X aria-hidden className="h-4 w-4" />
                  Tirar {compactName(occupant.name)}
                </button>
              </li>
            ) : null}
            {/* A chave é a ordem na lista: o botão tocado continua o mesmo, e o foco do teclado não se perde. */}
            {candidates.map((player, index) => (
              <li key={index}>
                <button
                  type="button"
                  onClick={(event) =>
                    pick(player, event.currentTarget.querySelector<HTMLElement>("[data-face]") ?? event.currentTarget)
                  }
                  className="flex h-11 items-center gap-2 whitespace-nowrap border border-line bg-paper-muted pl-1.5 pr-3 font-display text-sm font-bold text-ink transition-colors hover:border-accent active:bg-line lg:h-9 lg:text-[0.8125rem]"
                >
                  <span
                    data-face
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-deep text-[0.7rem] font-black text-white lg:h-6 lg:w-6 lg:text-[0.6rem]"
                  >
                    <PlayerFace player={player} px={32} />
                  </span>
                  {player.name}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="swap-in mt-2">
            {sent ? (
              <Link href={`/jogo/${fixtureId}#escalacoes`} className="btn btn-line w-full">
                Ver a escalação da torcida
                <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
              </Link>
            ) : (
              <p className="text-sm leading-snug text-muted">
                Escolha o capitão, compartilhe e envie: a mais votada vira a escalação da torcida.
              </p>
            )}
          </div>
        )}
      </div>

      {/* No celular, o botão só abre depois do primeiro jogador: antes, as notícias ficam mais perto. */}
      <div className="unfold unfold-mobile lg:mt-4" data-open={filled > 0}>
        <div className={cn(filled === 0 && "max-lg:invisible")}>
          <Link href="/escalacao" className="btn btn-solid w-full max-lg:mt-3">
            {filled < 11 ? (filled > 0 ? "Continuar no campo completo" : "Abrir o campo completo") : sent ? "Mudar meu time" : "Enviar e compartilhar"}
            <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
          </Link>
        </div>
      </div>
    </>
  );
}
