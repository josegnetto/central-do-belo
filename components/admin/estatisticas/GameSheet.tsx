"use client";

import { useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Check, Minus, Plus, X } from "lucide-react";
import { saveGame } from "@/app/admin/estatisticas/actions";
import { Saved } from "@/components/admin/estatisticas/Saved";
import { SoccerBall } from "@/components/icons/SoccerBall";
import { PlayerFace } from "@/components/lineup/PlayerFace";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { StatLine } from "@/lib/estatisticas/shared";
import { normalize } from "@/lib/football/text";
import { cn } from "@/lib/cn";

export interface Candidate {
  key: string;
  id?: number;
  name: string;
  photo?: string;
}

/** Quem entrou, no lugar de quem e em que minuto. */
interface Change {
  on: string;
  off: string;
  minute: number;
}

type Feats = Pick<StatLine, "goals" | "assists" | "yellow" | "red">;
const NO_FEATS: Feats = { goals: 0, assists: 0, yellow: 0, red: 0 };

const FULL_GAME = 90;
const STEPS = ["Quem começou", "Quem entrou", "O que fizeram"];

const Card = ({ className }: { className: string }) => <span aria-hidden className={cn("h-4 w-3 rounded-[2px]", className)} />;
const FEATS: { stat: keyof Feats; label: string; max: number; icon: React.ReactNode }[] = [
  { stat: "goals", label: "Gol", max: 9, icon: <SoccerBall className="h-4 w-4" /> },
  { stat: "assists", label: "Passe", max: 9, icon: <ArrowRight aria-hidden className="h-4 w-4" /> },
  { stat: "yellow", label: "Amarelo", max: 2, icon: <Card className="bg-[#f2c230]" /> },
  { stat: "red", label: "Vermelho", max: 1, icon: <Card className="bg-accent" /> },
];

function Face({ player, size = "h-16 w-16" }: { player: Candidate; size?: string }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-paper-muted font-display font-black text-ink",
        size,
      )}
    >
      <PlayerFace player={{ name: player.name, number: 0, photo: player.photo }} px={64} />
    </span>
  );
}

/** As fotos para tocar. Quem foi escolhido ganha o anel vermelho e o sinal de certo. */
function FacePicker({
  players,
  chosen,
  onToggle,
  full,
}: {
  players: Candidate[];
  chosen: string[];
  onToggle: (key: string) => void;
  full: boolean;
}) {
  return (
    <ul className="mt-5 grid grid-cols-4 gap-x-2 gap-y-5 sm:grid-cols-6 lg:grid-cols-8">
      {players.map((player) => {
        const on = chosen.includes(player.key);
        return (
          <li key={player.key}>
            <button
              type="button"
              aria-pressed={on}
              disabled={full && !on}
              onClick={() => onToggle(player.key)}
              className="group flex w-full cursor-pointer flex-col items-center gap-2 transition active:scale-95 disabled:cursor-default disabled:opacity-35"
            >
              <span className={cn("relative rounded-full ring-offset-4 ring-offset-paper", on && "ring-[3px] ring-accent")}>
                <Face player={player} />
                {on ? (
                  <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-accent-deep">
                    <Check aria-hidden className="h-3 w-3 text-white" strokeWidth={4} />
                  </span>
                ) : null}
              </span>
              <span className={cn("text-center text-xs font-semibold leading-tight", on ? "text-ink" : "text-ink-soft")}>
                {player.name}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Alguém que jogou e ainda não está no elenco do site. */
function AddName({ onAdd }: { onAdd: (name: string) => void }) {
  const [name, setName] = useState("");
  return (
    <form
      className="mt-7 flex max-w-md gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim().length < 2) return;
        onAdd(name.trim().replace(/\s+/g, " "));
        setName("");
      }}
    >
      <Input
        aria-label="Nome de quem não está na lista"
        placeholder="Falta alguém? Escreva o nome"
        maxLength={40}
        value={name}
        onChange={(event) => setName(event.target.value)}
        className="h-11"
      />
      <Button type="submit" variant="secondary" className="shrink-0">
        <Plus aria-hidden className="h-4 w-4" />
        Pôr na lista
      </Button>
    </form>
  );
}

/** Os minutos de cada um, pelas substituições. */
function minutesPlayed(starters: string[], changes: Change[]): Map<string, number> {
  const from = new Map(starters.map((key) => [key, 0]));
  for (const { on, minute } of changes) from.set(on, minute);
  const until = new Map(changes.filter((c) => c.off).map((c) => [c.off, c.minute]));
  return new Map([...from].map(([key, start]) => [key, Math.max(1, (until.get(key) ?? FULL_GAME) - start)]));
}

/** O lançamento de um jogo: quem começou, quem entrou e o que cada um fez. O site conta os minutos. */
export function GameSheet({
  fixtureId,
  goals,
  candidates,
  saved,
  editable,
}: {
  fixtureId: number;
  /** Gols do Belo no jogo, para conferir a conta. */
  goals: number;
  candidates: Candidate[];
  saved: (StatLine & { key: string; photo?: string })[] | null;
  editable: boolean;
}) {
  const [people, setPeople] = useState<Candidate[]>(() => {
    const listed = new Set(candidates.map((c) => c.key));
    const others = (saved ?? []).filter((l) => !listed.has(l.key));
    return [...candidates, ...others.map(({ key, id, name, photo }) => ({ key, id, name, photo }))];
  });
  const [step, setStep] = useState(saved ? 2 : 0);
  const [starters, setStarters] = useState<string[]>([]);
  const [changes, setChanges] = useState<Change[]>([]);
  /** Na correção de um jogo salvo, a lista vem pronta. */
  const [fixed, setFixed] = useState<string[] | null>(saved?.map((l) => l.key) ?? null);
  const [feats, setFeats] = useState<Record<string, Feats>>(() =>
    Object.fromEntries((saved ?? []).map((l) => [l.key, { goals: l.goals, assists: l.assists, yellow: l.yellow, red: l.red }])),
  );
  /** Minutos escritos à mão, que valem mais que a conta. */
  const [typed, setTyped] = useState<Record<string, number>>(() =>
    Object.fromEntries((saved ?? []).map((l) => [l.key, l.minutes])),
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  const byKey = new Map(people.map((p) => [p.key, p]));
  const person = (key: string) => byKey.get(key)!;
  const counted = minutesPlayed(starters, changes);
  const played = fixed ?? [...counted.keys()];
  const minutesOf = (key: string) => typed[key] ?? counted.get(key) ?? 0;
  const marked = played.reduce((sum, key) => sum + (feats[key]?.goals ?? 0), 0);

  function go(to: number) {
    setNotice(null);
    setStep(to);
    window.scrollTo({ top: 0 });
  }

  function addName(name: string, choose: (key: string) => void) {
    const key = normalize(name);
    if (!byKey.has(key)) setPeople((old) => [...old, { key, name }]);
    choose(key);
  }

  const toggleStarter = (key: string) => {
    setStarters((old) => (old.includes(key) ? old.filter((k) => k !== key) : old.length < 11 ? [...old, key] : old));
    // Quem passa a titular, ou deixa de ser, não pode continuar numa substituição antiga.
    setChanges((old) => old.filter((c) => c.on !== key).map((c) => (c.off === key ? { ...c, off: "" } : c)));
  };
  const toggleChange = (key: string) =>
    setChanges((old) =>
      old.some((c) => c.on === key)
        ? old.filter((c) => c.on !== key).map((c) => (c.off === key ? { ...c, off: "" } : c))
        : [...old, { on: key, off: "", minute: 60 }],
    );
  const editChange = (key: string, values: Partial<Change>) =>
    setChanges((old) => old.map((c) => (c.on === key ? { ...c, ...values } : c)));
  const addFeat = (key: string, stat: keyof Feats, by: number) =>
    setFeats((old) => {
      const now = old[key] ?? NO_FEATS;
      return { ...old, [key]: { ...now, [stat]: Math.max(0, now[stat] + by) } };
    });

  function save() {
    setNotice(null);
    const lines: StatLine[] = played.map((key) => ({
      ...(person(key).id && { id: person(key).id }),
      name: person(key).name,
      games: 1,
      minutes: minutesOf(key),
      ...(feats[key] ?? NO_FEATS),
    }));
    start(async () => {
      const result = await saveGame(fixtureId, lines).catch(() => ({
        ok: false as const,
        error: "Não deu para salvar. Confira a internet e tente de novo.",
      }));
      if (result.ok) setDone(true);
      else setNotice(result.error);
    });
  }

  if (done) return <Saved text="Os números deste jogo já entraram na soma. O ranking do site muda em alguns minutos." />;

  const missing = 11 - starters.length;
  const unclear = changes.find((c) => !c.off);

  return (
    <div className="pb-28">
      <ol className="mt-7 grid grid-cols-3 gap-2">
        {STEPS.map((label, i) => (
          <li key={label} aria-current={i === step ? "step" : undefined}>
            <span className={cn("block h-1.5", i <= step ? "bg-accent-deep" : "bg-line")} />
            <span className={cn("mt-2 block text-xs font-semibold sm:text-sm", i === step ? "text-ink" : "text-muted")}>
              {i + 1}. {label}
            </span>
          </li>
        ))}
      </ol>

      {step === 0 ? (
        <section className="mt-9">
          <h2 className="text-xl font-bold text-ink">Toque nos 11 que começaram jogando</h2>
          <FacePicker players={people} chosen={starters} onToggle={toggleStarter} full={missing === 0} />
          <AddName onAdd={(name) => addName(name, (key) => !starters.includes(key) && toggleStarter(key))} />
        </section>
      ) : step === 1 ? (
        <section className="mt-9">
          <h2 className="text-xl font-bold text-ink">Toque em quem entrou durante o jogo</h2>
          <p className="mt-1 text-ink-soft">Ninguém entrou? É só continuar. Os minutos o site conta sozinho.</p>
          {changes.length > 0 ? (
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {changes.map((change) => (
                <li key={change.on} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
                  <span className="flex min-w-0 flex-1 basis-[calc(100%-4rem)] items-center gap-3 font-semibold text-ink sm:basis-44">
                    <Face player={person(change.on)} size="h-11 w-11 text-sm" />
                    {person(change.on).name}
                  </span>
                  <button
                    type="button"
                    aria-label={`Tirar ${person(change.on).name}`}
                    onClick={() => toggleChange(change.on)}
                    className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-muted hover:text-accent sm:order-last"
                  >
                    <X aria-hidden className="h-4 w-4" />
                  </button>
                  <label className="flex flex-1 basis-52 items-center gap-2 text-sm text-ink-soft">
                    <span className="shrink-0">no lugar de</span>
                    <select
                      value={change.off}
                      onChange={(event) => editChange(change.on, { off: event.target.value })}
                      className="h-11 w-full min-w-0 border border-line bg-paper px-2 text-base text-ink"
                    >
                      <option value="">Escolha</option>
                      {[...starters, ...changes.map((c) => c.on)]
                        .filter((key) => key !== change.on && !changes.some((c) => c !== change && c.off === key))
                        .map((key) => (
                          <option key={key} value={key}>
                            {person(key).name}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label className="flex items-center gap-2 text-sm text-ink-soft">
                    aos
                    <Input
                      inputMode="numeric"
                      aria-label={`Minuto em que ${person(change.on).name} entrou`}
                      value={change.minute || ""}
                      onChange={(event) =>
                        editChange(change.on, {
                          minute: Math.min(FULL_GAME, Number(event.target.value.replace(/\D/g, "").slice(0, 2))),
                        })
                      }
                      className="h-11 w-16! text-center tabular-nums"
                    />
                    min
                  </label>
                </li>
              ))}
            </ul>
          ) : null}
          <FacePicker
            players={people.filter((p) => !starters.includes(p.key))}
            chosen={changes.map((c) => c.on)}
            onToggle={toggleChange}
            full={changes.length >= 6}
          />
          <AddName
            onAdd={(name) =>
              addName(name, (key) => !starters.includes(key) && !changes.some((c) => c.on === key) && toggleChange(key))
            }
          />
        </section>
      ) : (
        <section className="mt-9">
          <h2 className="text-xl font-bold text-ink">Toque no que cada um fez</h2>
          <p className="mt-1 text-ink-soft">
            Cada toque soma um. Passe é a assistência para o gol. Se alguém foi expulso, corrija os minutos dele.
          </p>
          <p
            role="status"
            className={cn("mt-4 border px-4 py-3 text-sm", marked > goals ? "border-accent text-ink" : "border-line text-ink-soft")}
          >
            <strong className="text-ink">
              {goals === 0 ? "O Belo não fez gol neste jogo." : `O Belo fez ${goals} ${goals === 1 ? "gol" : "gols"}.`}
            </strong>{" "}
            {marked > goals
              ? `Você marcou ${marked}: tem gol a mais.`
              : goals === 0
                ? ""
                : marked === goals
                  ? "Todos marcados."
                  : `Você marcou ${marked}. Se foi gol contra, pode deixar faltando.`}
          </p>
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {played.map((key) => (
              <li key={key} className="grid items-center gap-x-6 gap-y-3 py-4 lg:grid-cols-[minmax(0,1fr)_auto]">
                <span className="flex items-center gap-3">
                  <Face player={person(key)} size="h-12 w-12 text-sm" />
                  <span className="min-w-0 flex-1 font-semibold text-ink">{person(key).name}</span>
                  <label className="flex items-center gap-1.5 text-sm text-ink-soft">
                    <Input
                      inputMode="numeric"
                      aria-label={`Minutos de ${person(key).name}`}
                      value={minutesOf(key) || ""}
                      onChange={(event) =>
                        setTyped((old) => ({
                          ...old,
                          [key]: Math.min(130, Number(event.target.value.replace(/\D/g, "").slice(0, 3))),
                        }))
                      }
                      className="h-11 w-14! px-1! text-center tabular-nums"
                    />
                    min
                  </label>
                  {fixed ? (
                    <button
                      type="button"
                      aria-label={`Tirar ${person(key).name} do jogo`}
                      onClick={() => setFixed(fixed.filter((k) => k !== key))}
                      className="flex h-11 w-9 cursor-pointer items-center justify-center text-muted hover:text-accent"
                    >
                      <X aria-hidden className="h-4 w-4" />
                    </button>
                  ) : null}
                </span>
                <span className="grid grid-cols-4 gap-2 lg:w-[26rem]">
                  {FEATS.map(({ stat, label, max, icon }) => {
                    const n = feats[key]?.[stat] ?? 0;
                    return (
                      <span key={stat} className="flex flex-col">
                        <button
                          type="button"
                          disabled={n >= max}
                          aria-label={`${label} de ${person(key).name}: ${n}. Somar um`}
                          onClick={() => addFeat(key, stat, 1)}
                          className={cn(
                            "flex min-h-14 cursor-pointer flex-col items-center justify-center gap-1 border text-xs font-semibold transition active:scale-95 disabled:cursor-default",
                            n > 0 ? "border-white/70 bg-paper-muted text-ink" : "border-line text-muted hover:border-white/40",
                          )}
                        >
                          <span className="flex h-4 items-center gap-1.5 font-display text-base font-black">
                            {icon}
                            {n > 0 ? n : null}
                          </span>
                          {label}
                        </button>
                        {n > 0 ? (
                          <button
                            type="button"
                            aria-label={`Tirar ${label.toLowerCase()} de ${person(key).name}`}
                            onClick={() => addFeat(key, stat, -1)}
                            className="flex h-9 cursor-pointer items-center justify-center border border-t-0 border-line text-ink-soft hover:text-accent"
                          >
                            <Minus aria-hidden className="h-4 w-4" />
                          </button>
                        ) : null}
                      </span>
                    );
                  })}
                </span>
              </li>
            ))}
          </ul>
          {fixed ? (
            <AddName
              onAdd={(name) =>
                addName(name, (key) => {
                  if (!fixed.includes(key)) setFixed([...fixed, key]);
                })
              }
            />
          ) : null}
        </section>
      )}

      {notice ? (
        <p role="alert" className="mt-5 border border-accent/40 bg-accent-soft px-4 py-3 text-sm font-medium text-ink">
          {notice}
        </p>
      ) : null}

      {/* A barra fica no pé da tela: o botão está sempre à mão, mesmo com a lista comprida. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:px-6">
          {step > 0 && !fixed ? (
            <Button type="button" variant="ghost" onClick={() => go(step - 1)} className="py-3">
              <ArrowLeft aria-hidden className="h-4 w-4" />
              Voltar
            </Button>
          ) : (
            <span className="text-sm text-ink-soft">
              {step === 0 ? <strong className="text-lg text-ink">{starters.length} de 11</strong> : null}
            </span>
          )}
          {step === 0 ? (
            <Button type="button" disabled={missing > 0} onClick={() => go(1)} className="px-6 py-3">
              {missing > 0 ? `${missing === 1 ? "Falta" : "Faltam"} ${missing}` : "Continuar"}
              {missing > 0 ? null : <ArrowRight aria-hidden className="h-4 w-4" />}
            </Button>
          ) : step === 1 ? (
            <Button
              type="button"
              onClick={() => {
                if (unclear) setNotice(`Escolha quem saiu para ${person(unclear.on).name} entrar.`);
                else go(2);
              }}
              className="px-6 py-3"
            >
              Continuar
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="button" disabled={!editable || pending || played.length === 0} onClick={save} className="px-6 py-3">
              {pending ? "Salvando…" : "Salvar no site"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
