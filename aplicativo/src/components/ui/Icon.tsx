import Svg, { Circle, Path, Rect } from "react-native-svg";
import { colors } from "@/theme/colors";

const PATHS = {
  home: "M4 10.8L12 4l8 6.8V18.5a1.5 1.5 0 0 1-1.5 1.5H14.5v-5.5h-5V20H5.5A1.5 1.5 0 0 1 4 18.5z",
  swap: "M7.5 5L4 8.5 7.5 12M4.5 8.5H16M16.5 12l3.5 3.5-3.5 3.5M19.5 15.5H8",
  cup: "M7.5 4h9v5.5a4.5 4.5 0 0 1-9 0zM7.5 5.5H4.5c0 3 1.2 4.7 3.3 5M16.5 5.5h3c0 3-1.2 4.7-3.3 5M12 14v3.5M8.5 20h7",
  bell: "M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5zM10 20.5h4",
  check: "M5.5 12.8l4.2 4.2L18.5 8",
  next: "M9.5 6l6 6-6 6",
  back: "M14.5 6l-6 6 6 6",
  down: "M6 9.5l6 6 6-6",
  in: "M17 7L7.5 16.5M7.5 9v7.5H15",
  out: "M7 17l9.5-9.5M9 7.5h7.5V15",
  minus: "M6 12h12",
  plus: "M6 12h12M12 6v12",
  close: "M7 7l10 10M17 7L7 17",
  up: "M12 18.5V6M6.5 11.5L12 6l5.5 5.5",
  play: "M8.5 6l9 6-9 6z",
  shield: "M12 3.5l7 2.5v5.5c0 4.3-2.9 7.4-7 9-4.1-1.6-7-4.7-7-9V6z",
  share: "M12 14.5V4M8 7.5L12 3.5l4 4M6.5 11H5.5v9h13v-9h-1",
  question: "M8.8 9.2a3.3 3.3 0 1 1 5 2.9c-1.1.7-1.8 1.3-1.8 2.7M12 18.3v.1",
  replay: "M5 12a7 7 0 1 0 2.3-5.2M5 4.5v3.8h3.8",
  hand: "M9 12V5.7a1.5 1.5 0 0 1 3 0V11M12 10.5a1.5 1.5 0 0 1 3 0V12M15 11.7a1.5 1.5 0 0 1 3 0V15a5.5 5.5 0 0 1-5.5 5.5h-.8a5 5 0 0 1-4.1-2.1l-2.9-4.2a1.5 1.5 0 0 1 2.3-1.9L9 14",
  people: "M4 19c.4-3 2.3-4.8 5-4.8s4.6 1.8 5 4.8M16 14.3c2.2.2 3.6 1.8 4 4.7",
} as const;

export type IconName = keyof typeof PATHS | "cal" | "user" | "lock" | "card" | "fire" | "ball" | "mail" | "yellow";

interface Props {
  name: IconName;
  size?: number;
  color?: string;
  stroke?: number;
  /** Preenche em vez de só contornar (casa, taça e pessoa na aba ativa). */
  filled?: boolean;
}

export function Icon({ name, size = 24, color = colors.white, stroke = 1.9, filled = false }: Props) {
  const line = {
    stroke: color,
    strokeWidth: stroke,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: filled ? color : "none",
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === "cal" ? (
        <>
          <Rect x={4} y={5.5} width={16} height={14.5} rx={3.5} {...line} fill="none" />
          <Path d="M4 10.5h16M8.5 3.5v3.5M15.5 3.5v3.5" {...line} fill="none" />
        </>
      ) : name === "user" ? (
        <>
          <Circle cx={12} cy={8.5} r={4} {...line} />
          <Path d="M4.5 20c.6-3.7 3.6-6 7.5-6s6.9 2.3 7.5 6z" {...line} />
        </>
      ) : name === "lock" ? (
        <>
          <Rect x={5.5} y={11} width={13} height={9.5} rx={3} {...line} />
          <Path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" {...line} fill="none" />
        </>
      ) : name === "card" ? (
        <>
          <Rect x={3.5} y={6} width={17} height={12.5} rx={3} {...line} />
          <Path d="M3.5 10.5h17" {...line} />
        </>
      ) : name === "mail" ? (
        <>
          <Rect x={3.5} y={5.5} width={17} height={13} rx={3} {...line} />
          <Path d="M4.5 8l7.5 5.5L19.5 8" {...line} />
        </>
      ) : name === "yellow" ? (
        <Rect x={6.5} y={4} width={11} height={16} rx={2.5} fill={colors.yellowCard} />
      ) : name === "fire" ? (
        <Path
          d="M12.5 3c.3 3.2 5 5.3 5 10.7a5.5 5.5 0 0 1-11 0c0-2.2 1-3.7 2.2-4.9.2 1.6.8 2.5 1.9 2.9-.4-3 .3-6.1 1.9-8.7z"
          fill={color}
        />
      ) : name === "ball" ? (
        <>
          <Circle cx={12} cy={12} r={11} fill="#ffffff" />
          <Path
            d="M12 7.5l4.3 3.1-1.6 5H9.3l-1.6-5zM12 1v3.5l-3 2.2-4-.6M12 4.5l3 2.2 4-.6M23 12.5l-3.3-1.2M1 12.5l3.3-1.2M6.5 21l2.8-5.4M17.5 21l-2.8-5.4"
            fill="#111111"
            stroke="#111111"
            strokeWidth={1.2}
            strokeLinejoin="round"
          />
        </>
      ) : name === "people" ? (
        <>
          <Circle cx={9} cy={8.5} r={3.3} {...line} />
          <Path d="M15.5 5.7a3 3 0 0 1 0 5.6" {...line} fill="none" />
          <Path d={PATHS.people} {...line} fill="none" />
        </>
      ) : (
        <Path d={PATHS[name]} {...line} />
      )}
    </Svg>
  );
}
