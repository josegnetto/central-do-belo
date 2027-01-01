import type { Metadata } from "next";

// O painel depende da sessão de cada requisição: nunca deve ser pré-gerado no
// build (que roda sem as variáveis do Supabase) nem cacheado entre usuários.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Painel administrativo",
    template: "%s | Painel administrativo",
  },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // flex-1: o fundo do painel vai até o fim da tela, mesmo com pouco conteúdo.
  return <div className="flex-1 bg-paper-muted">{children}</div>;
}
