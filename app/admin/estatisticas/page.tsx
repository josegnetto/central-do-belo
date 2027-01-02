import type { Metadata } from "next";
import Link from "@/components/ui/SiteLink";
import { ArrowRight, Check, ChevronDown, ClipboardPaste, ExternalLink, Info, MousePointerClick, Pencil } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { DeleteSheet } from "@/components/admin/estatisticas/DeleteSheet";
import { TeamCrest } from "@/components/football/TeamCrest";
import { requireAdminUser } from "@/lib/auth";
import { dayOf, getSheets, seasonOf } from "@/lib/estatisticas/data";
import { isCovered, sheetId } from "@/lib/estatisticas/shared";
import { getFixtures } from "@/lib/football";
import type { Fixture } from "@/lib/football/types";

export const metadata: Metadata = { title: "Estatísticas" };

const DATE = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });
const date = (iso: string) => DATE.format(new Date(`${iso}T00:00:00Z`));
const players = (n: number) => `${n} ${n === 1 ? "jogador" : "jogadores"}`;

const gameHref = (f: Fixture) => `/admin/estatisticas/jogo/${f.id}`;

function Score({ game }: { game: Fixture }) {
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 font-display font-bold text-ink">
      <span className="max-sm:hidden">
        <TeamCrest team={game.home} size="sm" />
      </span>
      {game.home.name}
      <span className="tabular-nums">
        {game.homeGoals} × {game.awayGoals}
      </span>
      <span className="max-sm:hidden">
        <TeamCrest team={game.away} size="sm" />
      </span>
      {game.away.name}
    </span>
  );
}

export default async function AdminEstatisticasPage() {
  const user = await requireAdminUser();
  const [{ sheets, editable, tableMissing, down }, fixtures] = await Promise.all([getSheets(), getFixtures()]);

  const played = fixtures
    .filter((f) => f.status === "finished")
    .sort((a, b) => b.kickoff.localeCompare(a.kickoff))
    .map((game) => {
      const about = { season: seasonOf(game), competition: game.competition.id, happened_on: dayOf(game) };
      const id = sheetId(about.season, about.competition, game.id);
      return { game, id, sheet: sheets.find((s) => s.id === id), covered: isCovered(about, sheets) };
    });
  const season = played[0] ? seasonOf(played[0].game) : null;
  // Os do ano que ainda faltam; os já lançados ficam à mão em qualquer ano.
  const missing = played.filter((p) => !p.sheet && !p.covered && seasonOf(p.game) === season);
  const filled = played.filter((p) => p.sheet);
  const [next, ...others] = missing;
  const totals = sheets.filter((s) => s.fixture_id === null).reverse();

  return (
    <AdminShell email={user.email}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold text-ink">Estatísticas</h1>
          <p className="mt-2 text-ink-soft">
            Jogos, minutos, gols, assistências e cartões de cada jogador. Você lança, e o site soma e monta o ranking
            sozinho.
          </p>
        </div>
        <Link
          href="/estatisticas"
          target="_blank"
          className="inline-flex items-center gap-1.5 py-2 text-sm text-ink-soft hover:text-accent"
        >
          Ver no site
          <ExternalLink aria-hidden className="h-3.5 w-3.5" />
        </Link>
      </div>

      {tableMissing ? (
        <p className="mt-6 flex items-start gap-2.5 border border-accent/40 bg-accent-soft px-4 py-3 text-sm text-ink-soft">
          <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span>
            Falta um passo para liberar esta página: rode o arquivo{" "}
            <code className="text-ink">supabase/migrations/0007_player_stats.sql</code> no SQL Editor do Supabase e
            recarregue. Enquanto isso, dá para ver as telas, mas nada é salvo.
          </span>
        </p>
      ) : down ? (
        <p role="alert" className="mt-6 border border-accent/40 bg-accent-soft px-4 py-3 text-sm text-ink-soft">
          O banco de dados não respondeu. Recarregue a página em um minuto.
        </p>
      ) : !editable ? (
        <p className="mt-6 text-sm text-muted">Modo de exemplo: sem Supabase, nada é salvo.</p>
      ) : null}

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <section className="flex flex-col border border-line p-5 sm:p-7">
          <MousePointerClick aria-hidden className="h-7 w-7 text-accent" />
          <h2 className="mt-4 text-xl font-bold text-ink">Depois de cada jogo</h2>
          <p className="mt-1.5 text-ink-soft">
            Toque na foto de quem jogou, de quem entrou e de quem fez gol. Leva uns dois minutos.
          </p>
          <div className="mt-auto pt-6">
            {next ? (
              <>
                <p className="text-sm text-muted">
                  {others.length > 0 ? "O mais recente que falta" : "Falta este"} · {next.game.competition.shortName},{" "}
                  {date(dayOf(next.game))}
                </p>
                <p className="mt-2 text-lg">
                  <Score game={next.game} />
                </p>
                <Link href={gameHref(next.game)} className="btn btn-solid mt-5 w-full sm:w-auto">
                  Lançar este jogo
                  <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
                </Link>
              </>
            ) : (
              <p className="flex items-center gap-2 font-semibold text-ink">
                <Check aria-hidden className="h-5 w-5 text-accent" strokeWidth={3} />
                Tudo em dia. O próximo jogo aparece aqui quando acabar.
              </p>
            )}
          </div>
        </section>

        <section className="flex flex-col border border-line p-5 sm:p-7">
          <ClipboardPaste aria-hidden className="h-7 w-7 text-accent" />
          <h2 className="mt-4 text-xl font-bold text-ink">Já tem a planilha pronta?</h2>
          <p className="mt-1.5 text-ink-soft">
            Copie a tabela no Excel ou no Google Planilhas e cole aqui. O site entende as colunas.
          </p>
          <ul className="mt-5 divide-y divide-line border-y border-line empty:hidden">
            {totals.map((sheet) => (
              <li key={sheet.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                <span>
                  <span className="block font-semibold text-ink">{sheet.title}</span>
                  <span className="block text-sm text-muted">
                    {players(sheet.lines.length)}, conta até {date(sheet.happened_on)}
                  </span>
                </span>
                <span className="flex items-center gap-1">
                  <Link
                    href={`/admin/estatisticas/planilha?folha=${encodeURIComponent(sheet.id)}`}
                    className="inline-flex min-h-11 items-center gap-1.5 px-3 text-sm font-semibold text-ink hover:text-accent"
                  >
                    <Pencil aria-hidden className="h-4 w-4" />
                    Corrigir
                  </Link>
                  <DeleteSheet id={sheet.id} title={sheet.title} disabled={!editable} />
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-6">
            <Link href="/admin/estatisticas/planilha" className="btn btn-line w-full sm:w-auto">
              Colar planilha
              <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>

      {others.length > 0 ? (
        <details className="fold group mt-8 border-y border-line">
          <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 font-semibold text-ink hover:text-accent">
            <span>
              Outros jogos sem números <span className="font-normal text-muted">{others.length}</span>
            </span>
            <ChevronDown aria-hidden className="h-4 w-4 transition-transform duration-300 group-open:rotate-180" />
          </summary>
          <ul className="divide-y divide-line border-t border-line">
            {others.map(({ game }) => (
              <li key={game.id} className="flex items-center justify-between gap-4 py-3">
                <span className="min-w-0">
                  <Score game={game} />
                  <span className="mt-1 block text-sm text-muted">
                    {game.competition.shortName}, {date(dayOf(game))}
                  </span>
                </span>
                <Link
                  href={gameHref(game)}
                  className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-semibold text-ink hover:text-accent"
                >
                  Lançar
                  <ArrowRight aria-hidden className="h-4 w-4" />
                </Link>
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      {filled.length > 0 ? (
        <section className="mt-12">
          <h2 className="text-lg font-bold text-ink">
            Jogos lançados <span className="font-normal text-muted">{filled.length}</span>
          </h2>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {filled.map(({ game, id, sheet, covered }) => (
              <li key={id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3">
                <span>
                  <Score game={game} />
                  <span className="mt-1 block text-sm text-muted">
                    {game.competition.shortName}, {date(dayOf(game))} · {players(sheet!.lines.length)}
                    {covered ? " · já está na planilha, não soma de novo" : ""}
                  </span>
                </span>
                <span className="flex items-center gap-1">
                  <Link
                    href={gameHref(game)}
                    className="inline-flex min-h-11 items-center gap-1.5 px-3 text-sm font-semibold text-ink hover:text-accent"
                  >
                    <Pencil aria-hidden className="h-4 w-4" />
                    Corrigir
                  </Link>
                  <DeleteSheet id={id} title={sheet!.title} disabled={!editable} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </AdminShell>
  );
}
