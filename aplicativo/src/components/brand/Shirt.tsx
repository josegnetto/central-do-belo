import Svg, { Path, Text as SvgText } from "react-native-svg";
import { colors } from "@/theme/colors";
import { inter } from "@/components/ui/Text";

const SHAPE =
  "M52 12c5 9 14 14 23 14s18-5 23-14l24 9c4 1.5 7 5 8.5 9l12 30-24 11-4.5-9v66c0 4-3 7-7 7H43c-4 0-7-3-7-7V62l-4.5 9-24-11 12-30c1.5-4 4.5-7.5 8.5-9z";

interface Props {
  width: number;
  label: string | number;
  tone?: "red" | "black" | "light" | "outline";
}

const TONES = {
  red: { fill: colors.red, text: "#ffffff", stroke: "none" },
  black: { fill: colors.ink, text: "#ffffff", stroke: "none" },
  light: { fill: "#f1f1f4", text: colors.ink, stroke: "none" },
  /** Camisa que ainda não foi escolhida. */
  outline: { fill: colors.ink, text: "#ffffff", stroke: "rgba(255,255,255,0.28)" },
};

export function Shirt({ width, label, tone = "red" }: Props) {
  const { fill, text, stroke } = TONES[tone];
  return (
    <Svg width={width} height={(width * 146) / 150} viewBox="0 0 150 146">
      <Path d={SHAPE} fill={fill} stroke={stroke} strokeWidth={stroke === "none" ? 0 : 3} strokeLinejoin="round" />
      <SvgText
        x={75}
        y={103}
        fontFamily={inter[800]}
        fontSize={52}
        letterSpacing={-3}
        textAnchor="middle"
        fill={text}
      >
        {String(label)}
      </SvgText>
    </Svg>
  );
}
