import { NextResponse, type NextRequest } from "next/server";
import { getFixtureById, getMatchState, isSampleData } from "@/lib/football";

const MINUTE = 60_000;

/**
 * Placar ao vivo de um jogo do Belo, para a barra, o cartão e a página do jogo.
 *
 * O navegador pergunta aqui (só durante o jogo) e nunca à API-Football: a chave
 * fica no servidor, e a resposta da API é guardada por 30 s e dividida entre
 * todos os visitantes (ver lib/football/api/client.ts).
 *
 * Só responde para jogos do Belo e perto do horário deles, para ninguém usar a
 * rota para gastar a cota da API com outros jogos.
 */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (isSampleData()) return NextResponse.json({ state: null });

  const fixture = Number.isInteger(id) && id > 0 ? await getFixtureById(id) : undefined;
  if (!fixture) return NextResponse.json({ error: "Jogo não encontrado." }, { status: 404 });

  // Da meia hora antes do apito até três horas depois (atrasos, prorrogação, pênaltis).
  const elapsed = Date.now() - Date.parse(fixture.kickoff);
  const near = elapsed > -30 * MINUTE && elapsed < 180 * MINUTE;
  return NextResponse.json(
    { state: near ? await getMatchState(fixture) : null },
    { headers: { "Cache-Control": `public, max-age=${near ? 15 : 60}` } },
  );
}
