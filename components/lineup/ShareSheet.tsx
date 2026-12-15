"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Download, ImagePlus, Link2, Loader2, Share2, X } from "lucide-react";
import {
  FacebookIcon,
  InstagramIcon,
  TelegramIcon,
  WhatsAppIcon,
  XIcon,
} from "@/components/icons/BrandIcons";
import { FORMATIONS, type Picks, type SquadPlayer } from "@/lib/football/lineup";
import { computeInsights, type CrowdSnapshot } from "@/lib/football/insights";
import { encodeLineup } from "@/lib/football/share-code";
import { downloadBlob } from "@/components/lineup/lineup-art";
import {
  TEMPLATES,
  renderShareCard,
  type CardData,
  type CardStat,
  type CardTemplate,
} from "@/components/lineup/share-cards";
import { cn } from "@/lib/cn";

const LINE_TAG = { gol: "GOL", defesa: "DEF", meio: "MEI", ataque: "ATA" } as const;

function pct(n: number) {
  return `${Math.round(n * 100)}%`;
}

type Photo = CanvasImageSource & { width: number; height: number };

async function readPhoto(file: File): Promise<Photo> {
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // Alguns navegadores não aceitam a opção; cai para o <img>.
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Foto inválida"));
    img.src = url;
  });
}

/**
 * Janela de compartilhar a escalação. Para WhatsApp, X, Facebook e Telegram
 * vai um link (/e/...) que, colado na conversa, aparece com a imagem do time.
 * Para o Instagram, que não aceita link, vai a imagem pronta para o story.
 */
export function ShareSheet({
  open,
  onClose,
  fixtureId,
  matchLine,
  details,
  formation,
  picks,
  captain,
  squad,
}: {
  open: boolean;
  onClose: () => void;
  fixtureId: number;
  matchLine: string;
  details: string;
  formation: string;
  picks: Picks;
  captain: number | null;
  squad: SquadPlayer[];
}) {
  const [template, setTemplate] = useState<CardTemplate>("campo");
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [crowd, setCrowd] = useState<CrowdSnapshot | null>(null);
  const [preview, setPreview] = useState<{ url: string; blob: Blob; key: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const crowdRequested = useRef(false);

  const byId = useMemo(() => new Map(squad.map((p) => [p.id, p])), [squad]);

  // Soma da torcida para a "sintonia" e a "escolha ousada". Sem ela o cartão
  // sai do mesmo jeito, só sem esses dois números.
  useEffect(() => {
    if (!open || crowdRequested.current) return;
    crowdRequested.current = true;
    fetch(`/api/escalacao/torcida?jogo=${fixtureId}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data: CrowdSnapshot | null) => {
        if (data && data.total > 0) setCrowd(data);
      })
      .catch(() => {});
  }, [open, fixtureId]);

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    const code = encodeLineup({ fixtureId, formation, picks, captain });
    return `${window.location.origin}/e/${code}`;
  }, [fixtureId, formation, picks, captain]);
  const shareText = `Minha escalação do Belo para ${matchLine}. E a sua?`;

  const card = useMemo<CardData>(() => {
    const slots = FORMATIONS[formation].slots;
    const insights = computeInsights(formation, picks, crowd);
    const name = (id: number) => byId.get(id)?.name ?? "";

    const stats: CardStat[] = [
      { label: "Formação", value: formation, sub: `Perfil ${insights.profile.toLowerCase()}` },
    ];
    if (insights.sintonia !== null) {
      const same = Math.round(insights.sintonia * 11);
      stats.push({ label: "Sintonia com a torcida", value: pct(insights.sintonia), sub: `${same} de 11 iguais à torcida` });
    }
    stats.push(
      captain !== null
        ? { label: "Capitão", value: name(captain), sub: "Leva a braçadeira" }
        : { label: "Capitão", value: "Sem capitão", sub: "Toque num jogador para escolher" },
    );
    if (insights.boldPick) {
      stats.push({
        label: "Escolha ousada",
        value: name(insights.boldPick.playerId),
        sub: `Só ${pct(insights.boldPick.rate)} escalaram`,
      });
    }

    const order = ["gol", "defesa", "meio", "ataque"] as const;
    const lines = order
      .map((line) => ({
        label: LINE_TAG[line],
        names: [...slots]
          .filter((slot) => slot.line === line)
          .sort((a, b) => b.y - a.y || a.x - b.x)
          .map((slot) => {
            const id = picks[slot.id];
            return id === captain ? `${name(id)} (C)` : name(id);
          }),
      }))
      .filter((line) => line.names.length > 0);

    return {
      matchLine,
      details,
      formation,
      profile: insights.profile,
      players: slots.map((slot) => {
        const player = byId.get(picks[slot.id])!;
        return { x: slot.x, y: slot.y, name: player.name, number: player.number, captain: player.id === captain };
      }),
      lines,
      stats,
      hero:
        insights.sintonia !== null
          ? { value: pct(insights.sintonia), label: "de sintonia com a torcida do Belo" }
          : { value: "11", label: "titulares escolhidos por você" },
      photo: photo ?? undefined,
    };
  }, [formation, picks, captain, crowd, byId, matchLine, details, photo]);

  // Gera a prévia sempre que o modelo ou os dados mudam.
  const renderKey = `${template}|${JSON.stringify(card.stats)}|${photo ? "foto" : ""}|${formation}|${JSON.stringify(picks)}|${captain}`;
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    renderShareCard(template, card).then((blob) => {
      if (cancelled) return;
      setPreview((old) => {
        if (old) URL.revokeObjectURL(old.url);
        return { url: URL.createObjectURL(blob), blob, key: renderKey };
      });
    });
    return () => {
      cancelled = true;
    };
    // renderKey resume template e card; card muda de referência a cada foto/voto.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, renderKey]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const ready = preview !== null && preview.key === renderKey;
  const filename = `minha-escalacao-cdb-${template}.png`;

  function file() {
    return new File([preview!.blob], filename, { type: "image/png" });
  }

  function canShareFile() {
    return ready && typeof navigator.canShare === "function" && navigator.canShare({ files: [file()] });
  }

  async function shareInstagram() {
    if (!ready) return;
    if (canShareFile()) {
      try {
        await navigator.share({ files: [file()] });
        return;
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
      }
    }
    downloadBlob(preview!.blob, filename);
    setNotice("Imagem salva. No Instagram, crie um story e escolha a imagem na galeria.");
  }

  async function shareMore() {
    if (!ready) return;
    try {
      if (canShareFile()) await navigator.share({ files: [file()], text: `${shareText} ${shareUrl}` });
      else if (typeof navigator.share === "function") await navigator.share({ text: shareText, url: shareUrl });
    } catch {
      // Cancelado pelo torcedor.
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setNotice(shareUrl);
    }
  }

  function openIntent(url: string) {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const enc = encodeURIComponent;
  const networks = [
    { label: "Instagram", icon: InstagramIcon, onClick: shareInstagram, tone: "bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af]" },
    { label: "WhatsApp", icon: WhatsAppIcon, onClick: () => openIntent(`https://wa.me/?text=${enc(`${shareText} ${shareUrl}`)}`), tone: "bg-[#25d366]" },
    { label: "X", icon: XIcon, onClick: () => openIntent(`https://x.com/intent/post?text=${enc(shareText)}&url=${enc(shareUrl)}`), tone: "bg-black ring-1 ring-white/25" },
    { label: "Facebook", icon: FacebookIcon, onClick: () => openIntent(`https://www.facebook.com/sharer/sharer.php?u=${enc(shareUrl)}`), tone: "bg-[#1877f2]" },
    { label: "Telegram", icon: TelegramIcon, onClick: () => openIntent(`https://t.me/share/url?url=${enc(shareUrl)}&text=${enc(shareText)}`), tone: "bg-[#229ed9]" },
  ];

  return (
    <div className={cn("fixed inset-0 z-[80]", open ? "" : "pointer-events-none")} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={cn("absolute inset-0 bg-black/80 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Compartilhar escalação"
        inert={!open}
        className={cn(
          "absolute inset-x-0 bottom-0 flex max-h-[94dvh] flex-col overflow-hidden border-t border-line bg-paper transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          "md:inset-auto md:left-1/2 md:top-1/2 md:max-h-[92dvh] md:w-[min(60rem,94vw)] md:-translate-x-1/2 md:border",
          open ? "translate-y-0 md:-translate-y-1/2" : "translate-y-full md:translate-y-[60%]",
        )}
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3 md:px-5">
          <h2 className="font-display text-lg font-bold text-ink">Compartilhe sua escalação</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-paper-muted hover:text-accent"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid flex-1 gap-5 overflow-y-auto p-4 md:grid-cols-[minmax(0,19rem)_1fr] md:gap-8 md:p-6">
          <div className="flex justify-center">
            <div className="relative aspect-[9/16] h-[44dvh] overflow-hidden border border-line bg-[repeating-conic-gradient(#1a1a1a_0_25%,#111_0_50%)] bg-[length:24px_24px] md:h-auto md:w-full">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview.url} alt="Prévia do cartão" className="h-full w-full object-contain" />
              ) : null}
              {!ready ? (
                <span className="absolute inset-0 flex items-center justify-center bg-black/40">
                  <Loader2 className="h-6 w-6 animate-spin text-ink" />
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <section>
              <h3 className="text-sm font-semibold text-muted">Modelo</h3>
              <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={template === t.id}
                    onClick={() => {
                      setTemplate(t.id);
                      setNotice(null);
                    }}
                    className={cn(
                      "kicker shrink-0 border px-4 py-2.5 transition-colors",
                      template === t.id
                        ? "border-accent-deep bg-accent-deep text-white"
                        : "border-line text-ink-soft hover:border-accent hover:text-accent",
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">{TEMPLATES.find((t) => t.id === template)?.hint}</p>

              {template === "foto" ? (
                <div className="mt-3">
                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={async (event) => {
                      const chosen = event.target.files?.[0];
                      if (!chosen) return;
                      try {
                        setPhoto(await readPhoto(chosen));
                      } catch {
                        setNotice("Não deu para abrir essa foto. Tente outra.");
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    className="kicker inline-flex items-center gap-2 border border-line px-4 py-2.5 text-ink transition-colors hover:border-accent hover:text-accent"
                  >
                    <ImagePlus className="h-4 w-4" />
                    {photo ? "Trocar foto" : "Escolher foto"}
                  </button>
                  <p className="mt-1.5 text-xs text-muted">A foto fica só no seu aparelho; nada é enviado ao site.</p>
                </div>
              ) : null}
            </section>

            <section>
              <h3 className="text-sm font-semibold text-muted">Compartilhar no</h3>
              <ul className="mt-3 grid grid-cols-5 gap-2">
                {networks.map(({ label, icon: Icon, onClick, tone }) => (
                  <li key={label}>
                    <button
                      type="button"
                      onClick={onClick}
                      disabled={label === "Instagram" && !ready}
                      className="group flex w-full flex-col items-center gap-1.5 text-xs text-ink-soft disabled:opacity-50"
                    >
                      <span
                        className={cn(
                          "flex h-12 w-12 items-center justify-center rounded-full text-white transition-transform group-hover:-translate-y-0.5 group-active:scale-95",
                          tone,
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted">
                No Instagram vai a imagem, pronta para o story. Nas outras redes vai um link que aparece com a imagem
                do seu time.
              </p>
            </section>

            <section className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => ready && downloadBlob(preview!.blob, filename)}
                disabled={!ready}
                className="kicker inline-flex items-center justify-center gap-2 border border-line px-3 py-3 text-ink transition-colors hover:border-accent hover:text-accent disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                Baixar imagem
              </button>
              <button
                type="button"
                onClick={copyLink}
                className="kicker inline-flex items-center justify-center gap-2 border border-line px-3 py-3 text-ink transition-colors hover:border-accent hover:text-accent"
              >
                {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
                {copied ? "Link copiado" : "Copiar link"}
              </button>
              <button
                type="button"
                onClick={shareMore}
                disabled={!ready}
                className="kicker col-span-2 inline-flex items-center justify-center gap-2 border border-line px-3 py-3 text-ink transition-colors hover:border-accent hover:text-accent disabled:opacity-50 sm:col-span-1"
              >
                <Share2 className="h-4 w-4" />
                Mais opções
              </button>
            </section>

            <p role="status" aria-live="polite" className="min-h-5 break-all text-sm text-ink-soft">
              {notice}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
