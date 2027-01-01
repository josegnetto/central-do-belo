import { GRASS_BAND, GRASS_COLOR } from "@/lib/football/colors";
import { BANDS, GRASS, LINES } from "@/components/home/pitch";

/** O campo em perspectiva. O traço da cor do gramado é o que arredonda os cantos. */
export function Grass() {
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
      <path d={GRASS} fill={GRASS_COLOR} stroke={GRASS_COLOR} strokeWidth="12" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <path d={BANDS} fill={GRASS_BAND} />
      <path d={LINES} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
