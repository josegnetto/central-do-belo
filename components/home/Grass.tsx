import { BANDS, GRASS, LINES } from "@/components/home/pitch";

/** O campo em perspectiva. */
export function Grass() {
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
      <path d={GRASS} fill="#12291b" />
      <path d={BANDS} fill="#163121" />
      <path d={LINES} fill="none" stroke="rgba(255,255,255,0.34)" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
