import { NextResponse } from "next/server";
import { getSummary } from "@/lib/relatorio/data";

export const dynamic = "force-dynamic";

/**
 * Os números principais do Relatório, para o widget do celular. Sem login: o
 * widget não consegue entrar no painel. Por isso só saem totais, nunca dado de
 * visitante, chave ou conteúdo do painel. A resposta é guardada por alguns
 * minutos em lib/page-cache.ts, para ninguém gastar a cota da Cloudflare.
 */
export async function GET() {
  const headers = { "cache-control": "no-store", "x-robots-tag": "noindex" };
  const summary = await getSummary().catch((error: Error) => {
    console.error("Resumo do relatório:", error.message);
    return null;
  });
  if (!summary) return NextResponse.json({ error: "Números fora do ar. Tente daqui a pouco." }, { status: 503, headers });
  return NextResponse.json(summary, { headers });
}
