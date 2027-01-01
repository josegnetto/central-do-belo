import Link from "@/components/ui/SiteLink";
import { ArrowLeftRight, ChevronRight, FilePlus2, Pencil, Shirt } from "lucide-react";
import { requireAdminUser } from "@/lib/auth";
import { listPostsForAdmin } from "@/lib/posts";
import { CATEGORIES, getCategoryByValue } from "@/lib/constants";
import type { PostCategory, PostStatus } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";
import { DeletePostButton } from "@/components/admin/DeletePostButton";

const STATUS_LABEL: Record<PostStatus, string> = {
  draft: "Rascunho",
  scheduled: "Agendado",
  published: "Publicado",
};

/** O que mais se faz no painel, em botões grandes logo na entrada. */
const SHORTCUTS = [
  { href: "/admin/posts/new", label: "Nova publicação", hint: "Escrever uma notícia", Icon: FilePlus2 },
  { href: "/admin/elenco", label: "Elenco", hint: "Nome, camisa e foto dos jogadores", Icon: Shirt },
  { href: "/admin/mercado", label: "Mercado da Bola", hint: "Quem chega e quem sai do Belo", Icon: ArrowLeftRight },
];

interface PageProps {
  searchParams: Promise<{ status?: string; category?: string }>;
}

export default async function AdminDashboardPage({ searchParams }: PageProps) {
  const user = await requireAdminUser();
  const { status, category } = await searchParams;

  const posts = await listPostsForAdmin({
    status: status as PostStatus | undefined,
    category: category as PostCategory | undefined,
  });

  function filterHref(next: { status?: string | null; category?: string | null }) {
    const params = new URLSearchParams();
    const nextStatus = next.status === null ? undefined : (next.status ?? status);
    const nextCategory = next.category === null ? undefined : (next.category ?? category);
    if (nextStatus) params.set("status", nextStatus);
    if (nextCategory) params.set("category", nextCategory);
    const qs = params.toString();
    return qs ? `/admin?${qs}` : "/admin";
  }

  return (
    <AdminShell email={user.email}>
      <ul className="mb-10 grid gap-2 md:grid-cols-3 md:gap-4">
        {SHORTCUTS.map(({ href, label, hint, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="group flex h-full items-center gap-4 border border-line bg-paper p-4 transition-colors hover:border-accent"
            >
              <Icon aria-hidden className="h-6 w-6 shrink-0 text-accent" />
              <span className="min-w-0 flex-1">
                <span className="block font-display font-bold text-ink">{label}</span>
                <span className="block text-sm text-muted">{hint}</span>
              </span>
              <ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-muted group-hover:text-accent" />
            </Link>
          </li>
        ))}
      </ul>

      <h1 className="mb-6 text-2xl font-bold text-ink">Publicações</h1>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          href={filterHref({ status: null })}
          className={`rounded-sm px-3 py-1.5 text-xs font-medium ${!status ? "bg-accent text-paper" : "border border-line text-ink-soft hover:border-accent hover:text-accent"}`}
        >
          Todos os status
        </Link>
        {(Object.keys(STATUS_LABEL) as PostStatus[]).map((s) => (
          <Link
            key={s}
            href={filterHref({ status: s })}
            className={`rounded-sm px-3 py-1.5 text-xs font-medium ${status === s ? "bg-accent text-paper" : "border border-line text-ink-soft hover:border-accent hover:text-accent"}`}
          >
            {STATUS_LABEL[s]}
          </Link>
        ))}
        <span className="mx-1 w-px bg-line" />
        {CATEGORIES.map((c) => (
          <Link
            key={c.value}
            href={filterHref({ category: c.value })}
            className={`rounded-sm px-3 py-1.5 text-xs font-medium ${category === c.value ? "bg-accent text-paper" : "border border-line text-ink-soft hover:border-accent hover:text-accent"}`}
          >
            {c.label}
          </Link>
        ))}
      </div>

      <div className="shadow-soft overflow-hidden rounded-md border border-line bg-paper">
        {/* No celular só cabem o título e os botões: o resto desce para baixo do título. */}
        <table className="w-full text-left text-sm">
          <thead className="hidden border-b border-line bg-paper-muted text-xs uppercase tracking-wide text-muted md:table-header-group">
            <tr>
              <th className="px-4 py-3 font-medium">Título</th>
              <th className="px-4 py-3 font-medium">Categoria</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Data</th>
              <th className="px-4 py-3 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {posts.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted">
                  Nenhuma publicação encontrada.
                </td>
              </tr>
            ) : (
              posts.map((post) => (
                <tr key={post.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 md:max-w-xs md:truncate">
                    <Link href={`/admin/posts/${post.id}/edit`} className="font-medium text-ink hover:text-accent">
                      {post.title}
                    </Link>
                    <p className="mt-1 text-xs text-muted md:hidden">
                      <span className={post.status === "published" ? "text-accent" : "text-ink-soft"}>
                        {STATUS_LABEL[post.status]}
                      </span>{" "}
                      · {getCategoryByValue(post.category).label} ·{" "}
                      {formatDateTime(post.published_at ?? post.created_at)}
                    </p>
                  </td>
                  <td className="hidden px-4 py-3 text-ink-soft md:table-cell">
                    {getCategoryByValue(post.category).label}
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <Badge tone={post.status === "published" ? "accent" : "muted"}>
                      {STATUS_LABEL[post.status]}
                    </Badge>
                  </td>
                  <td className="hidden px-4 py-3 text-ink-soft md:table-cell">
                    {formatDateTime(post.published_at ?? post.created_at)}
                  </td>
                  <td className="py-3 pl-1 pr-3 md:px-4">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/posts/${post.id}/edit`}
                        aria-label={`Editar: ${post.title}`}
                        className="flex h-10 w-10 items-center justify-center rounded-sm text-ink-soft hover:bg-paper-muted"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <DeletePostButton id={post.id} title={post.title} />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
