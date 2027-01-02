import { GRASS_BAND, GRASS_COLOR } from "@/lib/football/colors";

/** O gol visto da marca do pênalti, nas medidas do desenho (400 × 340). */
export const GOAL = { left: 40, right: 360, top: 74, bottom: 212 };
export const SPOT = { x: 200, y: 304 };

const ROWS = 4;
const PER_ROW = 24;
/** A torcida: preto, branco e vermelho, sempre nos mesmos lugares. */
const FANS = Array.from({ length: ROWS * PER_ROW }, (_, i) => {
  const row = Math.floor(i / PER_ROW);
  return {
    x: (i % PER_ROW) * 17.4 + (row % 2) * 8.7 - 2,
    y: 12 + row * 15,
    color: ["#3a3a3a", "#e9e5df", "#2c2c2c", "#c0231b", "#3a3a3a", "#8d8a85", "#2c2c2c"][(i * 5 + row * 3) % 7],
    wait: (i * 37) % 260,
  };
});

/** Arquibancada, gramado e gol. Com `party`, a torcida pula. */
export function Stadium({ party = false, shaking = false }: { party?: boolean; shaking?: boolean }) {
  const { left, right, top, bottom } = GOAL;
  const net = [
    ...Array.from({ length: 15 }, (_, i) => `M${left + (i + 1) * 20} ${top}V${bottom}`),
    ...Array.from({ length: 6 }, (_, i) => `M${left} ${top + (i + 1) * 20}H${right}`),
  ].join("");
  return (
    <>
      <rect width="400" height="340" fill="#111" />
      {FANS.map((fan, i) => (
        <g key={i} className={party ? "fan-jump" : undefined} style={{ animationDelay: `${fan.wait}ms` }}>
          <circle cx={fan.x} cy={fan.y} r="4.2" fill={fan.color} />
          <path d={`M${fan.x - 7} ${fan.y + 15}v-5a7 5.5 0 0 1 14 0v5z`} fill={fan.color} />
        </g>
      ))}
      <rect y="68" width="400" height="144" fill="#161616" />
      <rect y="206" width="400" height="134" fill={GRASS_COLOR} />
      <path d="M0 226h400v20H0zM0 272h400v32H0z" fill={GRASS_BAND} />
      <path d="M0 212H400M-30 340 30 212M430 340 370 212" stroke="#fff" strokeOpacity=".6" strokeWidth="2" fill="none" />
      <ellipse cx={SPOT.x} cy={SPOT.y + 13} rx="9" ry="3" fill="#fff" fillOpacity=".7" />
      <rect x={left} y={top} width={right - left} height={bottom - top} fill="#0a0a0a" />
      <path d={net} className={shaking ? "net-shake" : undefined} stroke="#fff" strokeOpacity=".2" strokeWidth="1" fill="none" />
      <path d={`M${left} ${bottom}V${top}H${right}V${bottom}`} stroke="#f4f2ef" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" fill="none" />
    </>
  );
}

/** O goleiro em pé, com o centro do corpo em 0,0. */
export function Keeper() {
  return (
    <g strokeLinecap="round" fill="none">
      <path d="M-7 20-13 52M7 20 13 52" stroke="#f4f2ef" strokeWidth="9" />
      <path d="M-13 54h-7M13 54h7" stroke="#e8352b" strokeWidth="8" />
      <path d="M-12-14-27-34M12-14 27-34" stroke="#e8352b" strokeWidth="10" />
      <rect x="-15" y="-22" width="30" height="32" rx="7" fill="#e8352b" />
      <path d="M-14 8h28l3 18H2l-2-8-2 8h-15z" fill="#f4f2ef" />
      <circle cx="0" cy="-36" r="10.5" fill="#b9825d" />
      <path d="M-10.5-37a10.5 10.5 0 0 1 21 0c-5-4-16-4-21 0z" fill="#1d1512" />
      <circle cx="-30" cy="-39" r="7.5" fill="#fff" />
      <circle cx="30" cy="-39" r="7.5" fill="#fff" />
    </g>
  );
}

/** A bola, com o centro em 0,0 e raio 14. */
export function Ball() {
  return (
    <g>
      <circle r="14" fill="#fff" />
      <path d="M0-6 5.7-1.9 3.5 4.9h-7L-5.7-1.9z" fill="#111" />
      <path d="M0-6V-14M5.7-1.9 13.3-4.3M3.5 4.9 8.2 11.3M-3.5 4.9-8.2 11.3M-5.7-1.9-13.3-4.3" stroke="#111" strokeWidth="1.6" />
      <circle r="14" fill="none" stroke="#111" strokeOpacity=".35" />
    </g>
  );
}
