import { cn } from "@/lib/cn";

/**
 * Texto com a última palavra em vermelho ("ANÁLISE PÓS-JOGO"); palavra única
 * ganha um ponto vermelho. Com `period`, o título de várias palavras também
 * fecha com o ponto vermelho ("MERCADO DA BOLA."), como Calendário e Tabela.
 * Cada palavra fica inteira na linha: sem isso, no celular "PRÉ-JOGO" quebrava
 * no hífen, com "PRÉ-" numa linha e "JOGO" na outra.
 */
export function AccentedLabel({ label, period = false }: { label: string; period?: boolean }) {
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
      <span className="whitespace-nowrap text-accent">
        {last}
        {period ? "." : null}
      </span>
    </>
  );
}

/**
 * Abertura de seção no padrão do site: filete vermelho à esquerda e título em
 * caixa-alta. `as` define o nível do título — `h1` no topo de uma página, `h2`
 * numa seção da home.
 */
export function SectionTitle({
  label,
  description,
  as: Tag = "h2",
  period = false,
  className,
}: {
  label: string;
  description?: string;
  as?: "h1" | "h2";
  /** Ponto final vermelho depois do título (títulos de página). */
  period?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("border-l-2 border-accent pl-5 md:pl-7", className)}>
      <Tag className="display-title text-4xl text-ink md:text-5xl">
        <AccentedLabel label={label} period={period} />
      </Tag>
      {description ? <p className="mt-3 max-w-md text-sm text-muted">{description}</p> : null}
    </div>
  );
}
