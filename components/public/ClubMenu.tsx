"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Shirt } from "@/components/historia/Shirt";
import Link from "@/components/ui/SiteLink";
import { CLUB_LINKS } from "@/lib/constants";
import { cn } from "@/lib/cn";

/** "O Belo" no menu do computador: abre um painel com a História em destaque e as outras três páginas. */
export function ClubMenu({ current, className }: { current: boolean; className: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const [history, ...others] = CLUB_LINKS;

  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-current={current ? "page" : undefined}
        onClick={() => setOpen(!open)}
        className={cn(className, "flex cursor-pointer items-center gap-1")}
      >
        O Belo
        <ChevronDown aria-hidden className={cn("h-4 w-4 transition-transform duration-300", open && "rotate-180")} />
      </button>
      {open ? (
        <div className="swap-in absolute right-0 top-[calc(100%+1.1rem)] grid w-[36rem] grid-cols-[15rem_1fr] border border-line bg-paper">
          <Link href={history.href} className="group relative flex flex-col justify-between overflow-hidden bg-accent-deep p-5 text-white transition-colors hover:bg-accent">
            <Shirt id="1970" className="mx-auto h-28 w-28 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-1 group-hover:rotate-3" />
            <span className="mt-4">
              <span className="block font-display text-xl font-black">{history.label}</span>
              <span className="mt-1 block text-sm">{history.description}</span>
            </span>
          </Link>
          <ul className="divide-y divide-line">
            {others.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="row-link group flex min-h-20 items-center gap-3 px-5 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block font-display font-bold text-ink">{item.label}</span>
                    <span className="mt-0.5 block text-sm leading-snug text-muted">{item.description}</span>
                  </span>
                  <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-accent" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
