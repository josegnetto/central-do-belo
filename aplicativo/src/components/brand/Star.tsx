import Svg, { Path } from "react-native-svg";

/** As cinco faces da estrela do Belo, cada uma com a sua cor chapada. */
export const FACETS = [
  "M50,55 L39,39 L50,5 L61,39 Z",
  "M50,55 L61,39 L98,39 L68,60 Z",
  "M50,55 L68,60 L79,95 L50,74 Z",
  "M50,55 L50,74 L21,95 L32,60 Z",
  "M50,55 L32,60 L2,39 L39,39 Z",
];
export const STAR_COLORS = ["#ff7a6d", "#ee3d32", "#bf271e", "#861812", "#a82018"];
/** Para ficar por cima do cartão vermelho, só como desenho de fundo. */
const ON_RED = ["#c4261d", "#cb2920", "#b3221a", "#a01c14", "#bb241b"];

interface Props {
  size: number;
  tone?: "brand" | "onRed";
}

export function Star({ size, tone = "brand" }: Props) {
  const palette = tone === "brand" ? STAR_COLORS : ON_RED;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {FACETS.map((d, i) => (
        <Path key={d} d={d} fill={palette[i]} stroke={palette[i]} strokeWidth={0.4} strokeLinejoin="round" />
      ))}
    </Svg>
  );
}
