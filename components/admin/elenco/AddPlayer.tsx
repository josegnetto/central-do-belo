"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { addPlayer } from "@/app/admin/elenco/actions";
import { PhotoPicker } from "@/components/admin/elenco/PhotoPicker";
import { PlayerFields, shirtNumber, type PlayerDraft } from "@/components/admin/elenco/PlayerFields";
import type { Save } from "@/components/admin/elenco/SquadManager";
import { Button } from "@/components/ui/Button";

/**
 * Cadastro de um jogador. Depois de adicionar, a janela fica aberta na mesma
 * posição, pronta para o próximo nome.
 */
export function AddPlayer({
  save,
  onError,
  onClose,
}: {
  save: Save;
  onError: (message: string) => void;
  onClose: () => void;
}) {
  const nameInput = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<PlayerDraft>({ name: "", position: "", shirt: "" });
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => nameInput.current?.focus(), []);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const { name, position, shirt } = draft;
    if (!position) {
      onError("Escolha a posição do jogador.");
      return;
    }
    start(async () => {
      const player = { name, position, shirtNumber: shirtNumber(shirt), photoUrl };
      if (!(await save(addPlayer(player), `${name.trim()} está no elenco.`))) return;
      setDraft({ name: "", position, shirt: "" });
      setPhotoUrl(null);
      nameInput.current?.focus();
    });
  }

  return (
    <form
      onSubmit={submit}
      aria-label="Adicionar jogador"
      className="mt-6 border border-accent/60 bg-paper p-4 sm:p-6"
    >
      <h2 className="text-lg font-bold text-ink">Novo jogador</h2>
      <div className="mt-4 flex flex-col gap-5">
        <PlayerFields draft={draft} onChange={setDraft} nameRef={nameInput} />
        <div className="flex items-center gap-3">
          <PhotoPicker
            name={draft.name.trim()}
            photoUrl={photoUrl}
            onError={onError}
            onPhoto={async (url) => {
              setPhotoUrl(url);
              return null;
            }}
          />
          <p className="text-sm text-ink-soft">
            {photoUrl ? "Foto pronta." : "Toque no círculo para pôr a foto. Pode ficar para depois."}
          </p>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending} className="px-6 py-3">
          {pending ? "Salvando…" : "Adicionar ao elenco"}
        </Button>
        <Button type="button" variant="ghost" onClick={onClose} disabled={pending} className="py-3">
          Fechar
        </Button>
      </div>
    </form>
  );
}
