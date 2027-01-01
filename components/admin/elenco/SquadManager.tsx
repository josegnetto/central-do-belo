"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { UserPlus } from "lucide-react";
import { addDepartedPhoto, type SquadActionResult } from "@/app/admin/elenco/actions";
import { AddPlayer } from "@/components/admin/elenco/AddPlayer";
import { PhotoPicker } from "@/components/admin/elenco/PhotoPicker";
import { GoneRow, PlayerRow } from "@/components/admin/elenco/PlayerRow";
import { Button } from "@/components/ui/Button";
import type { PanelPlayer } from "@/lib/elenco/shared";
import { POSITION_PLURAL, type PlayerPosition } from "@/lib/football/lineup";
import { cn } from "@/lib/cn";

/** Espera a gravação e avisa no pé da tela. Devolve se deu certo. */
export type Save = (action: Promise<SquadActionResult>, done: string) => Promise<boolean>;

/** No computador, defesa de um lado e meio e ataque do outro; no celular, em seguida. */
const COLUMNS: PlayerPosition[][] = [
  ["GOL", "LAT", "ZAG"],
  ["VOL", "MEI", "ATA"],
];

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function summary(squad: PanelPlayer[]): string {
  const photos = squad.filter((p) => !p.photoUrl).length;
  const shirts = squad.filter((p) => !p.shirtNumber).length;
  const missing = [
    photos > 0 && count(photos, "foto", "fotos"),
    shirts > 0 && count(shirts, "camisa", "camisas"),
  ].filter(Boolean);
  if (missing.length === 0) return "Todos com foto e camisa.";
  return `${photos + shirts === 1 ? "Falta" : "Faltam"} ${missing.join(" e ")}.`;
}

/** A página "Elenco": quem está no Belo, por posição, com a foto e a camisa à mão. */
export function SquadManager({
  players,
  unlisted,
  editable,
}: {
  players: PanelPlayer[];
  /** Saíram pelo Mercado e não estão em nenhuma lista daqui. */
  unlisted: { name: string; position: PlayerPosition }[];
  editable: boolean;
}) {
  const addButton = useRef<HTMLButtonElement>(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ text: string; failed: boolean } | null>(null);
  const squad = players.filter((p) => p.here);
  const gone = players.filter((p) => !p.here);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), notice.failed ? 9000 : 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  const onError = useCallback((text: string) => setNotice({ text, failed: true }), []);
  const save: Save = useCallback(async (action, done) => {
    const result = await action.catch(
      (): SquadActionResult => ({ ok: false, error: "Não deu para salvar. Confira a internet e tente de novo." }),
    );
    setNotice(result.ok ? { text: done, failed: false } : { text: result.error, failed: true });
    return result.ok;
  }, []);

  return (
    <div className="pb-16">
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
        <p className="text-ink-soft">
          <span className="font-display text-lg font-bold text-ink">{count(squad.length, "jogador", "jogadores")}</span>
          {squad.length > 0 ? <span className="block text-sm sm:ml-3 sm:inline">{summary(squad)}</span> : null}
        </p>
        {adding ? null : (
          <Button
            ref={addButton}
            type="button"
            onClick={() => {
              setNotice(null);
              setAdding(true);
            }}
            disabled={!editable}
            className="w-full px-5 py-3 sm:w-auto"
          >
            <UserPlus aria-hidden className="h-4 w-4" />
            Adicionar jogador
          </Button>
        )}
      </div>

      {adding ? (
        <AddPlayer
          save={save}
          onError={onError}
          onClose={() => {
            setAdding(false);
            requestAnimationFrame(() => addButton.current?.focus());
          }}
        />
      ) : null}

      {editable && unlisted.length > 0 ? (
        <section className="mt-6 border border-line p-4 sm:p-6">
          <h2 className="text-lg font-bold text-ink">Quem saiu e está sem foto no Mercado</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Toque no círculo para pôr a foto. Ela aparece no Mercado da Bola; o jogador continua fora do elenco.
          </p>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {unlisted.map(({ name, position }) => (
              <li key={name} className="flex items-center gap-3">
                <PhotoPicker
                  name={name}
                  photoUrl={null}
                  onError={onError}
                  onPhoto={async (photoUrl) => {
                    await save(addDepartedPhoto({ name, position, shirtNumber: null, photoUrl }), `Foto de ${name} salva.`);
                    return null;
                  }}
                />
                <span className="font-semibold text-ink">{name}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-8 grid gap-x-16 gap-y-10 lg:grid-cols-2">
        {COLUMNS.map((positions) => (
          <div key={positions[0]} className="flex min-w-0 flex-col gap-10">
            {positions.map((position) => {
              const list = squad.filter((p) => p.position === position);
              return (
                <section key={position}>
                  <h2 className="flex items-baseline gap-2 text-lg font-bold text-ink">
                    {POSITION_PLURAL[position]}
                    <span className="font-sans text-sm font-normal text-muted">{list.length}</span>
                  </h2>
                  {list.length > 0 ? (
                    <ul className="mt-2 divide-y divide-line border-t border-line">
                      {list.map((player) => (
                        <PlayerRow
                          key={player.id}
                          player={player}
                          sameShirt={squad
                            .filter((p) => p.id !== player.id && p.shirtNumber && p.shirtNumber === player.shirtNumber)
                            .map((p) => p.name)}
                          editing={editing === player.id}
                          onEdit={(open) => {
                            if (open) setNotice(null);
                            setEditing(open ? player.id : null);
                          }}
                          editable={editable}
                          save={save}
                          onError={onError}
                        />
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 border-t border-line py-4 text-sm text-muted">Ninguém nesta posição ainda.</p>
                  )}
                </section>
              );
            })}
          </div>
        ))}
      </div>

      {gone.length > 0 ? (
        <details className="group mt-12 border-t border-line pt-4">
          <summary className="cursor-pointer py-2 font-display font-bold text-ink">
            Fora do elenco <span className="font-sans text-sm font-normal text-muted">{gone.length}</span>
          </summary>
          <ul className="mt-2 divide-y divide-line lg:max-w-2xl">
            {gone.map((player) => (
              <GoneRow key={player.id} player={player} editable={editable} save={save} />
            ))}
          </ul>
        </details>
      ) : null}

      {/* O aviso fica no pé da tela: quem está no fim da lista também precisa ver que salvou. */}
      <div
        role="status"
        className={cn(
          "pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-5 transition duration-300",
          notice ? "opacity-100" : "translate-y-3 opacity-0",
        )}
      >
        {notice ? (
          <p
            className={cn(
              "max-w-md rounded-sm px-5 py-3 text-center text-sm font-medium shadow-[0_12px_40px_rgba(0,0,0,0.6)]",
              notice.failed ? "bg-accent-deep text-white" : "bg-ink text-paper",
            )}
          >
            {notice.text}
          </p>
        ) : null}
      </div>
    </div>
  );
}
