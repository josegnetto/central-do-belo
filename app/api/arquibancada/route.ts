import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getPolls, submitPollVote } from "@/lib/arquibancada/data";
import { MAX_OPTIONS } from "@/lib/arquibancada/shared";
import { readVoter, rememberVoter } from "@/lib/voter";

const voteSchema = z.object({ pollId: z.number().int().positive(), choice: z.number().int().min(0).max(MAX_OPTIONS - 1) });

const refuse = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

/** O voto da semana. Um por aparelho; votar de novo troca a resposta. Devolve a soma já com ele. */
export async function POST(request: NextRequest) {
  const parsed = voteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return refuse("Voto inválido.", 400);

  const voter = readVoter(request);
  try {
    const status = await submitPollVote(parsed.data.pollId, parsed.data.choice, voter);
    if (status === "fechada") return refuse("Essa votação já fechou. Recarregue para ver a nova pergunta.", 409);
    if (status === "limite") return refuse("Recebemos votos demais desta conexão. Tente mais tarde.", 429);
  } catch (error) {
    console.error("Voto da Arquibancada:", error);
    return refuse("Seu voto não entrou. Tente de novo em instantes.", 500);
  }

  const counts = (await getPolls())?.find((poll) => poll.id === parsed.data.pollId)?.counts ?? null;
  const response = NextResponse.json({ ok: true, counts });
  rememberVoter(response, voter.id);
  return response;
}
