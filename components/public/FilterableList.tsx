"use client";

import { useState } from "react";
import { Segmented } from "@/components/ui/Segmented";

const ALL = "tudo";

/** Lista pronta, vinda do servidor, com um filtro por grupo que não recarrega a página. */
export function FilterableList({
  label,
  groups,
  items,
}: {
  label: string;
  groups: { value: string; label: string }[];
  items: { id: string; group: string; node: React.ReactNode }[];
}) {
  const [value, setValue] = useState(ALL);
  const shown = value === ALL ? items : items.filter((item) => item.group === value);
  const count = (group: string) => items.filter((item) => item.group === group).length;

  return (
    <>
      {/* Com um grupo só, não há o que filtrar. */}
      {groups.length > 1 ? (
        <Segmented
          label={label}
          options={[{ value: ALL, label: `Tudo (${items.length})` }, ...groups].map((group) =>
            group.value === ALL ? group : { ...group, label: `${group.label} (${count(group.value)})` },
          )}
          value={value}
          onChange={setValue}
          className="flex-wrap gap-2"
        />
      ) : null}
      <ol key={value} className="swap-in mt-6 divide-y divide-line border-y border-line">
        {shown.map((item) => (
          <li key={item.id}>{item.node}</li>
        ))}
      </ol>
    </>
  );
}
