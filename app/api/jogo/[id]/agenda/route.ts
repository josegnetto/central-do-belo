import { getFixtureById } from "@/lib/football";
import { matchIcs, matchIcsName } from "@/lib/football/agenda";
import { getSiteUrl } from "@/lib/seo";

/**
 * O jogo como arquivo de agenda (.ics): no iPhone abre a tela de "adicionar
 * evento"; no computador, o Outlook ou o programa de agenda da pessoa.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const fixture = Number.isInteger(id) && id > 0 ? await getFixtureById(id) : undefined;
  if (!fixture || fixture.status !== "scheduled") return new Response("Jogo não encontrado.", { status: 404 });

  return new Response(matchIcs(fixture, getSiteUrl()), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `inline; filename="${matchIcsName(fixture)}"`,
      "Cache-Control": "public, max-age=300",
      "X-Robots-Tag": "noindex",
    },
  });
}
