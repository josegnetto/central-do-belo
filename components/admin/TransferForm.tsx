"use client";

import { useId, useState, useTransition } from "react";
import Link from "@/components/ui/SiteLink";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";
import { createTransfer, updateTransfer } from "@/app/admin/mercado/actions";
import { TeamCrest } from "@/components/football/TeamCrest";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { CLUB_NAMES, clubTeam } from "@/lib/mercado/clubs";
import {
  BELO,
  KINDS,
  NO_CLUB,
  UNKNOWN_CLUB,
  POSITIONS,
  POSITION_LABEL,
  STATUS_HINT,
  STATUS_LABEL,
  otherClub,
  seasonFor,
  type Transfer,
  type TransferDirection,
  type TransferKind,
  type TransferStatus,
} from "@/lib/mercado/shared";
import type { PlayerPosition } from "@/lib/football/lineup";
import { normalize } from "@/lib/football/text";
import { cn } from "@/lib/cn";

export interface PlayerOption {
  name: string;
  position: PlayerPosition;
}

function today(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

const STATUS_TONE: Record<TransferStatus, string> = {
  negociando: "border-white/40 bg-white/5",
  confirmado: "border-accent bg-accent/10",
  encerrado: "border-line bg-paper-muted/60",
};

function Field({ label, hint, htmlFor, children }: { label: string; hint?: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-ink-soft">
        {label}
        {hint ? <span className="font-normal text-muted"> {hint}</span> : null}
      </label>
      {children}
    </div>
  );
}

/** Lado do Belo: fixo, com o escudo e um cadeado, para ficar claro que não se edita. */
function BeloSide({ label }: { label: string }) {
  return (
    <div>
      <span className="mb-1 block text-sm font-medium text-ink-soft">{label}</span>
      <div className="flex items-center gap-2 rounded-sm border border-line bg-paper-muted/60 px-3 py-2 text-sm text-ink">
        <TeamCrest team={clubTeam(BELO)} size="xs" />
        {BELO}
        <Lock aria-hidden className="ml-auto h-3.5 w-3.5 text-muted" />
      </div>
    </div>
  );
}

/**
 * Cadastro de uma movimentação do Mercado da Bola. O administrador escolhe se
 * é chegada ou saída, o jogador (do elenco ou um nome novo), o clube do outro
 * lado (o do Belo é preenchido sozinho) e o status da negociação.
 */
export function TransferForm({
  transfer,
  players,
  usedClubs,
}: {
  transfer?: Transfer;
  players: PlayerOption[];
  usedClubs: string[];
}) {
  const router = useRouter();
  const ids = useId();
  const [direction, setDirection] = useState<TransferDirection>(transfer?.direction ?? "chegada");
  const [playerName, setPlayerName] = useState(transfer?.player_name ?? "");
  const [position, setPosition] = useState<PlayerPosition | "">(transfer?.position ?? "");
  const [age, setAge] = useState(transfer?.age ? String(transfer.age) : "");
  const [shirt, setShirt] = useState(transfer?.shirt_number ? String(transfer.shirt_number) : "");
  const [club, setClub] = useState(transfer ? otherClub(transfer) : "");
  const [status, setStatus] = useState<TransferStatus>(transfer?.status ?? "negociando");
  const [kind, setKind] = useState<TransferKind>(transfer?.kind ?? "contratacao");
  const [happenedOn, setHappenedOn] = useState(transfer?.happened_on ?? today());
  const [season, setSeason] = useState(String(transfer?.season ?? seasonFor(new Date())));
  const [sourceUrl, setSourceUrl] = useState(transfer?.source_url ?? "");
  const [articleUrl, setArticleUrl] = useState(transfer?.article_url ?? "");
  const [notes, setNotes] = useState(transfer?.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  /** Saída com um nome que não é de ninguém do elenco: o jogador continuaria aparecendo no site. */
  const [unknownName, setUnknownName] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const clubOptions = [...new Set([NO_CLUB, UNKNOWN_CLUB, ...usedClubs, ...CLUB_NAMES])].filter(
    (name) => name !== BELO,
  );
  const playerList = `${ids}-players`;
  const clubList = `${ids}-clubs`;

  function changeDirection(next: TransferDirection) {
    setDirection(next);
    // A modalidade de um sentido nem sempre existe no outro.
    if (!KINDS[next].some((k) => k.value === kind)) setKind(KINDS[next][0].value);
  }

  function checkName() {
    const name = playerName.trim();
    const known = players.some((p) => normalize(p.name) === normalize(name));
    setUnknownName(name && !known ? name : null);
  }

  function changePlayer(name: string) {
    setPlayerName(name);
    setUnknownName(null);
    // Escolheu alguém do elenco: já preenche a posição.
    const known = players.find((p) => p.name.toLowerCase() === name.trim().toLowerCase());
    if (known) setPosition(known.position);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!position) {
      setError("Escolha a posição do jogador.");
      return;
    }
    const input = {
      playerName,
      position,
      age: age ? Number(age) : null,
      shirtNumber: direction === "chegada" && shirt ? Number(shirt) : null,
      direction,
      otherClub: club,
      kind,
      status,
      season: Number(season),
      happenedOn,
      sourceUrl,
      articleUrl,
      notes,
    };
    startTransition(async () => {
      const result = transfer ? await updateTransfer(transfer.id, input) : await createTransfer(input);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push("/admin/mercado");
      router.refresh();
    });
  }

  const otherSide = (
    <Field label={direction === "chegada" ? "Vem do clube" : "Vai para o clube"} htmlFor={`${ids}-club`}>
      <div className="relative">
        {club.trim().length >= 2 ? (
          <TeamCrest team={clubTeam(club.trim())} size="xs" className="absolute left-2.5 top-1/2 -translate-y-1/2" />
        ) : null}
        <Input
          id={`${ids}-club`}
          list={clubList}
          value={club}
          onChange={(e) => setClub(e.target.value)}
          placeholder="Escolha ou digite o clube"
          autoComplete="off"
          required
          className={cn(club.trim().length >= 2 && "pl-9")}
        />
      </div>
    </Field>
  );

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-8">
      <datalist id={playerList}>
        {players.map((p) => (
          <option key={p.name} value={p.name}>
            {POSITION_LABEL[p.position]}
          </option>
        ))}
      </datalist>
      <datalist id={clubList}>
        {clubOptions.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-ink-soft">Movimentação</legend>
        <div className="grid grid-cols-2 gap-2 sm:max-w-md">
          {(
            [
              ["chegada", "Chegada ao Belo"],
              ["saida", "Saída do Belo"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={direction === value}
              onClick={() => changeDirection(value)}
              className={cn(
                "rounded-sm border px-4 py-2.5 text-sm font-semibold transition-colors",
                direction === value
                  ? value === "chegada"
                    ? "border-accent bg-accent/15 text-ink"
                    : "border-white/50 bg-white/10 text-ink"
                  : "border-line text-ink-soft hover:border-ink",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className={cn("grid gap-4", direction === "chegada" ? "sm:grid-cols-[1fr_12rem_6rem_6rem]" : "sm:grid-cols-[1fr_12rem_7rem]")}>
        <legend className="sr-only">Jogador</legend>
        <Field label="Jogador" htmlFor={`${ids}-player`}>
          <Input
            id={`${ids}-player`}
            list={playerList}
            value={playerName}
            onChange={(e) => changePlayer(e.target.value)}
            onBlur={checkName}
            placeholder={direction === "saida" ? "Escolha do elenco ou digite" : "Nome do jogador"}
            autoComplete="off"
            required
          />
        </Field>
        <Field label="Posição" htmlFor={`${ids}-position`}>
          <Select
            id={`${ids}-position`}
            value={position}
            onChange={(e) => setPosition(e.target.value as PlayerPosition)}
            required
          >
            <option value="" disabled>
              Escolha
            </option>
            {POSITIONS.map((p) => (
              <option key={p} value={p}>
                {POSITION_LABEL[p]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Idade" hint="(opcional)" htmlFor={`${ids}-age`}>
          <Input
            id={`${ids}-age`}
            type="number"
            inputMode="numeric"
            min={14}
            max={50}
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />
        </Field>
        {direction === "chegada" ? (
          <Field label="Camisa" hint="(opcional)" htmlFor={`${ids}-shirt`}>
            <Input
              id={`${ids}-shirt`}
              type="number"
              inputMode="numeric"
              min={1}
              max={99}
              value={shirt}
              onChange={(e) => setShirt(e.target.value)}
            />
          </Field>
        ) : null}
      </fieldset>
      {direction === "saida" && unknownName ? (
        <p className="-mt-5 text-xs text-accent">
          Ninguém no elenco se chama &ldquo;{unknownName}&rdquo;. Escreva o nome como está na página{" "}
          <Link href="/admin/elenco" target="_blank" className="underline">
            Elenco
          </Link>
          , senão o jogador continua aparecendo no site.
        </p>
      ) : null}
      {direction === "chegada" ? (
        <p className="-mt-5 text-xs text-muted">
          A camisa aparece no &ldquo;Monte sua escalação&rdquo;. Sem número, aparecem as iniciais do jogador.
        </p>
      ) : null}

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-ink-soft">De onde vem e para onde vai</legend>
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
          {direction === "chegada" ? otherSide : <BeloSide label="Sai do" />}
          <ArrowRight aria-hidden className="mx-auto hidden h-5 w-5 text-muted sm:mb-2.5 sm:block" />
          {direction === "chegada" ? <BeloSide label="Vai para o" /> : otherSide}
        </div>
        <p className="mt-1.5 text-xs text-muted">
          Jogador sem clube (livre no mercado)? Escolha &ldquo;{NO_CLUB}&rdquo;. Ainda não se sabe o clube? &ldquo;{UNKNOWN_CLUB}&rdquo;.
        </p>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-ink-soft">Status</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {(Object.keys(STATUS_LABEL) as TransferStatus[]).map((value) => (
            <label
              key={value}
              className={cn(
                "flex cursor-pointer flex-col gap-1 rounded-sm border p-3 transition-colors",
                status === value ? STATUS_TONE[value] : "border-line hover:border-ink",
              )}
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                <input
                  type="radio"
                  name={`${ids}-status`}
                  value={value}
                  checked={status === value}
                  onChange={() => setStatus(value)}
                  className="accent-[var(--color-accent)]"
                />
                {STATUS_LABEL[value]}
              </span>
              <span className="text-xs text-muted">{STATUS_HINT[value]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="-mt-5 text-xs text-muted">
        Ao marcar <strong className="text-ink-soft">Confirmado</strong>, {direction === "chegada" ? "o jogador entra no" : "o jogador sai do"}{" "}
        elenco sozinho. Em negociação não mexe no elenco.
      </p>

      <fieldset className="grid gap-4 sm:grid-cols-3">
        <legend className="sr-only">Detalhes</legend>
        <Field label="Modalidade" htmlFor={`${ids}-kind`}>
          <Select id={`${ids}-kind`} value={kind} onChange={(e) => setKind(e.target.value as TransferKind)}>
            {KINDS[direction].map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Data" htmlFor={`${ids}-date`}>
          <Input
            id={`${ids}-date`}
            type="date"
            value={happenedOn}
            onChange={(e) => setHappenedOn(e.target.value)}
            required
          />
        </Field>
        <Field label="Temporada" htmlFor={`${ids}-season`}>
          <Input
            id={`${ids}-season`}
            type="number"
            inputMode="numeric"
            min={2000}
            max={2100}
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            required
          />
        </Field>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="sr-only">Links</legend>
        <Field label="Fonte" hint={status === "negociando" ? "(recomendado em negociação)" : "(opcional)"} htmlFor={`${ids}-source`}>
          <Input
            id={`${ids}-source`}
            type="url"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="https://… (anúncio do clube, perfil oficial)"
          />
        </Field>
        <Field label="Matéria do CDB" hint="(opcional)" htmlFor={`${ids}-article`}>
          <Input
            id={`${ids}-article`}
            value={articleUrl}
            onChange={(e) => setArticleUrl(e.target.value)}
            placeholder="https://centraldobelo.com.br/noticias/…"
          />
        </Field>
      </fieldset>

      <Field label="Observação" hint="(opcional, aparece no card)" htmlFor={`${ids}-notes`}>
        <Textarea
          id={`${ids}-notes`}
          rows={2}
          maxLength={280}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Ex.: contrato até dezembro de 2027."
        />
      </Field>

      {error ? (
        <p role="alert" className="text-sm text-accent">
          {error}
        </p>
      ) : null}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando…" : transfer ? "Salvar alterações" : "Cadastrar movimentação"}
        </Button>
        <Link href="/admin/mercado" className="text-sm text-ink-soft hover:text-accent">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
