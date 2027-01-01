"use client";

import { useId } from "react";
import { Input } from "@/components/ui/Input";
import { NAME_MAX } from "@/lib/elenco/shared";
import { POSITION_LABEL, POSITION_ORDER, type PlayerPosition } from "@/lib/football/lineup";

export interface PlayerDraft {
  name: string;
  position: PlayerPosition | "";
  shirt: string;
}

/** Só os algarismos: o teclado do celular às vezes deixa passar ponto e vírgula. */
export const shirtDigits = (text: string) => text.replace(/\D/g, "").slice(0, 2);
export const shirtNumber = (text: string) => (text === "" ? null : Number(text));

/** Nome, posição e camisa: os mesmos campos para adicionar e para editar. */
export function PlayerFields({
  draft,
  onChange,
  nameRef,
}: {
  draft: PlayerDraft;
  onChange: (draft: PlayerDraft) => void;
  nameRef?: React.Ref<HTMLInputElement>;
}) {
  const ids = useId();
  const label = "mb-1.5 block text-sm font-medium text-ink-soft";
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[minmax(0,1fr)_5rem] gap-3">
        <div>
          <label htmlFor={`${ids}-name`} className={label}>
            Nome
          </label>
          <Input
            ref={nameRef}
            id={`${ids}-name`}
            value={draft.name}
            onChange={(event) => onChange({ ...draft, name: event.target.value })}
            placeholder="Como a torcida conhece"
            maxLength={NAME_MAX}
            autoComplete="off"
            autoCapitalize="words"
            required
            className="py-3 text-base!"
          />
        </div>
        <div>
          <label htmlFor={`${ids}-shirt`} className={label}>
            Camisa
          </label>
          <Input
            id={`${ids}-shirt`}
            value={draft.shirt}
            onChange={(event) => onChange({ ...draft, shirt: shirtDigits(event.target.value) })}
            placeholder="Nº"
            inputMode="numeric"
            autoComplete="off"
            className="py-3 text-center text-base!"
          />
        </div>
      </div>

      <fieldset>
        <legend className={label}>Posição</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {POSITION_ORDER.map((position) => (
            <label key={position} className="cursor-pointer">
              <input
                type="radio"
                name={`${ids}-position`}
                checked={draft.position === position}
                onChange={() => onChange({ ...draft, position })}
                className="peer sr-only"
              />
              <span className="flex h-11 items-center justify-center rounded-sm border border-line text-sm text-ink-soft transition-colors hover:border-ink peer-checked:border-accent-deep peer-checked:bg-accent-deep peer-checked:font-semibold peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                {POSITION_LABEL[position]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
