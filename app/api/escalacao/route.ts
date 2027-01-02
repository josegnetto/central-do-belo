import { NextResponse, type NextRequest } from "next/server";
import { getFixtureById, isVotingOpen } from "@/lib/football";
import { getSquad } from "@/lib/football/squad";
import { checkLineup, submissionSchema, submitFanLineup } from "@/lib/football/votes";
import { readVoter, rememberVoter } from "@/lib/voter";

/**
 * Recebe a escalação de um torcedor. Um voto por aparelho e por jogo, ligado a
 * um cookie aleatório; mandar de novo só troca a escalação anterior. Fecha no
 * apito inicial.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Envio inválido." }, { status: 400 });
  }

  const parsed = submissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Escalação incompleta." }, { status: 400 });
  }

  const fixture = await getFixtureById(parsed.data.fixtureId);
  if (!fixture) {
    return NextResponse.json({ ok: false, error: "Jogo não encontrado." }, { status: 404 });
  }
  if (!isVotingOpen(fixture)) {
    const error =
      fixture.status === "postponed" || fixture.status === "cancelled"
        ? "Este jogo saiu do calendário, e a votação dele foi suspensa."
        : "A bola já rolou: a votação deste jogo fechou no apito inicial.";
    return NextResponse.json({ ok: false, error }, { status: 409 });
  }

  const problem = checkLineup(parsed.data, await getSquad());
  if (problem) return NextResponse.json({ ok: false, error: problem }, { status: 400 });

  const voter = readVoter(request);

  let status;
  try {
    status = await submitFanLineup(parsed.data, voter.id, voter.ip);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Não deu para registrar agora. Tente de novo em instantes." },
      { status: 500 },
    );
  }

  if (status === "limite") {
    return NextResponse.json(
      { ok: false, error: "Recebemos envios demais desta conexão. Tente mais tarde." },
      { status: 429 },
    );
  }

  const response = NextResponse.json({ ok: true, stored: status === "ok" });
  rememberVoter(response, voter.id);
  return response;
}
