import Svg, { Ellipse, G, Path, Text as SvgText } from "react-native-svg";
import { bebasWidth } from "@/theme/bebas";
import { BEBAS } from "@/components/ui/Text";
import { FACETS, STAR_COLORS } from "./Star";

interface Props {
  width: number;
  name: string;
  number: number | string;
  skin?: string;
  hair?: string;
  shirt: string;
  collar: string;
  ink: string;
  /** Estrela do Belo no alto das costas. */
  star?: boolean;
}

const BODY =
  "M90 88C70 100 44 104 28 114 10 125 5 160 0 236h220c-5-76-10-111-28-122-16-10-42-14-62-26-6 8-34 8-40 0z";

/** Jogador de costas, desenhado: nome e número mudam, a camisa muda de clube. */
export function PlayerArt({ width, name, number, skin = "#8a5a3c", hair = "#1c1411", shirt, collar, ink, star }: Props) {
  // Nome comprido encolhe para caber entre os ombros.
  const nameSize = Math.min(27, (118 / Math.max(1, bebasWidth(name, 1) + name.length * 0.055)) * 1);
  const label = String(number);
  return (
    <Svg width={width} height={(width * 236) / 220} viewBox="0 0 220 236">
      <Path d="M91 58h38v44H91z" fill={skin} />
      <Path d="M110 58h19v44h-19z" fill="#000000" opacity={0.14} />
      <Ellipse cx={78} cy={50} rx={6} ry={10} fill={skin} />
      <Ellipse cx={142} cy={50} rx={6} ry={10} fill={skin} />
      <Path d="M80 44c0-24 12-38 30-38s30 14 30 38c0 21-11 34-30 34S80 65 80 44z" fill={hair} />
      <Path d={BODY} fill={shirt} />
      <Path
        d="M130 88c20 12 46 16 62 26 18 11 23 46 28 122h-50c0-46-4-100-60-142 9 0 17-2 20-6z"
        fill="#000000"
        opacity={0.1}
      />
      <Path
        d="M47 168c-3 22-4 44-4 68M173 168c3 22 4 44 4 68"
        fill="none"
        stroke="#000000"
        strokeOpacity={0.28}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <Path d="M90 88c6 9 34 9 40 0" fill="none" stroke={collar} strokeWidth={6} strokeLinecap="round" />
      {star && (
        <G transform="translate(101 103) scale(0.18)">
          {FACETS.map((d, i) => (
            <Path key={d} d={d} fill={STAR_COLORS[i]} />
          ))}
        </G>
      )}
      <SvgText x={110} y={146} textAnchor="middle" fontFamily={BEBAS} fontSize={nameSize} letterSpacing={1.5} fill={ink}>
        {name.toUpperCase()}
      </SvgText>
      <SvgText x={110} y={222} textAnchor="middle" fontFamily={BEBAS} fontSize={94} fill={ink}>
        {label}
      </SvgText>
    </Svg>
  );
}
