import Image from "next/image";
import Link from "@/components/ui/SiteLink";
import { SITE_NAME } from "@/lib/constants";
import { cn } from "@/lib/cn";

type Size = "sm" | "md" | "lg";

// Logo oficial do CDB, gerado a partir da arte do cliente (branco e vermelho
// sobre preto) com o fundo tornado transparente. Duas versões:
// - completo: estrela, "CDB", filete vermelho e "Central do Belo";
// - marca: só estrela e "CDB", para espaços baixos como o cabeçalho, onde o
//   "Central do Belo" ficaria com poucos pixels de altura e ilegível.
const FULL = { src: "/logo-cdb.png", width: 600, height: 437 };
const MARK = { src: "/logo-cdb-marca.png", width: 266, height: 160 };

const FULL_WIDTH: Record<Size, string> = {
  sm: "w-[120px]",
  md: "w-[170px]",
  lg: "w-[220px]",
};

const MARK_HEIGHT: Record<Size, string> = {
  sm: "h-9",
  md: "h-11",
  lg: "h-14",
};

interface LogoProps {
  /** "inline" usa a marca (estrela + CDB); "stacked", o logo completo. */
  layout?: "inline" | "stacked";
  size?: Size;
  href?: string | null;
  className?: string;
}

export function Logo({ layout = "inline", size = "sm", href = "/", className }: LogoProps) {
  const art = layout === "stacked" ? FULL : MARK;
  const content = (
    <Image
      src={art.src}
      alt={SITE_NAME}
      width={art.width}
      height={art.height}
      unoptimized
      priority={layout === "inline"}
      className={cn(
        "select-none",
        layout === "stacked" ? cn("h-auto", FULL_WIDTH[size]) : cn("w-auto", MARK_HEIGHT[size]),
        className,
      )}
    />
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex shrink-0 items-center">
      {content}
    </Link>
  );
}
