"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { cn } from "@/lib/cn";

/** Campo de busca do cabeçalho; `large` é o da página de busca, com botão. */
export function SearchBox({
  initialQuery = "",
  large = false,
  className,
}: {
  initialQuery?: string;
  large?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/busca?q=${encodeURIComponent(trimmed)}` : "/busca");
  }

  return (
    // O endereço no formulário faz a busca funcionar mesmo antes de o JavaScript carregar.
    <form action="/busca" role="search" onSubmit={handleSubmit} className={cn(large && "flex gap-2", className)}>
      <label className="relative flex min-w-0 flex-1 items-center">
        <span className="sr-only">Buscar no portal</span>
        <input
          type="search"
          name="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={large ? "Jogador, time, assunto..." : "Buscar no portal"}
          enterKeyHint="search"
          // 16px no celular: com letra menor, o iPhone dá zoom na página ao tocar no campo.
          className={cn(
            "peer w-full rounded-sm border border-line bg-paper text-ellipsis text-ink transition-[border-color,box-shadow] duration-300 placeholder:text-muted focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent-soft",
            large ? "h-14 pl-12 pr-4 text-base md:text-lg" : "py-2 pl-9 pr-3 text-base md:text-sm",
          )}
        />
        <Search
          aria-hidden
          className={cn(
            "pointer-events-none absolute text-muted transition-colors duration-300 peer-focus:text-accent",
            large ? "left-4 h-5 w-5" : "left-3 h-4 w-4",
          )}
        />
      </label>
      {large ? (
        <button type="submit" className="btn btn-solid px-5 md:px-7">
          Buscar
        </button>
      ) : null}
    </form>
  );
}
