import { Posters } from "@/components/minigames/Posters";
import { SectionHead } from "@/components/home/SectionHead";
import { getPool } from "@/lib/minigames/data";

/** Os minigames na página inicial. */
export async function MinigamesHome() {
  const { players } = await getPool();
  if (players.length < 2) return null;
  return (
    <section aria-label="Minigames" className="py-10 md:py-14">
      <SectionHead label="Minigames" href="/minigames" action="Ver todos" />
      <div className="mt-7 md:mt-9">
        <Posters pool={players} />
      </div>
    </section>
  );
}
