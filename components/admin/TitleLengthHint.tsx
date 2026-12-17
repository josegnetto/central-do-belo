import { cn } from "@/lib/cn";

/** Acima disso o Google costuma cortar o título nos resultados de busca. */
export const GOOGLE_TITLE_LIMIT = 60;

/**
 * Contador de caracteres do título. Só avisa: passando de 60 o texto fica em
 * vermelho com a explicação, mas nada é bloqueado e a publicação segue normal.
 * O título da aba (e do Google) é o "Título para SEO" quando ele existe; senão,
 * o título da publicação. `note` troca a explicação quando o título em questão
 * não é o que o Google vai mostrar.
 */
export function TitleLengthHint({
  text,
  note,
  suggestion,
}: {
  text: string;
  /** Mostrado no lugar do aviso (ex.: "o Google usa o Título para SEO"). */
  note?: string;
  /** O que fazer quando passa do limite. */
  suggestion?: string;
}) {
  const length = [...text.trim()].length;
  if (length === 0) return null;

  const over = !note && length > GOOGLE_TITLE_LIMIT;

  return (
    <p
      role="status"
      aria-live="polite"
      className={cn("mt-1.5 text-xs", over ? "text-accent" : "text-muted")}
    >
      <span className="tabular-nums font-semibold">
        {length}/{GOOGLE_TITLE_LIMIT}
      </span>{" "}
      caracteres
      {note ? <> · {note}</> : null}
      {over ? (
        <>
          {" "}
          · Acima de {GOOGLE_TITLE_LIMIT}, o Google costuma cortar o título nos resultados da busca. Você pode
          publicar assim.
          {suggestion ? <> {suggestion}</> : null}
        </>
      ) : null}
    </p>
  );
}
