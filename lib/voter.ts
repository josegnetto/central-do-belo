import type { NextRequest, NextResponse } from "next/server";

/**
 * Quem vota no site, sem login: um número aleatório guardado num cookie do
 * aparelho. No banco só entram resumos irreversíveis dele e do IP.
 */
const VOTER_COOKIE = "cdb_torcedor";

/**
 * O sal impede que alguém recupere o IP ou o cookie a partir do resumo gravado.
 * Defina VOTE_SALT nos segredos do Worker; o valor padrão serve para a prévia.
 */
const salt = () => process.env.VOTE_SALT || "central-do-belo-escalacao";

export async function hashed(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${text}|${salt()}`));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function readVoter(request: NextRequest): { id: string; ip: string } {
  const existing = request.cookies.get(VOTER_COOKIE)?.value;
  return {
    id: existing && /^[0-9a-f-]{36}$/.test(existing) ? existing : crypto.randomUUID(),
    ip:
      request.headers.get("cf-connecting-ip") ??
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      "desconhecido",
  };
}

export function rememberVoter(response: NextResponse, id: string) {
  response.cookies.set(VOTER_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });
}
