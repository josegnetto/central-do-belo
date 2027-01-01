import { NextResponse, type NextRequest } from "next/server";
import { getFixtureById } from "@/lib/football";
import { getSquad } from "@/lib/football/squad";
import { snapshotFromVotes } from "@/lib/football/insights";
import { getFanVotes } from "@/lib/football/votes";

/**
 * Soma da escalação da torcida para um jogo, no formato que o cartão de
 * compartilhar usa ("sintonia com a torcida", "escolha ousada"). Só números
 * agregados: nada de voto individual sai daqui.
 */
export async function GET(request: NextRequest) {
  const id = Number(request.nextUrl.searchParams.get("jogo"));
  if (!Number.isInteger(id) || id <= 0 || !(await getFixtureById(id))) {
    return NextResponse.json({ error: "Jogo não encontrado." }, { status: 404 });
  }

  const [{ votes, source }, squad] = await Promise.all([getFanVotes(id), getSquad()]);
  return NextResponse.json(
    { ...snapshotFromVotes(votes, new Set(squad.map((p) => p.id))), source },
    { headers: { "Cache-Control": "public, max-age=60" } },
  );
}
