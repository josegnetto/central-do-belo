"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Camera, Loader2, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FallbackImage } from "@/components/ui/FallbackImage";
import {
  MAX_ZOOM,
  clampCrop,
  cropPhoto,
  openPhoto,
  photoInCircles,
  startCrop,
  uploadPhoto,
  zoomCrop,
} from "@/lib/elenco/photo";
import { playerPhoto } from "@/lib/elenco/shared";
import { cn } from "@/lib/cn";

const UPLOAD_FAILED = "Não deu para enviar a foto. Confira a internet e tente de novo.";

interface Point {
  x: number;
  y: number;
}

/** Janela que ajusta a foto no círculo: arrasta com o dedo, aproxima com dois dedos ou na barra. */
function CropDialog({
  photo,
  name,
  onCancel,
  onSave,
}: {
  photo: HTMLImageElement;
  name: string;
  onCancel: () => void;
  /** Guarda o recorte; devolve o que deu errado ou null. */
  onSave: (blob: Blob) => Promise<string | null>;
}) {
  const ids = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const circle = useRef<HTMLDivElement>(null);
  const fingers = useRef(new Map<number, Point>());
  const size = { width: photo.naturalWidth, height: photo.naturalHeight };
  const [crop, setCrop] = useState(() => startCrop(size));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  function moveFinger(event: React.PointerEvent) {
    const before = fingers.current.get(event.pointerId);
    if (!before || !circle.current) return;
    const now = { x: event.clientX, y: event.clientY };
    const other = [...fingers.current].find(([id]) => id !== event.pointerId)?.[1];
    fingers.current.set(event.pointerId, now);
    const box = circle.current.getBoundingClientRect();

    if (!other) {
      const [dx, dy] = [(now.x - before.x) / box.width, (now.y - before.y) / box.width];
      setCrop((old) => clampCrop(size, { ...old, x: old.x + dx, y: old.y + dy }));
      return;
    }
    // Dois dedos: a foto acompanha o meio deles e aproxima conforme se afastam.
    const middle = (finger: Point) => ({
      x: ((finger.x + other.x) / 2 - box.left) / box.width - 0.5,
      y: ((finger.y + other.y) / 2 - box.top) / box.width - 0.5,
    });
    const gap = (finger: Point) => Math.max(1, Math.hypot(finger.x - other.x, finger.y - other.y));
    const [from, to, spread] = [middle(before), middle(now), gap(now) / gap(before)];
    setCrop((old) =>
      zoomCrop(size, { ...old, x: old.x + to.x - from.x, y: old.y + to.y - from.y }, old.zoom * spread, to),
    );
  }

  function moveByKey(event: React.KeyboardEvent) {
    const step: Record<string, [number, number]> = {
      ArrowLeft: [-0.03, 0],
      ArrowRight: [0.03, 0],
      ArrowUp: [0, -0.03],
      ArrowDown: [0, 0.03],
    };
    if (!step[event.key]) return;
    event.preventDefault();
    const [dx, dy] = step[event.key];
    setCrop((old) => clampCrop(size, { ...old, x: old.x + dx, y: old.y + dy }));
  }

  async function save() {
    setSaving(true);
    setError(null);
    const blob = await cropPhoto(photo, crop);
    const problem = blob ? await onSave(blob) : "Este navegador não conseguiu recortar a foto. Tente em outro.";
    if (!problem) return;
    setError(problem);
    setSaving(false);
  }

  const { w, h } = photoInCircles(size, crop.zoom);
  const percent = (value: number) => `${value * 100}%`;

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${ids}-title`}
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) onCancel();
      }}
      className="m-auto w-[min(24rem,calc(100vw-2rem))] border border-line bg-paper p-5 text-ink backdrop:bg-black/80"
    >
      <h2 id={`${ids}-title`} className="text-lg font-bold">
        {name ? `Foto de ${name}` : "Foto do jogador"}
      </h2>
      <p className="mt-1 text-sm text-ink-soft">Arraste e aproxime até o rosto ficar no círculo.</p>

      <div
        ref={circle}
        role="group"
        tabIndex={0}
        aria-label="Foto no círculo. Arraste ou use as setas do teclado para mover."
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        }}
        onPointerMove={moveFinger}
        onPointerUp={(event) => fingers.current.delete(event.pointerId)}
        onPointerCancel={(event) => fingers.current.delete(event.pointerId)}
        onKeyDown={moveByKey}
        className="relative mx-auto mt-5 aspect-square w-full max-w-72 cursor-grab touch-none select-none overflow-hidden rounded-full bg-paper-muted ring-2 ring-white/80 active:cursor-grabbing"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.src}
          alt=""
          draggable={false}
          className="pointer-events-none absolute max-w-none"
          style={{
            width: percent(w),
            height: percent(h),
            left: percent(0.5 + crop.x - w / 2),
            top: percent(0.5 + crop.y - h / 2),
          }}
        />
      </div>

      <div className="mt-5 flex items-center gap-3 text-ink-soft">
        <Minus aria-hidden className="h-4 w-4 shrink-0" />
        <input
          type="range"
          aria-label="Aproximar a foto"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={crop.zoom}
          onChange={(event) => {
            const zoom = Number(event.target.value);
            setCrop((old) => zoomCrop(size, old, zoom));
          }}
          className="h-10 w-full accent-[var(--color-accent)]"
        />
        <Plus aria-hidden className="h-4 w-4 shrink-0" />
      </div>

      {error ? (
        <p role="alert" className="mt-2 text-sm text-accent">
          {error}
        </p>
      ) : null}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={saving} className="py-3">
          Cancelar
        </Button>
        <Button type="button" onClick={save} disabled={saving} className="py-3">
          {saving ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : null}
          {saving ? "Enviando…" : "Usar esta foto"}
        </Button>
      </div>
    </dialog>
  );
}

/**
 * O círculo da foto. Tocar nele abre a galeria (ou os arquivos, no computador),
 * depois o ajuste, e a foto já sobe.
 */
export function PhotoPicker({
  name,
  photoUrl,
  disabled,
  onPhoto,
  onError,
}: {
  name: string;
  photoUrl: string | null;
  disabled?: boolean;
  /** Recebe o endereço da foto enviada; devolve o que deu errado ou null. */
  onPhoto: (url: string) => Promise<string | null>;
  onError: (message: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const src = playerPhoto(photoUrl);
  const camera = <Camera aria-hidden className="h-5 w-5" />;

  async function choose(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const opened = await openPhoto(file);
    if (opened) setPhoto(opened);
    else onError("Essa foto não abriu. Escolha uma em JPG ou PNG, ou tire um print dela.");
  }

  function close() {
    if (photo) URL.revokeObjectURL(photo.src);
    setPhoto(null);
  }

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => input.current?.click()}
        aria-label={`${src ? "Trocar" : "Pôr"} a foto${name ? ` de ${name}` : ""}`}
        className={cn(
          "relative h-14 w-14 shrink-0 cursor-pointer rounded-full transition-colors disabled:cursor-default",
          src
            ? "ring-2 ring-white/80 enabled:hover:ring-accent"
            : "flex items-center justify-center border-2 border-dashed border-white/40 text-ink-soft enabled:hover:border-accent enabled:hover:text-accent disabled:opacity-50",
        )}
      >
        {src ? (
          <>
            <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-paper-muted text-ink-soft">
              <FallbackImage src={src} px={56} className="h-full w-full object-cover" fallback={camera} />
            </span>
            <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-paper">
              <Camera aria-hidden className="h-3 w-3" />
            </span>
          </>
        ) : (
          camera
        )}
      </button>
      {/* Sem HEIC na lista, o iPhone já entrega a foto em JPG. */}
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        tabIndex={-1}
        aria-hidden
        className="hidden"
        onChange={choose}
      />
      {photo ? (
        <CropDialog
          photo={photo}
          name={name}
          onCancel={close}
          onSave={async (blob) => {
            const url = await uploadPhoto(blob).catch(() => null);
            const problem = url ? await onPhoto(url) : UPLOAD_FAILED;
            if (!problem) close();
            return problem;
          }}
        />
      ) : null}
    </>
  );
}
