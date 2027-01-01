import { z } from "zod";
import { POSITION_LABEL, type PlayerPosition } from "@/lib/football/lineup";

/**
 * Mercado da Bola: tipos, rótulos e validação. Este arquivo não fala com o
 * banco, então pode ser usado tanto no painel (formulário no navegador) quanto
 * no servidor.
 */

export const BELO = "Botafogo-PB";
export const NO_CLUB = "Sem clube";
/** O clube do outro lado ainda não foi divulgado. */
export const UNKNOWN_CLUB = "Não informado";

export type TransferDirection = "chegada" | "saida";
export type TransferStatus = "negociando" | "confirmado" | "encerrado";
export type TransferKind = "contratacao" | "emprestimo" | "retorno" | "fim_contrato" | "venda" | "rescisao";

export interface Transfer {
  id: string;
  player_name: string;
  position: PlayerPosition;
  age: number | null;
  direction: TransferDirection;
  from_club: string;
  to_club: string;
  kind: TransferKind;
  status: TransferStatus;
  season: number;
  /** Dia do anúncio (ou da última novidade da negociação), "AAAA-MM-DD". */
  happened_on: string;
  source_url: string | null;
  article_url: string | null;
  notes: string | null;
  /** Número da camisa de quem chega; nulo = ainda sem número (aparecem as iniciais). */
  shirt_number: number | null;
  /** Identificador numérico estável, usado como id do jogador no elenco. */
  seq: number;
  created_at: string;
  updated_at: string;
  /** Foto do jogador, quando o Elenco do painel tem uma. Não é coluna da tabela. */
  photo?: string;
}

export const POSITIONS = Object.keys(POSITION_LABEL) as PlayerPosition[];
export { POSITION_LABEL };

export const STATUS_LABEL: Record<TransferStatus, string> = {
  negociando: "Em negociação",
  confirmado: "Confirmado",
  encerrado: "Não fechou",
};

export const STATUS_HINT: Record<TransferStatus, string> = {
  negociando: "Conversas em andamento, ainda sem anúncio oficial.",
  confirmado: "Anunciado pelo clube ou com contrato assinado.",
  encerrado: "A negociação acabou sem acordo. Fica no histórico, separado.",
};

/** Modalidades possíveis em cada sentido, com o rótulo de cada uma. */
export const KINDS: Record<TransferDirection, { value: TransferKind; label: string }[]> = {
  chegada: [
    { value: "contratacao", label: "Contratação" },
    { value: "emprestimo", label: "Chega emprestado" },
    { value: "retorno", label: "Volta de empréstimo" },
  ],
  saida: [
    { value: "venda", label: "Venda" },
    { value: "emprestimo", label: "Sai emprestado" },
    { value: "fim_contrato", label: "Fim de contrato" },
    { value: "rescisao", label: "Rescisão" },
    { value: "retorno", label: "Fim do empréstimo" },
  ],
};

export function kindLabel(direction: TransferDirection, kind: TransferKind): string {
  return KINDS[direction].find((k) => k.value === kind)?.label ?? kind;
}

/**
 * A modalidade para mostrar ao leitor. Uma chegada por contratação comum não
 * precisa dizer "Contratação": a etiqueta CHEGA já diz. Empréstimo, venda, fim
 * de contrato e rescisão acrescentam informação e continuam aparecendo.
 */
export function kindDetail(direction: TransferDirection, kind: TransferKind): string | null {
  return direction === "chegada" && kind === "contratacao" ? null : kindLabel(direction, kind);
}

/** Linha de apoio sob o nome do jogador: "Volante · 26 anos · Chega emprestado". */
export function playerMeta(t: Pick<Transfer, "position" | "age" | "direction" | "kind">): string {
  return [POSITION_LABEL[t.position], t.age ? `${t.age} anos` : null, kindDetail(t.direction, t.kind)]
    .filter(Boolean)
    .join(" · ");
}

/** O outro clube da movimentação (o que não é o Belo). */
export function otherClub(transfer: Pick<Transfer, "direction" | "from_club" | "to_club">): string {
  return transfer.direction === "chegada" ? transfer.from_club : transfer.to_club;
}

/** Temporada em que uma movimentação feita nesta data conta (a janela de dez/jan já é do ano seguinte). */
export function seasonFor(date: Date): number {
  return date.getMonth() >= 10 ? date.getFullYear() + 1 : date.getFullYear();
}

const optionalUrl = z
  .string()
  .trim()
  .transform((value) => value || null)
  .refine((value) => value === null || /^https?:\/\/|^\//.test(value), "Link inválido: comece com http:// ou https://.");

export const transferSchema = z
  .object({
    playerName: z.string().trim().min(2, "Informe o nome do jogador.").max(80),
    position: z.enum(["GOL", "ZAG", "LAT", "VOL", "MEI", "ATA"], { message: "Escolha a posição." }),
    age: z.number().int().min(14, "Idade inválida.").max(50, "Idade inválida.").nullable(),
    shirtNumber: z.number().int().min(1, "Camisa inválida (1 a 99).").max(99, "Camisa inválida (1 a 99).").nullable(),
    direction: z.enum(["chegada", "saida"]),
    otherClub: z.string().trim().min(2, "Informe o clube.").max(60),
    kind: z.enum(["contratacao", "emprestimo", "retorno", "fim_contrato", "venda", "rescisao"]),
    status: z.enum(["negociando", "confirmado", "encerrado"]),
    season: z.number().int().min(2000).max(2100),
    happenedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida."),
    sourceUrl: optionalUrl,
    articleUrl: optionalUrl,
    notes: z
      .string()
      .trim()
      .max(280, "Observação muito longa (máx. 280 caracteres).")
      .transform((value) => value || null),
  })
  .refine((data) => KINDS[data.direction].some((k) => k.value === data.kind), {
    message: "Essa modalidade não vale para esse tipo de movimentação.",
    path: ["kind"],
  })
  .refine((data) => data.otherClub.toLowerCase() !== BELO.toLowerCase(), {
    message: "O outro clube não pode ser o próprio Botafogo-PB.",
    path: ["otherClub"],
  });

export type TransferInput = z.input<typeof transferSchema>;
export type TransferPayload = z.output<typeof transferSchema>;

/** Linha do banco a partir do formulário: o lado do Belo é preenchido aqui. */
export function toTransferRow(payload: TransferPayload) {
  return {
    player_name: payload.playerName,
    position: payload.position,
    age: payload.age,
    // Só quem chega precisa de número: quem sai já está no elenco.
    shirt_number: payload.direction === "chegada" ? payload.shirtNumber : null,
    direction: payload.direction,
    from_club: payload.direction === "chegada" ? payload.otherClub : BELO,
    to_club: payload.direction === "chegada" ? BELO : payload.otherClub,
    kind: payload.kind,
    status: payload.status,
    season: payload.season,
    happened_on: payload.happenedOn,
    source_url: payload.sourceUrl,
    article_url: payload.articleUrl,
    notes: payload.notes,
  };
}
