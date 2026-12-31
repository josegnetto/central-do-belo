"use client";

import { useEffect, useState } from "react";

/** Índice de uma página de texto, que marca o trecho que está sendo lido. */
export function SectionIndex({ items }: { items: { id: string; title: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    // Vale o trecho que cruza a faixa logo abaixo do cabeçalho.
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: "-20% 0px -70% 0px" },
    );
    items.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, [items]);

  return (
    <ol className="border-l border-line">
      {items.map(({ id, title }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={id === active ? "location" : undefined}
            className="relative block py-2 pl-4 text-sm leading-snug text-muted transition-colors duration-300 before:absolute before:inset-y-0 before:-left-px before:w-0.5 before:origin-top before:scale-y-0 before:bg-accent before:transition-transform before:duration-300 hover:text-ink aria-[current]:text-ink aria-[current]:before:scale-y-100 motion-reduce:before:transition-none"
          >
            {title}
          </a>
        </li>
      ))}
    </ol>
  );
}
