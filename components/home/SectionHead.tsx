import { ArrowRight } from "lucide-react";
import Link from "@/components/ui/SiteLink";
import { SectionTitle } from "@/components/ui/SectionTitle";

/** Título de uma seção da página inicial, com o botão que leva à página dela. */
export function SectionHead({ label, href, action }: { label: string; href: string; action: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
      <SectionTitle label={label} period />
      <Link href={href} className="btn btn-line">
        {action}
        <ArrowRight aria-hidden className="btn-arrow h-4 w-4" />
      </Link>
    </div>
  );
}
