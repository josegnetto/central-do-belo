import { SoccerBall } from "@/components/icons/SoccerBall";
import { cn } from "@/lib/cn";

/** A bola que sai pela linha lateral: o desenho das páginas que não existem (404) ou não abriram. */
export function BallOut({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("relative h-28 overflow-hidden border border-line bg-paper-muted sm:h-36 md:h-44", className)}
    >
      {/* O gramado, em faixas como nos campinhos da escalação. */}
      <div className="absolute inset-y-0 left-0 w-[62%] border-r-4 border-white/75 bg-[repeating-linear-gradient(90deg,#10251c_0_3rem,#143023_3rem_6rem)]" />
      <div className="ball-out absolute bottom-5 left-[74%] sm:bottom-7">
        {/* O aro branco fecha o contorno: sem ele, os gomos pretos da borda somem no fundo escuro. */}
        <SoccerBall className="ball-spin h-12 w-12 rounded-full bg-white p-[3px] sm:h-16 sm:w-16" />
      </div>
    </div>
  );
}
