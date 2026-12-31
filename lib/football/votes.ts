import { createClient as createPublicClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/lib/supabase/types";
import { getSupabaseAnonKey, getSupabaseUrl, isSupabaseConfigured } from "@/lib/supabase/env";
import { FORMATIONS, FORMATION_IDS, type FanVote, type SquadPlayer } from "./lineup";
import { sampleFanVotes } from "./sample";
import { isSampleData } from "./mode";

export const submissionSchema = z.object({
  fixtureId: z.number().int().positive(),
  formation: z.enum(FORMATION_IDS as [string, ...string[]]),
  players: z
    .array(z.object({ slot: z.string().max(20), playerId: z.number().int().positive() }))
    .length(11),
  captain: z.number().int().positive().nullable().optional(),
});

export type Submission = z.infer<typeof submissionSchema>;

/**
 * Confere se a escalação fecha com a formação (uma pessoa em cada vaga) e se
 * todos os jogadores são do elenco, sem repetir ninguém.
 */
export function checkLineup(submission: Submission, squad: SquadPlayer[]): string | null {
  const slots = new Set(FORMATIONS[submission.formation].slots.map((slot) => slot.id));
  const sent = new Set(submission.players.map((p) => p.slot));
  if (sent.size !== slots.size || [...sent].some((slot) => !slots.has(slot))) {
    return "A escalação não fecha com a formação escolhida.";
  }
  const ids = submission.players.map((p) => p.playerId);
  if (new Set(ids).size !== ids.length) return "Um jogador aparece duas vezes.";
  if (submission.captain != null && !ids.includes(submission.captain)) return "O capitão precisa estar em campo.";
  const squadIds = new Set(squad.map((p) => p.id));
  if (ids.some((id) => !squadIds.has(id))) return "Há um jogador que não é do elenco.";
  return null;
}

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * O sal impede que alguém recupere o IP ou o cookie a partir do resumo gravado.
 * Defina VOTE_SALT nos segredos do Worker; o valor padrão serve para a prévia.
 */
function salt(): string {
  return process.env.VOTE_SALT || "central-do-belo-escalacao";
}

export type SubmitStatus = "ok" | "limite" | "nao_gravado";

/**
 * Grava o voto pela função `submit_fan_lineup` do banco. Enquanto a migração
 * 0003 não tiver sido rodada (ou o Supabase não estiver configurado), a prévia
 * responde "nao_gravado" em vez de erro, para o fluxo do torcedor continuar
 * demonstrável.
 */
export async function submitFanLineup(
  submission: Submission,
  voterId: string,
  ip: string,
): Promise<SubmitStatus> {
  if (!isSupabaseConfigured()) return "nao_gravado";

  const { data, error } = await publicClient().rpc("submit_fan_lineup", {
    p_fixture_id: submission.fixtureId,
    p_formation: submission.formation,
    p_players: submission.players,
    p_captain: submission.captain ?? null,
    p_voter_hash: await sha256(`${voterId}|${salt()}`),
    p_ip_hash: await sha256(`${ip}|${salt()}`),
  });

  if (error) {
    // Função ainda não criada no banco: só aceitável enquanto é prévia.
    if (isSampleData()) return "nao_gravado";
    throw new Error(error.message);
  }
  return data === "limite" ? "limite" : "ok";
}

export interface FanVotesResult {
  votes: FanVote[];
  /** "exemplo" quando ainda não há voto real e o site mostra votos inventados. */
  source: "banco" | "exemplo";
}

function publicClient() {
  return createPublicClient<Database>(getSupabaseUrl(), getSupabaseAnonKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Cache curto por instância do Worker: o cartão de compartilhar consulta a
// soma a cada abertura, e ela não precisa estar atualizada ao segundo.
const cache = new Map<number, { at: number; value: FanVotesResult }>();
const CACHE_MS = 60_000;

export async function getFanVotes(fixtureId: number): Promise<FanVotesResult> {
  const hit = cache.get(fixtureId);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.value;

  let value: FanVotesResult = isSampleData()
    ? { votes: sampleFanVotes(), source: "exemplo" }
    : { votes: [], source: "banco" };

  if (isSupabaseConfigured()) {
    const { data, error } = await publicClient().rpc("fan_lineup_votes", { p_fixture_id: fixtureId });
    // Banco fora do ar: vale a última contagem conhecida, não um zero.
    if (error) value = hit?.value ?? value;
    else if (data && data.length > 0) value = { votes: data as FanVote[], source: "banco" };
  }

  cache.set(fixtureId, { at: Date.now(), value });
  return value;
}
