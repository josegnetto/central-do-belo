import Svg, { Circle, ClipPath, Defs, G, Path } from "react-native-svg";
import { colors } from "@/theme/colors";

const at = (radius: number, degrees: number) => {
  const a = (degrees * Math.PI) / 180;
  return `${(50 + radius * Math.cos(a)).toFixed(2)} ${(50 + radius * Math.sin(a)).toFixed(2)}`;
};
const TURNS = [0, 1, 2, 3, 4].map((i) => -90 + i * 72);
const CENTER = `M${TURNS.map((t) => at(17, t)).join("L")}Z`;
const PATCHES = TURNS.map((t) => `M${at(35, t)}L${at(41, t + 21)}L${at(56, t + 18)}L${at(56, t - 18)}L${at(41, t - 21)}Z`).join("");
const SEAMS = TURNS.map((t) => `M${at(17, t)}L${at(35, t)}M${at(41, t + 21)}L${at(33, t + 36)}L${at(41, t + 51)}M${at(33, t + 36)}L${at(17 * 0.81, t + 36)}`).join("");

/** Bola de futebol, em cor cheia. */
export function Ball({ size, ink = colors.ink }: { size: number; ink?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <ClipPath id="bola">
          <Circle cx={50} cy={50} r={48} />
        </ClipPath>
      </Defs>
      <Circle cx={50} cy={50} r={48} fill={colors.white} />
      <G clipPath="url(#bola)">
        <Path d={SEAMS} stroke={ink} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        <Path d={CENTER} fill={ink} stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
        <Path d={PATCHES} fill={ink} stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
      </G>
    </Svg>
  );
}
