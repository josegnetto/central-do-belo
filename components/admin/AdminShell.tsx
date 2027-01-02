import Link from "@/components/ui/SiteLink";
import { ArrowLeftRight, ChartColumn, Database, FilePlus2, LayoutDashboard, Shirt, Trophy, Users, Vote } from "lucide-react";
import { LogoutButton } from "@/components/admin/LogoutButton";
import { Logo } from "@/components/ui/Logo";

const LINKS = [
  { href: "/admin", label: "Publicações", Icon: LayoutDashboard },
  { href: "/admin/posts/new", label: "Nova publicação", Icon: FilePlus2 },
  { href: "/admin/elenco", label: "Elenco", Icon: Shirt },
  { href: "/admin/estatisticas", label: "Estatísticas", Icon: Trophy },
  { href: "/admin/mercado", label: "Mercado da Bola", Icon: ArrowLeftRight },
  { href: "/admin/escalacao", label: "Escalação da torcida", Icon: Users },
  { href: "/admin/arquibancada", label: "Arquibancada", Icon: Vote },
  { href: "/admin/relatorio", label: "Relatório", Icon: ChartColumn },
  { href: "/admin/dados", label: "Dados da API", Icon: Database },
];

export function AdminShell({
  email,
  children,
}: {
  email?: string | null;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-full">
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 pb-2 pt-4 md:px-6">
          <div className="flex items-center gap-2">
            <Logo href="/admin" />
            <span className="hidden text-sm font-medium text-muted sm:inline">· Admin</span>
          </div>
          <div className="flex items-center gap-4">
            {email ? <span className="hidden text-sm text-muted sm:inline">{email}</span> : null}
            <LogoutButton />
          </div>
        </div>
        {/* Numa linha só dela, que no celular arrasta para o lado: lá o menu antes nem aparecia. */}
        <nav aria-label="Painel" className="no-scrollbar mx-auto max-w-6xl overflow-x-auto px-4 md:px-6">
          <ul className="flex gap-5 whitespace-nowrap">
            {LINKS.map(({ href, label, Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex items-center gap-1.5 py-3 text-sm text-ink-soft transition-colors hover:text-accent"
                >
                  <Icon aria-hidden className="h-4 w-4" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 md:px-6">{children}</main>
    </div>
  );
}
