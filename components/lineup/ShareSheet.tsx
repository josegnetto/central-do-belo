"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Download, ImagePlus, Link2, Loader2, Share2, X } from "lucide-react";
import { FacebookIcon, InstagramIcon, TelegramIcon, WhatsAppIcon, XIcon } from "@/components/icons/BrandIcons";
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
import {
  STICKER_STYLES,
  renderSticker,
  type StickerColor,
  type StickerStyle,
} from "@/components/lineup/stickers";
import { cn } from "@/lib/cn";

const LINE_TAG = { gol: "GOL", defesa: "DEF", meio: "MEI", ataque: "ATA" } as const;

/** Fundos de exemplo da prévia, só para mostrar que o adesivo não tem fundo. */
const SAMPLE_BACKGROUND: Record<StickerColor, string> = {
  branco:
    "radial-gradient(60% 30% at 20% 8%, rgba(255,236,200,.55), transparent 70%), radial-gradient(50% 25% at 85% 12%, rgba(255,220,180,.4), transparent 70%), linear-gradient(180deg, #33405c 0%, #6b5a6e 38%, #3c5a35 39%, #26401f 100%)",
  preto:
    "radial-gradient(70% 35% at 70% 10%, rgba(255,255,255,.8), transparent 70%), linear-gradient(180deg, #a9cdea 0%, #dbe9f3 45%, #9cc27c 46%, #6f9c51 100%)",
};

type Mode = "adesivo" | "card";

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

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "kicker shrink-0 border px-4 py-2.5 transition-colors",
        active ? "border-accent-deep bg-accent-deep text-white" : "border-line text-ink-soft hover:border-accent hover:text-accent",
      )}
    >
      {children}
    </button>
  );
}

/**
 * Janela de compartilhar a escalação.
 *
 * O destaque é o adesivo transparente, como o do Strava: só os números e o
 * desenho do time, sem fundo. O torcedor copia, abre o story do Instagram com
 * a foto dele e cola por cima. Para WhatsApp, X, Facebook e Telegram vai um
 * link (/e/...) que aparece na conversa com a imagem do time.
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
  const [mode, setMode] = useState<Mode>("adesivo");
  const [style, setStyle] = useState<StickerStyle>("numeros");
  const [color, setColor] = useState<StickerColor>("branco");
  const [template, setTemplate] = useState<CardTemplate>("campo");
  const [photo, setPhoto] = useState<{ image: Photo; url: string } | null>(null);
  const [crowd, setCrowd] = useState<CrowdSnapshot | null>(null);
  const [preview, setPreview] = useState<{ url: string; blob: Blob; key: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [stickerCopied, setStickerCopied] = useState<null | { mobile: boolean }>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const crowdRequested = useRef(false);

  const byId = useMemo(() => new Map(squad.map((p) => [p.id, p])), [squad]);

  // Soma da torcida para a "sintonia" e a "escolha ousada". Sem ela a imagem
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
        : { label: "Perfil", value: insights.profile, sub: `Formação ${formation}` },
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
      photo: photo?.image,
    };
  }, [formation, picks, captain, crowd, byId, matchLine, details, photo]);

  // O adesivo não leva a foto; o card "Sua foto" leva.
  const output = mode === "adesivo" ? `adesivo:${style}:${color}` : `card:${template}:${photo ? photo.url : ""}`;
  const renderKey = `${output}|${JSON.stringify(card.stats)}|${formation}|${JSON.stringify(picks)}|${captain}`;

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const job = mode === "adesivo" ? renderSticker(style, color, card) : renderShareCard(template, card);
    job.then((blob) => {
      if (cancelled) return;
      setPreview((old) => {
        if (old) URL.revokeObjectURL(old.url);
        return { url: URL.createObjectURL(blob), blob, key: renderKey };
      });
    });
    return () => {
      cancelled = true;
    };
    // renderKey resume modo, estilo e dados; card muda de referência a cada foto/voto.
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
  const filename = mode === "adesivo" ? `adesivo-escalacao-cdb-${style}.png` : `minha-escalacao-cdb-${template}.png`;

  function resetFeedback() {
    setNotice(null);
    setStickerCopied(null);
  }

  function file() {
    return new File([preview!.blob], filename, { type: "image/png" });
  }

  function canShareFile() {
    return ready && typeof navigator.canShare === "function" && navigator.canShare({ files: [file()] });
  }

  /** Abre o menu do aparelho com a imagem (no iPhone, "Salvar imagem" ou o Instagram); senão baixa. */
  async function shareOrSave(savedHint: string) {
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
    setNotice(savedHint);
  }

  async function copySticker() {
    if (!ready) return;
    const mobile = window.matchMedia("(pointer: coarse)").matches;
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": preview!.blob })]);
      setNotice(null);
      setStickerCopied({ mobile });
    } catch {
      setStickerCopied(null);
      await shareOrSave("Este navegador não deixa copiar imagens, então o adesivo foi salvo. No story, use o adesivo de Foto e escolha a imagem.");
    }
  }

  async function shareMore() {
    try {
      if (typeof navigator.share === "function") await navigator.share({ text: shareText, url: shareUrl });
      else await copyLink();
    } catch {
      // Cancelado pelo torcedor.
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setNotice(shareUrl);
    }
  }

  function openIntent(url: string) {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const enc = encodeURIComponent;
  const networks = [
    { label: "WhatsApp", icon: WhatsAppIcon, url: `https://wa.me/?text=${enc(`${shareText} ${shareUrl}`)}`, tone: "bg-[#25d366]" },
    { label: "X", icon: XIcon, url: `https://x.com/intent/post?text=${enc(shareText)}&url=${enc(shareUrl)}`, tone: "bg-black ring-1 ring-white/25" },
    { label: "Facebook", icon: FacebookIcon, url: `https://www.facebook.com/sharer/sharer.php?u=${enc(shareUrl)}`, tone: "bg-[#1877f2]" },
    { label: "Telegram", icon: TelegramIcon, url: `https://t.me/share/url?url=${enc(shareUrl)}&text=${enc(shareText)}`, tone: "bg-[#229ed9]" },
  ];

  const outlineButton =
    "kicker inline-flex items-center justify-center gap-2 border border-line px-3 py-3 text-ink transition-colors hover:border-accent hover:text-accent disabled:opacity-50";
  const primaryButton =
    "kicker inline-flex items-center justify-center gap-2 bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af] px-3 py-3 text-white transition-opacity hover:opacity-90 disabled:opacity-50";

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
          {/* Prévia. No adesivo, o fundo é só de exemplo (ou a foto do torcedor). */}
          <div className="flex flex-col items-center gap-2">
            <div
              className="relative aspect-[9/16] h-[44dvh] overflow-hidden border border-line bg-[#111] bg-cover bg-center md:h-auto md:w-full"
              style={
                mode === "adesivo"
                  ? { backgroundImage: photo ? `url(${photo.url})` : SAMPLE_BACKGROUND[color] }
                  : undefined
              }
            >
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={preview.url}
                  alt={mode === "adesivo" ? "Prévia do adesivo sobre uma foto" : "Prévia da imagem"}
                  className={
                    mode === "adesivo"
                      ? "absolute inset-0 m-auto max-h-[82%] w-[78%] object-contain"
                      : "h-full w-full object-contain"
                  }
                />
              ) : null}
              {!ready ? (
                <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <Loader2 className="h-6 w-6 animate-spin text-white" />
                </span>
              ) : null}
            </div>
            {mode === "adesivo" ? (
              <p className="text-center text-xs text-muted">
                {photo ? "Prévia na sua foto." : "Fundo só de exemplo."} O adesivo é transparente: no Instagram, o fundo é a
                foto que você escolher.
              </p>
            ) : null}
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <div className="grid grid-cols-2 border border-line p-1" role="tablist" aria-label="Tipo de imagem">
              {(
                [
                  ["adesivo", "Adesivo transparente"],
                  ["card", "Imagem pronta"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={mode === id}
                  onClick={() => {
                    setMode(id);
                    resetFeedback();
                  }}
                  className={cn(
                    "kicker px-3 py-2.5 transition-colors",
                    mode === id ? "bg-ink text-paper" : "text-ink-soft hover:text-accent",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {mode === "adesivo" ? (
              <section className="flex flex-col gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-muted">Estilo</h3>
                  <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
                    {STICKER_STYLES.map((s) => (
                      <Chip
                        key={s.id}
                        active={style === s.id}
                        onClick={() => {
                          setStyle(s.id);
                          resetFeedback();
                        }}
                      >
                        {s.label}
                      </Chip>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-muted">Cor</span>
                    {(["branco", "preto"] as const).map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={color === c}
                        aria-label={c === "branco" ? "Adesivo branco" : "Adesivo preto"}
                        onClick={() => {
                          setColor(c);
                          resetFeedback();
                        }}
                        className={cn(
                          "h-8 w-8 rounded-full border-2 transition-transform",
                          c === "branco" ? "bg-white" : "bg-black",
                          color === c ? "scale-110 border-accent" : "border-line",
                        )}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft underline-offset-4 hover:text-accent hover:underline"
                  >
                    <ImagePlus className="h-4 w-4" />
                    {photo ? "Trocar a foto da prévia" : "Ver na sua foto"}
                  </button>
                </div>
              </section>
            ) : (
              <section>
                <h3 className="text-sm font-semibold text-muted">Modelo</h3>
                <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
                  {TEMPLATES.map((t) => (
                    <Chip
                      key={t.id}
                      active={template === t.id}
                      onClick={() => {
                        setTemplate(t.id);
                        resetFeedback();
                      }}
                    >
                      {t.label}
                    </Chip>
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted">{TEMPLATES.find((t) => t.id === template)?.hint}</p>
                {template === "foto" ? (
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    className="kicker mt-3 inline-flex items-center gap-2 border border-line px-4 py-2.5 text-ink transition-colors hover:border-accent hover:text-accent"
                  >
                    <ImagePlus className="h-4 w-4" />
                    {photo ? "Trocar foto" : "Escolher foto"}
                  </button>
                ) : null}
              </section>
            )}

            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={async (event) => {
                const chosen = event.target.files?.[0];
                event.target.value = "";
                if (!chosen) return;
                try {
                  const image = await readPhoto(chosen);
                  setPhoto((old) => {
                    if (old) URL.revokeObjectURL(old.url);
                    return { image, url: URL.createObjectURL(chosen) };
                  });
                } catch {
                  setNotice("Não deu para abrir essa foto. Tente outra.");
                }
              }}
            />

            <section>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-muted">
                <InstagramIcon className="h-4 w-4" />
                Story do Instagram
              </h3>
              {mode === "adesivo" ? (
                <>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button type="button" onClick={copySticker} disabled={!ready} className={primaryButton}>
                      {stickerCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      {stickerCopied ? "Adesivo copiado" : "Copiar adesivo"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        shareOrSave("Adesivo salvo. No story, toque no ícone de adesivos, escolha Foto e pegue a imagem.")
                      }
                      disabled={!ready}
                      className={outlineButton}
                    >
                      <Download className="h-4 w-4" />
                      Salvar adesivo
                    </button>
                  </div>
                  {stickerCopied ? (
                    <div className="mt-3 border border-accent/40 bg-accent/10 p-3 text-sm text-ink">
                      {stickerCopied.mobile ? (
                        <>
                          <ol className="list-decimal space-y-1 pl-5">
                            <li>Abra o Instagram e comece um story com a sua foto.</li>
                            <li>
                              No iPhone, toque em <strong>Adicionar adesivo</strong> quando aparecer. No Android, toque em{" "}
                              <strong>Aa</strong>, segure e escolha <strong>Colar</strong>.
                            </li>
                            <li>Arraste e ajuste o tamanho onde quiser.</li>
                          </ol>
                          <a
                            href="instagram://story-camera"
                            className="kicker mt-3 inline-flex items-center gap-2 bg-ink px-4 py-2.5 text-paper hover:opacity-90"
                          >
                            <InstagramIcon className="h-4 w-4" />
                            Abrir o Instagram
                          </a>
                        </>
                      ) : (
                        <p>
                          Copiado. Para o story, o melhor é fazer pelo celular: abra esta página lá, ou use{" "}
                          <strong>Salvar adesivo</strong> e mande o arquivo para o seu telefone.
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-muted">
                      Igual ao Strava: o adesivo vai sem fundo e você cola por cima da sua foto no story. Se colar não
                      funcionar, salve o adesivo e use o adesivo de <strong>Foto</strong> do Instagram.
                    </p>
                  )}
                </>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => shareOrSave("Imagem salva. No Instagram, crie um story e escolha a imagem na galeria.")}
                    disabled={!ready}
                    className={primaryButton}
                  >
                    <InstagramIcon className="h-4 w-4" />
                    Pôr no story
                  </button>
                  <button
                    type="button"
                    onClick={() => ready && downloadBlob(preview!.blob, filename)}
                    disabled={!ready}
                    className={outlineButton}
                  >
                    <Download className="h-4 w-4" />
                    Baixar imagem
                  </button>
                </div>
              )}
            </section>

            <section>
              <h3 className="text-sm font-semibold text-muted">Mandar o link</h3>
              <ul className="mt-3 grid grid-cols-4 gap-2">
                {networks.map(({ label, icon: Icon, url, tone }) => (
                  <li key={label}>
                    <button
                      type="button"
                      onClick={() => openIntent(url)}
                      className="group flex w-full flex-col items-center gap-1.5 text-xs text-ink-soft"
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
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={copyLink} className={outlineButton}>
                  {linkCopied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
                  {linkCopied ? "Link copiado" : "Copiar link"}
                </button>
                <button type="button" onClick={shareMore} className={outlineButton}>
                  <Share2 className="h-4 w-4" />
                  Mais opções
                </button>
              </div>
              <p className="mt-2 text-xs text-muted">O link abre a sua escalação e aparece na conversa com a imagem do time.</p>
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
