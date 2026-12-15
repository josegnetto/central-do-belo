import { cn } from "@/lib/cn";

/**
 * Texto com a última palavra em vermelho ("ANÁLISE PÓS-JOGO"); palavra única
 * ganha um ponto vermelho. Cada palavra fica inteira na linha: sem isso, no
 * celular "PRÉ-JOGO" quebrava no hífen, com "PRÉ-" numa linha e "JOGO" na outra.
 */
export function AccentedLabel({ label }: { label: string }) {
  const words = label.split(" ");
  if (words.length === 1) {
    return (
      <span className="whitespace-nowrap">
        {label}
        <span className="text-accent">.</span>
      </span>
    );
  }
  const last = words.pop();
  return (
    <>
      {words.map((word, index) => (
        <span key={index}>
          <span className="whitespace-nowrap">{word}</span>{" "}
        </span>
      ))}
      <span className="whitespace-nowrap text-accent">{last}</span>
    </>
  );
}

/**
 * Abertura de seção no padrão do site: filete vermelho à esquerda, rótulo
 * pequeno espaçado e título em caixa-alta. `as` define o nível do título —
 * `h1` no topo de uma página, `h2` numa seção da home.
 */
export function SectionTitle({
  eyebrow,
  label,
  description,
  as: Tag = "h2",
  className,
}: {
  eyebrow: string;
  label: string;
  description?: string;
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <div className={cn("border-l-2 border-accent pl-5 md:pl-7", className)}>
      <p className="eyebrow text-ink-soft">{eyebrow}</p>
      <Tag className="display-title mt-3 text-4xl text-ink md:text-5xl">
        <AccentedLabel label={label} />
      </Tag>
      {description ? <p className="mt-3 max-w-md text-sm text-muted">{description}</p> : null}
    </div>
  );
}
