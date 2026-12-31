"use client";

import { useId, useState } from "react";
import { CalendarPlus, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

/** "Salvar na agenda": abre, no lugar, a escolha entre o Google Agenda e o arquivo que os outros leem. */
export function AgendaLinks({ id, google, className }: { id: number; google: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const panel = useId();

  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panel}
        onClick={() => setOpen(!open)}
        className="btn btn-line w-full"
      >
        <CalendarPlus aria-hidden className="h-4 w-4" />
        Salvar na agenda
        <ChevronDown aria-hidden className={cn("h-4 w-4", open && "rotate-180")} />
      </button>
      <div id={panel} className="unfold" data-open={open}>
        <div inert={!open}>
          <div className="grid grid-cols-2 gap-2 pt-2">
            <a href={google} target="_blank" rel="noopener noreferrer" className="btn btn-line px-2">
              Google
            </a>
            <a href={`/api/jogo/${id}/agenda`} className="btn btn-line px-2">
              Apple ou Outlook
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
