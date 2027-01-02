import { createClient } from "@supabase/supabase-js";
import type { Poll } from "@/lib/arquibancada/shared";
import { getSupabaseAnonKey, getSupabaseUrl, isSupabaseConfigured } from "@/lib/supabase/env";
import type { Database } from "@/lib/supabase/types";
import { hashed } from "@/lib/voter";

const client = () =>
  createClient<Database>(getSupabaseUrl(), getSupabaseAnonKey(), { auth: { persistSession: false, autoRefreshToken: false } });

/** As perguntas, da aberta para as antigas. Null se o banco não respondeu ou a migração 0008 ainda não foi rodada. */
export async function getPolls(): Promise<Poll[] | null> {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await client().rpc("poll_results");
  if (error) {
    console.error("Arquibancada:", error.message);
    return null;
  }
  return data;
}

export type PollVoteStatus = "ok" | "limite" | "fechada";

export async function submitPollVote(pollId: number, choice: number, voter: { id: string; ip: string }): Promise<PollVoteStatus> {
  const { data, error } = await client().rpc("submit_poll_vote", {
    p_poll_id: pollId,
    p_choice: choice,
    p_voter_hash: await hashed(voter.id),
    p_ip_hash: await hashed(voter.ip),
  });
  if (error) throw new Error(error.message);
  return data as PollVoteStatus;
}
