"use client";

import { useId, useState, useTransition } from "react";
import { Check, Loader2 } from "lucide-react";
import { deletePlayer, setPlayerHere, updatePlayer } from "@/app/admin/elenco/actions";
import { PhotoPicker } from "@/components/admin/elenco/PhotoPicker";
import { PlayerFields, shirtDigits, shirtNumber, type PlayerDraft } from "@/components/admin/elenco/PlayerFields";
import type { Save } from "@/components/admin/elenco/SquadManager";
import { Button } from "@/components/ui/Button";
import type { PanelPlayer } from "@/lib/elenco/shared";
import { POSITION_LABEL } from "@/lib/football/lineup";
import { cn } from "@/lib/cn";

/** A caixinha da camisa: escreveu e saiu dela, está salvo. Enter pula para a próxima. */
function ShirtInput({ player, disabled, save }: { player: PanelPlayer; disabled: boolean; save: Save }) {
  const saved = player.shirtNumber ? String(player.shirtNumber) : "";
  /** O que foi digitado e ainda não está salvo; null = vale o que está salvo. */
  const [draft, setDraft] = useState<string | null>(null);
  const [status, setStatus] = useState<"salvando" | "salvo" | null>(null);

  async function commit() {
    if (draft === null) return;
    if (draft === saved) {
      setDraft(null);
      return;
    }
    setStatus("salvando");
    const number = shirtNumber(draft);
    const done = await save(
      updatePlayer(player.id, { shirtNumber: number }),
      number === null ? `${player.name} ficou sem número.` : `Camisa ${number}: ${player.name}.`,
    );
    setStatus(done ? "salvo" : null);
    if (!done) return;
    setDraft(null);
    setTimeout(() => setStatus((now) => (now === "salvo" ? null : now)), 2000);
  }

  return (
    <span className="relative shrink-0">
      <input
        aria-label={`Camisa de ${player.name}`}
        data-shirt
        inputMode="numeric"
        autoComplete="off"
        placeholder="Nº"
        disabled={disabled}
        value={draft ?? saved}
        onChange={(event) => setDraft(shirtDigits(event.target.value))}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          const boxes = [...document.querySelectorAll<HTMLInputElement>("[data-shirt]")];
          (boxes[boxes.indexOf(event.currentTarget) + 1] ?? event.currentTarget).focus();
          if (boxes.at(-1) === event.currentTarget) event.currentTarget.blur();
        }}
        className="h-11 w-14 rounded-sm border border-line bg-paper text-center font-display text-base font-bold tabular-nums text-ink placeholder:font-normal placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent-soft disabled:opacity-60"
      />
      {status ? (
        <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-paper">
          {status === "salvando" ? (
            <Loader2 aria-hidden className="h-3 w-3 animate-spin" />
          ) : (
            <Check aria-hidden className="h-3 w-3" />
          )}
        </span>
      ) : null}
    </span>
  );
}

/** Um jogador do elenco: foto, nome e camisa à mão; o resto abre em "Editar". */
export function PlayerRow({
  player,
  sameShirt,
  editing,
  onEdit,
  editable,
  save,
  onError,
}: {
  player: PanelPlayer;
  /** Quem mais está com a mesma camisa. */
  sameShirt: string[];
  editing: boolean;
  onEdit: (open: boolean) => void;
  editable: boolean;
  save: Save;
  onError: (message: string) => void;
}) {
  const ids = useId();
  const [draft, setDraft] = useState<PlayerDraft | null>(null);
  const [pending, start] = useTransition();
  const fields = draft ?? {
    name: player.name,
    position: player.position,
    shirt: player.shirtNumber ? String(player.shirtNumber) : "",
  };

  function close() {
    setDraft(null);
    onEdit(false);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const { name, position, shirt } = fields;
    if (!position) return;
    start(async () => {
      const changes = { name, position, shirtNumber: shirtNumber(shirt) };
      if (await save(updatePlayer(player.id, changes), `Dados de ${name.trim()} salvos.`)) close();
    });
  }

  return (
    <li className={cn("py-3", editing && "-mx-3 border border-line bg-paper px-3 sm:-mx-4 sm:px-4")}>
      <div className="flex items-center gap-3">
        <PhotoPicker
          name={player.name}
          photoUrl={player.photoUrl}
          disabled={!editable}
          onError={onError}
          onPhoto={async (photoUrl) => {
            const result = await save(updatePlayer(player.id, { photoUrl }), `Foto de ${player.name} salva.`);
            return result ? null : "Não deu para salvar a foto. Tente de novo.";
          }}
        />
        <div className="min-w-0 flex-1">
          <p className="font-display font-bold leading-tight text-ink [overflow-wrap:anywhere]">{player.name}</p>
          {player.viaMercado ? <p className="mt-0.5 text-xs text-muted">Veio pelo Mercado da Bola</p> : null}
          {sameShirt.length > 0 ? (
            <p className="mt-0.5 text-xs text-accent">
              Camisa {player.shirtNumber} também é de {sameShirt.join(" e ")}
            </p>
          ) : null}
        </div>
        {editing ? null : <ShirtInput player={player} disabled={!editable} save={save} />}
        <button
          type="button"
          disabled={!editable || pending}
          aria-expanded={editing}
          aria-controls={`${ids}-form`}
          aria-label={editing ? `Fechar a edição de ${player.name}` : `Editar ${player.name}`}
          onClick={() => (editing ? close() : onEdit(true))}
          className="h-11 shrink-0 cursor-pointer rounded-sm px-1.5 text-sm font-medium text-ink-soft hover:text-accent disabled:cursor-default disabled:opacity-50 sm:px-3"
        >
          {editing ? "Fechar" : "Editar"}
        </button>
      </div>

      {editing ? (
        <form id={`${ids}-form`} onSubmit={submit} className="mt-4 border-t border-line pt-4">
          <PlayerFields draft={fields} onChange={setDraft} />
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
            <Button type="submit" disabled={pending} className="px-6 py-3">
              {pending ? "Salvando…" : "Salvar"}
            </Button>
            {player.photoUrl ? (
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    await save(updatePlayer(player.id, { photoUrl: null }), `${player.name} ficou sem foto.`);
                  })
                }
                className="h-11 cursor-pointer text-sm text-ink-soft hover:text-accent"
              >
                Tirar a foto
              </button>
            ) : null}
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const left = `${player.name} saiu do elenco. Dá para colocar de volta no fim da página.`;
                  if (await save(setPlayerHere(player.id, false), left)) close();
                })
              }
              className="ml-auto h-11 cursor-pointer text-sm font-medium text-accent hover:underline"
            >
              Tirar do elenco
            </button>
          </div>
        </form>
      ) : null}
    </li>
  );
}

/** Quem já não está no elenco: volta com um toque. */
export function GoneRow({ player, editable, save }: { player: PanelPlayer; editable: boolean; save: Save }) {
  const [pending, start] = useTransition();

  function erase() {
    const warning = `Apagar ${player.name} de vez? Use só para nome que entrou por engano: a escalação que a torcida já montou com esse jogador deixa de abrir.`;
    if (!window.confirm(warning)) return;
    start(async () => {
      await save(deletePlayer(player.id), `${player.name}: nome apagado.`);
    });
  }

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
      <div className="min-w-0 flex-1 basis-40">
        <p className="font-display font-bold leading-tight text-ink">{player.name}</p>
        <p className="mt-0.5 text-xs text-muted">
          {POSITION_LABEL[player.position]}
          {player.viaMercado ? " · movimentação no Mercado da Bola" : null}
        </p>
      </div>
      {/* Quem tem movimentação voltaria sozinho à lista: esse se apaga no Mercado. */}
      {player.viaMercado ? null : (
        <button
          type="button"
          disabled={!editable || pending}
          onClick={erase}
          aria-label={`Apagar ${player.name} de vez`}
          className="h-11 cursor-pointer px-2 text-sm text-muted hover:text-accent disabled:opacity-50"
        >
          Apagar
        </button>
      )}
      <Button
        type="button"
        variant="secondary"
        disabled={!editable || pending}
        onClick={() =>
          start(async () => {
            await save(setPlayerHere(player.id, true), `${player.name} voltou ao elenco.`);
          })
        }
        aria-label={`Colocar de volta no elenco: ${player.name}`}
      >
        {pending ? "Um momento…" : "Colocar de volta"}
      </Button>
    </li>
  );
}
