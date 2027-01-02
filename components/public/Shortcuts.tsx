import {
  ArrowLeftRight,
  ArrowRight,
  BookOpenText,
  CalendarDays,
  ChartNoAxesColumn,
  Gamepad2,
  Landmark,
  ListOrdered,
  PlaneTakeoff,
  Shirt,
  Vote,
  type LucideIcon,
} from "lucide-react";
import Link from "@/components/ui/SiteLink";
import { CLUB_LINKS, MATCH_LINKS } from "@/lib/constants";
import { normalize } from "@/lib/football/text";
import { cn } from "@/lib/cn";

type MatchLink = (typeof MATCH_LINKS)[number] | (typeof CLUB_LINKS)[number];

/** Ícone de cada página do menu e as palavras de quem está procurando por ela. */
const EXTRAS: Record<MatchLink["href"], { icon: LucideIcon; words: string }> = {
  "/calendario": { icon: CalendarDays, words: "calendario jogo jogos proximo horario data agenda resultado resultados" },
  "/tabela": { icon: ListOrdered, words: "tabela classificacao pontos pontuacao grupo lider" },
  "/estatisticas": {
    icon: ChartNoAxesColumn,
    words: "estatistica estatisticas artilheiro artilharia artilheiros assistencia assistencias garcom goleador cartoes",
  },
  "/escalacao": { icon: Shirt, words: "escalacao escalar escale titular titulares" },
  "/mercado": { icon: ArrowLeftRight, words: "mercado elenco contratacao contratacoes reforco reforcos transferencia" },
  "/minigames": { icon: Gamepad2, words: "minigame minigames game games jogar penalti quiz adivinhar desafio" },
  "/historia": { icon: Landmark, words: "historia fundacao titulos titulo trofeu trofeus idolo idolos camisas estrela 1931 1980" },
  "/arquibancada": { icon: Vote, words: "arquibancada votacao votar voto enquete pesquisa opiniao" },
  "/onde-anda": { icon: PlaneTakeoff, words: "anda paradeiro ex exjogador exjogadores aposentado" },
  "/belo-de-a-a-z": { icon: BookOpenText, words: "guia glossario apelido apelidos mascote rival rivais classico significado" },
};

/** A página que responde à busca melhor do que uma matéria ("tabela", "próximo jogo"). */
export function shortcutFor(query: string): MatchLink | undefined {
  const asked = normalize(query).split(" ");
  return [...MATCH_LINKS, ...CLUB_LINKS].find(({ href }) => EXTRAS[href].words.split(" ").some((word) => asked.includes(word)));
}

export function Shortcut({ link: { href, label, description }, className }: { link: MatchLink; className?: string }) {
  const { icon: Icon } = EXTRAS[href];
  return (
    <Link href={href} className={cn("row-link group flex items-center gap-4 px-3 py-4", className)}>
      <Icon aria-hidden className="h-5 w-5 shrink-0 text-accent" />
      <span className="min-w-0 flex-1">
        <span className="block font-display text-base font-bold leading-tight text-ink">{label}</span>
        <span className="mt-1 block text-sm leading-snug text-muted">{description}</span>
      </span>
      <ArrowRight
        aria-hidden
        className="h-4 w-4 shrink-0 text-muted transition duration-300 group-hover:translate-x-1 group-hover:text-accent"
      />
    </Link>
  );
}

/** As páginas do Belo em campo em lista: na busca, no 404 e na tela de erro. */
export function Shortcuts({ className }: { className?: string }) {
  return (
    <ul className={cn("divide-y divide-line border-y border-line", className)}>
      {MATCH_LINKS.map((link) => (
        <li key={link.href}>
          <Shortcut link={link} />
        </li>
      ))}
    </ul>
  );
}
