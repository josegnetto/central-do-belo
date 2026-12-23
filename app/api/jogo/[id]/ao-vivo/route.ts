import { NextResponse, type NextRequest } from "next/server";
import { IS_SAMPLE_DATA, MATCH_WINDOW_MS, getFixtureById } from "@/lib/football";

/**
 * Placar ao vivo de um jogo do Belo, para a barra, o cartão e a página do jogo.
 *
 * O navegador pergunta aqui (a cada 30 s, só durante o jogo) e nunca à
 * API-Football: a chave fica no servidor, e a resposta da API é guardada por
 * 30 s e dividida entre todos os visitantes (ver lib/football/api/client.ts).
 *
 * Só responde para jogos do Belo e perto do horário deles, para ninguém usar a
 * rota para gastar a cota da API com outros jogos.
 */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (IS_SAMPLE_DATA) return NextResponse.json({ state: null });

  const fixture = Number.isInteger(id) && id > 0 ? await getFixtureById(id) : undefined;
  if (!fixture) return NextResponse.json({ error: "Jogo não encontrado." }, { status: 404 });

  const kickoff = Date.parse(fixture.kickoff);
  const now = Date.now();
  // Da meia hora antes do apito até uma hora depois do fim previsto (atrasos, prorrogação, pênaltis).
  if (now < kickoff - 30 * 60_000 || now > kickoff + MATCH_WINDOW_MS + 60 * 60_000) {
    return NextResponse.json({ state: null }, { headers: { "Cache-Control": "public, max-age=60" } });
  }

  try {
    const { apiLive } = await import("@/lib/football/api");
    const state = await apiLive(id);
    return NextResponse.json({ state }, { headers: { "Cache-Control": "public, max-age=15" } });
  } catch (error) {
    console.error(`[ao-vivo] ${(error as Error).message}`);
    return NextResponse.json({ state: null }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
