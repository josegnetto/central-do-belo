"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Eraser, Loader2, Send, Share2, Star, X } from "lucide-react";
import {
  DEFAULT_FORMATION,
  FORMATIONS,
  FORMATION_IDS,
  POSITION_LABEL,
  POSITION_ORDER,
  POSITION_PLURAL,
  isComplete,
  remapPicks,
  type Picks,
  type PlayerPosition,
  type SquadPlayer,
} from "@/lib/football/lineup";
import { Pitch } from "@/components/lineup/Pitch";
import { PlayerFace } from "@/components/lineup/PlayerFace";
import { ShareSheet } from "@/components/lineup/ShareSheet";
import { Segmented } from "@/components/ui/Segmented";
import Link from "@/components/ui/SiteLink";
import { cn } from "@/lib/cn";

export interface BuilderMatch {
  fixtureId: number;
  matchLine: string;
  details: string;
}

interface SavedDraft {
  formation: string;
  picks: Picks;
  captain?: number | null;
  sent: boolean;
}

function storageKey(fixtureId: number) {
  return `cdb:escalacao:${fixtureId}`;
}

// Rascunho salvo no aparelho: quem sai da página e volta encontra o time como
// deixou. O componente só roda no navegador (ver LineupBuilderLoader), então
// dá para ler direto no estado inicial.
function loadDraft(fixtureId: number): SavedDraft | null {
  try {
    const raw = localStorage.getItem(storageKey(fixtureId));
    if (!raw) return null;
    const draft = JSON.parse(raw) as SavedDraft;
    return FORMATIONS[draft.formation] ? draft : null;
  } catch {
    return null;
  }
}

/** O jogador que a pessoa tocou na página do Mercado: "/escalacao#escalar-123". */
function calledPlayer(squad: SquadPlayer[]): SquadPlayer | undefined {
  const [, id] = window.location.hash.match(/^#escalar-(\d+)$/) ?? [];
  return id ? squad.find((player) => player.id === Number(id)) : undefined;
}

function firstEmpty(picks: Picks, formation: string, preferFor?: PlayerPosition): string | null {
  const slots = FORMATIONS[formation].slots.filter((slot) => picks[slot.id] === undefined);
  if (preferFor) {
    const fit = slots.find((slot) => slot.fits.includes(preferFor));
    if (fit) return fit.id;
  }
  return slots[0]?.id ?? null;
}

interface Start {
  formation: string;
  picks: Picks;
  captain: number | null;
  sent: boolean;
  message: { tone: "ok" | "error"; text: string } | null;
}

/** Como o montador abre: o rascunho do aparelho, mais o jogador que a pessoa trouxe do Mercado. */
function startingLineup(fixtureId: number, squad: SquadPlayer[]): Start {
  const saved = loadDraft(fixtureId);
  // Rascunho de antes de uma saída no elenco: tira quem não está mais nele.
  const ids = new Set(squad.map((p) => p.id));
  const start: Start = {
    formation: saved?.formation ?? DEFAULT_FORMATION,
    picks: Object.fromEntries(Object.entries(saved?.picks ?? {}).filter(([, id]) => ids.has(id))),
    captain: saved?.captain != null && ids.has(saved.captain) ? saved.captain : null,
    sent: saved?.sent ?? false,
    message: null,
  };

  const called = calledPlayer(squad);
  if (!called) return start;
  if (Object.values(start.picks).includes(called.id)) {
    return { ...start, message: { tone: "ok", text: `${called.name} já está no seu time.` } };
  }
  const slot = firstEmpty(start.picks, start.formation, called.position);
  if (!slot) {
    return {
      ...start,
      message: { tone: "ok", text: `Seu time está completo. Toque numa posição do campo para trocar por ${called.name}.` },
    };
  }
  return {
    ...start,
    picks: { ...start.picks, [slot]: called.id },
    sent: false,
    message: { tone: "ok", text: `${called.name} entrou no seu time.` },
  };
}

function PlayerList({
  squad,
  picks,
  formation,
  selectedSlot,
  onPick,
}: {
  squad: SquadPlayer[];
  picks: Picks;
  formation: string;
  selectedSlot: string | null;
  onPick: (player: SquadPlayer) => void;
}) {
  const slot = FORMATIONS[formation].slots.find((s) => s.id === selectedSlot);
  const onPitch = new Set(Object.values(picks));
  // Com uma vaga escolhida, os jogadores daquela função sobem para o topo.
  const order = slot
    ? [...slot.fits, ...POSITION_ORDER.filter((p) => !slot.fits.includes(p))]
    : POSITION_ORDER;

  return (
    <div className="flex flex-col gap-5">
      {order.map((position, index) => {
        const players = squad.filter((p) => p.position === position);
        if (players.length === 0) return null;
        const suggested = slot && slot.fits.includes(position);
        return (
          <section key={position}>
            <h2 className="flex items-center gap-2 text-xs font-semibold text-muted">
              {POSITION_PLURAL[position]}
              {suggested && index === 0 ? <span className="text-accent">· indicados para a vaga</span> : null}
            </h2>
            <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {players.map((player) => {
                const used = onPitch.has(player.id);
                return (
                  <li key={player.id}>
                    <button
                      type="button"
                      onClick={() => onPick(player)}
                      className={cn(
                        "flex w-full items-center gap-3 border px-3 py-2.5 text-left transition-colors",
                        used
                          ? "border-line bg-paper text-muted"
                          : "border-line bg-paper-muted/60 text-ink hover:border-accent",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-sm font-black",
                          used ? "bg-line text-muted" : "bg-accent-deep text-white",
                          used && player.photo && "opacity-50",
                        )}
                      >
                        <PlayerFace player={player} px={36} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-sm font-bold">{player.name}</span>
                        <span className="block text-xs text-muted">
                          {/* A foto ocupa o lugar da camisa no círculo: o número vem para cá. */}
                          {player.photo && player.number > 0 ? `${player.number} · ` : null}
                          {POSITION_LABEL[player.position]}
                        </span>
                      </span>
                      {used ? (
                        <span className="shrink-0 text-muted" title="Já está em campo">
                          <Check aria-hidden className="h-4 w-4" />
                          <span className="sr-only">no campo</span>
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/**
 * Montador de escalação do torcedor: escolhe a formação, toca numa vaga e
 * depois no jogador. Pronto o time, pode compartilhar a arte ou enviar para o
 * CDB, que soma os votos na "Escalação da torcida".
 */
export function LineupBuilder({ match, squad }: { match: BuilderMatch; squad: SquadPlayer[] }) {
  const [start] = useState(() => startingLineup(match.fixtureId, squad));
  const [formation, setFormation] = useState(start.formation);
  const [picks, setPicks] = useState<Picks>(start.picks);
  const [sent, setSent] = useState(start.sent);
  const [captain, setCaptain] = useState<number | null>(start.captain);
  const [shareOpen, setShareOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(() => firstEmpty(start.picks, start.formation));
  const [sheetOpen, setSheetOpen] = useState(false);
  const [busy, setBusy] = useState<"send" | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(start.message);

  // O endereço volta ao normal: recarregar a página não pode escalar o jogador de novo.
  useEffect(() => {
    if (window.location.hash.startsWith("#escalar-")) {
      window.history.replaceState(window.history.state, "", window.location.pathname);
    }
  }, []);

  const byId = useMemo(() => new Map(squad.map((p) => [p.id, p])), [squad]);
  const slots = FORMATIONS[formation].slots;
  const filled = slots.filter((slot) => picks[slot.id] !== undefined).length;
  const complete = isComplete(picks, formation);
  const selected = slots.find((slot) => slot.id === selectedSlot) ?? null;

  useEffect(() => {
    try {
      localStorage.setItem(storageKey(match.fixtureId), JSON.stringify({ formation, picks, captain, sent }));
    } catch {
      // Navegação anônima ou armazenamento bloqueado: o montador segue funcionando.
    }
  }, [formation, picks, captain, sent, match.fixtureId]);

  function changed() {
    setSent(false);
    setMessage(null);
  }

  function chooseFormation(next: string) {
    if (next === formation) return;
    const remapped = remapPicks(picks, formation, next);
    setFormation(next);
    setPicks(remapped);
    setSelectedSlot(firstEmpty(remapped, next));
    changed();
  }

  function tapSlot(slotId: string) {
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    if (selectedSlot === slotId && isDesktop) {
      setSelectedSlot(null);
      return;
    }
    setSelectedSlot(slotId);
    if (!isDesktop) setSheetOpen(true);
  }

  function pickPlayer(player: SquadPlayer) {
    const target = selectedSlot ?? firstEmpty(picks, formation, player.position);
    if (!target) {
      setMessage({ tone: "error", text: "O time está completo. Toque numa posição do campo para trocar." });
      return;
    }
    const next: Picks = { ...picks };
    const currentSlot = Object.keys(next).find((slotId) => next[slotId] === player.id);
    const displaced = next[target];
    // Jogador que já estava em campo troca de lugar com quem ocupava a vaga.
    if (currentSlot) {
      if (displaced !== undefined) next[currentSlot] = displaced;
      else delete next[currentSlot];
    }
    next[target] = player.id;
    setPicks(next);
    const following = firstEmpty(next, formation);
    setSelectedSlot(following);
    if (!following) setSheetOpen(false);
    changed();
  }

  function toggleCaptain() {
    if (!selectedSlot || picks[selectedSlot] === undefined) return;
    const id = picks[selectedSlot];
    setCaptain((current) => (current === id ? null : id));
    changed();
  }

  function removeSelected() {
    if (!selectedSlot) return;
    const next = { ...picks };
    if (next[selectedSlot] === captain) setCaptain(null);
    delete next[selectedSlot];
    setPicks(next);
    changed();
  }

  function clearAll() {
    setPicks({});
    setCaptain(null);
    setSelectedSlot(firstEmpty({}, formation));
    changed();
  }

  async function send() {
    setBusy("send");
    setMessage(null);
    try {
      const response = await fetch("/api/escalacao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fixtureId: match.fixtureId,
          formation,
          players: slots.map((slot) => ({ slot: slot.id, playerId: picks[slot.id] })),
          captain,
        }),
      });
      const data = (await response.json()) as { ok: boolean; stored?: boolean; error?: string };
      if (!data.ok) {
        setMessage({ tone: "error", text: data.error ?? "Não deu para enviar." });
        return;
      }
      setSent(true);
      setMessage({
        tone: "ok",
        text: data.stored
          ? "Escalação enviada! Mudou de ideia? Pode enviar de novo até o apito inicial."
          : "Escalação recebida! (Prévia: os votos ainda não são gravados.)",
      });
    } catch {
      setMessage({ tone: "error", text: "Sem conexão. Tente de novo." });
    } finally {
      setBusy(null);
    }
  }

  const spots = slots.map((slot) => {
    const player = picks[slot.id] !== undefined ? byId.get(picks[slot.id]) : undefined;
    return {
      slot,
      player: player ?? null,
      captain: player !== undefined && player.id === captain,
    };
  });

  const list = (
    <PlayerList
      squad={squad}
      picks={picks}
      formation={formation}
      selectedSlot={selectedSlot}
      onPick={pickPlayer}
    />
  );

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_26rem]">
      <div className="mx-auto w-full max-w-[34rem] lg:max-w-none xl:max-w-[34rem]">
        <Segmented
          label="Formação"
          options={FORMATION_IDS.map((id) => ({ value: id, label: id }))}
          value={formation}
          onChange={chooseFormation}
          className="no-scrollbar -mx-4 gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0"
          buttonClassName="tabular-nums"
        />

        <div className="mt-5">
          <Pitch spots={spots} selectedSlot={selectedSlot} onSlotClick={tapSlot} />

          {/* Um tracinho por jogador: enche a cada escolha. */}
          <div aria-hidden className="mt-3 flex gap-1">
            {slots.map((slot, index) => (
              <span key={slot.id} className="h-1.5 flex-1 bg-line">
                <span
                  className={cn(
                    "block h-full origin-left bg-accent transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                    index < filled ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </span>
            ))}
          </div>

          <div className="mt-3 flex min-h-8 items-center justify-between gap-3 text-sm">
            <p className="text-muted">
              {complete ? (
                <span className="font-display font-bold text-ink">Time completo</span>
              ) : (
                <>
                  <span className="font-display font-bold text-ink tabular-nums">{filled}/11</span> escalados
                </>
              )}
              {selected ? (
                <>
                  {" · "}
                  <span className="text-ink-soft">{selected.label}</span>
                </>
              ) : null}
            </p>
            <div className="flex items-center gap-1">
              {selected && picks[selected.id] !== undefined ? (
                <button
                  type="button"
                  onClick={toggleCaptain}
                  aria-pressed={captain === picks[selected.id]}
                  className={cn(
                    "flex items-center gap-1.5 px-2 py-1.5 text-xs font-semibold hover:text-accent",
                    captain === picks[selected.id] ? "text-ink" : "text-ink-soft",
                  )}
                >
                  <Star aria-hidden className={cn("h-3.5 w-3.5", captain === picks[selected.id] && "fill-current")} />
                  Capitão
                </button>
              ) : null}
              {selected && picks[selected.id] !== undefined ? (
                <button
                  type="button"
                  onClick={removeSelected}
                  className="flex items-center gap-1.5 px-2 py-1.5 text-xs font-semibold text-ink-soft hover:text-accent"
                >
                  <X aria-hidden className="h-3.5 w-3.5" />
                  Tirar
                </button>
              ) : null}
              {filled > 0 ? (
                <button
                  type="button"
                  onClick={clearAll}
                  className="flex items-center gap-1.5 px-2 py-1.5 text-xs font-semibold text-ink-soft hover:text-accent"
                >
                  <Eraser aria-hidden className="h-3.5 w-3.5" />
                  Limpar
                </button>
              ) : null}
            </div>
          </div>

          <p className="mt-2 text-xs text-muted">
            <span className="lg:hidden">Toque numa posição do campo para escolher o jogador. </span>
            Toque num jogador em campo e em <span className="text-ink-soft">Capitão</span> para dar a braçadeira.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              disabled={!complete || busy !== null}
              className="btn btn-line min-h-12 px-3"
            >
              <Share2 aria-hidden className="h-4 w-4" />
              Compartilhar
            </button>
            <button
              type="button"
              onClick={send}
              disabled={!complete || busy !== null}
              className="btn btn-solid min-h-12 px-3"
            >
              {busy === "send" ? (
                <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
              ) : sent ? (
                <Check aria-hidden className="h-4 w-4" />
              ) : (
                <Send aria-hidden className="h-4 w-4" />
              )}
              {sent ? "Enviada" : "Enviar para o CDB"}
            </button>
          </div>
          {!complete ? (
            <p className="mt-2 text-center text-xs text-muted">
              {filled === 10 ? "Falta 1 jogador" : `Faltam ${11 - filled} jogadores`} para compartilhar e enviar.
            </p>
          ) : null}

          <p
            role="status"
            aria-live="polite"
            className={cn(
              "mt-3 min-h-5 text-center text-sm",
              message?.tone === "error" ? "text-accent" : "text-ink-soft",
            )}
          >
            {message?.text}
          </p>
          {sent ? (
            <Link href={`/jogo/${match.fixtureId}#escalacoes`} className="swap-in btn btn-line mt-3 w-full">
              Ver a escalação da torcida
              <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
            </Link>
          ) : null}
        </div>
      </div>

      {/* Do notebook para cima: elenco sempre ao lado do campo. */}
      <aside aria-label="Elenco" className="hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto border border-line bg-paper-muted/40 p-4 pb-10 [mask-image:linear-gradient(to_bottom,black_calc(100%-2.25rem),transparent)]">
          <p className="mb-4 text-sm text-ink-soft">
            {selected ? (
              <>
                Escolha o <strong className="text-ink">{selected.label.toLowerCase()}</strong>
              </>
            ) : (
              "Toque num jogador para colocá-lo em campo, ou numa posição do campo para trocar."
            )}
          </p>
          {list}
        </div>
      </aside>

      {/* Celular e tablet: o elenco sobe numa gaveta ao tocar numa posição. */}
      <div
        aria-hidden
        onClick={() => setSheetOpen(false)}
        className={cn(
          "fixed inset-0 z-[70] bg-black/70 transition-opacity duration-300 lg:hidden",
          sheetOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Escolher jogador"
        inert={!sheetOpen}
        className={cn(
          "fixed inset-x-0 bottom-0 z-[71] flex max-h-[78dvh] flex-col border-t border-line bg-paper transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden",
          sheetOpen ? "translate-y-0" : "translate-y-full",
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <p className="text-sm text-ink-soft">
            <span className="font-display font-bold text-ink tabular-nums">{filled}/11</span>
            {selected ? (
              <>
                {" · "}Escolha o <strong className="text-ink">{selected.label.toLowerCase()}</strong>
              </>
            ) : null}
          </p>
          <button
            type="button"
            onClick={() => setSheetOpen(false)}
            className="kicker flex items-center gap-1.5 px-2 py-2 text-ink-soft hover:text-accent"
          >
            {complete ? "Pronto" : "Fechar"}
            <X aria-hidden className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-4 py-4">{list}</div>
      </div>

      {complete ? (
        <ShareSheet
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          fixtureId={match.fixtureId}
          matchLine={match.matchLine}
          details={match.details}
          formation={formation}
          picks={picks}
          captain={captain}
          squad={squad}
        />
      ) : null}
    </div>
  );
}
