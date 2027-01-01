import { useEffect, type ReactNode } from "react";
import { Platform, StyleSheet, View, type ViewProps } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated";
import { Crest } from "@/components/brand/Crest";
import { Icon } from "@/components/ui/Icon";
import { Press } from "@/components/ui/Press";
import { Ring } from "@/components/ui/Ring";
import { Big, T } from "@/components/ui/Text";
import { Wheel } from "@/components/ui/Wheel";
import { useColumn } from "@/hooks/useColumn";
import { TEAMS } from "@/lib/data";
import type { Goal } from "@/lib/types";
import { colors } from "@/theme/colors";

export interface DraftScore {
  belo: number | null;
  rival: number | null;
}
type Side = "belo" | "rival";
const MAX_GOALS = 9;
const SPLIT = 4;

interface Props {
  value: DraftScore;
  rival: string;
  width: number;
  height: number;
  /** Quanto do pé fica coberto pela placa de vidro. */
  covered: number;
  /** Com isso, tocar num lado põe um gol. */
  onChange?: (value: { belo: number; rival: number }) => void;
  /** Minuto e andamento, na bolinha do meio. */
  clock?: { label: string; progress: number };
  goals?: Goal[];
}

/** "Pedrinho 12', 58'": junta os gols de quem marcou mais de um. */
export function scorers(goals: Goal[]): string[] {
  const byPlayer = new Map<string, number[]>();
  goals.forEach((g) => byPlayer.set(g.player, [...(byPlayer.get(g.player) ?? []), g.minute]));
  return [...byPlayer].map(([name, minutes]) => `${name} ${minutes.map((m) => `${m}'`).join(", ")}`);
}

/**
 * O placar do tamanho da tela: um lado de cada time, encostados na borda. Quem
 * está ganhando ocupa mais espaço. Serve para palpitar e para ver o jogo.
 */
export function ScorePanels({ value, rival, width, height, covered, onChange, clock, goals = [] }: Props) {
  const reduced = useReducedMotion();
  const { belo, rival: other } = value;
  const lead = belo === null || other === null ? 0 : Math.sign(belo - other);
  const lean = useSharedValue(lead);
  useEffect(() => {
    lean.set(reduced ? lead : withSpring(lead, { duration: 640, dampingRatio: 0.78 }));
  }, [lead, lean, reduced]);

  // Celular baixo: os botões vão para o lado do número, que assim continua grande.
  const tight = height - covered < 236;
  const push = clock ? 0.085 : 0.045;
  const left = useAnimatedStyle(() => ({ width: width * (0.5 + lean.get() * push) - SPLIT / 2 }));
  const right = useAnimatedStyle(() => ({ width: width * (0.5 - lean.get() * push) - SPLIT / 2 }));
  const middle = clock ? (tight ? 76 : 92) : 52;
  const joint = useAnimatedStyle(() => ({ transform: [{ translateX: width * (0.5 + lean.get() * push) - middle / 2 }] }));

  // Nome comprido quebra a linha no lado mais estreito. O pé cresce para caber todo mundo.
  const lines = (team: Goal["team"]) => {
    const fits = Math.max(12, (width * (0.5 + (team === "belo" ? lead : -lead) * push) - 22) / 7.6);
    return scorers(goals.filter((g) => g.team === team)).reduce((sum, line) => sum + Math.ceil(line.length / fits), 0);
  };
  const foot = Math.max(tight ? 36 : 58, Math.max(lines("belo"), lines("rival")) * 18);
  const open = height - covered - (tight ? (onChange ? 54 : 60 + foot) : 88 + foot);
  const size = Math.min(open / 0.8, ((width / 2) * (tight ? 0.38 : 0.72)) / 0.4);
  const change = (side: Side, step: number) => {
    const next = { belo: belo ?? 0, rival: other ?? 0 };
    // O primeiro toque no menos só preenche com zero.
    if (value[side] !== null || step > 0) next[side] = Math.max(0, Math.min(MAX_GOALS, next[side] + step));
    onChange?.(next);
  };
  const half = { size, covered, foot, tight };
  return (
    <View style={{ width, height }}>
      <View style={styles.row}>
        <Animated.View style={[styles.side, { backgroundColor: colors.red, borderTopRightRadius: 30 }, left]}>
          <Half {...half} code="BOT" name="Belo" goals={belo} red onStep={onChange && ((step) => change("belo", step))}>
            <Names goals={goals.filter((g) => g.team === "belo")} color={colors.white} />
          </Half>
        </Animated.View>
        <Animated.View style={[styles.side, { backgroundColor: colors.light, borderTopLeftRadius: 30 }, right]}>
          <Half {...half} code={rival} name={TEAMS[rival].short} goals={other} onStep={onChange && ((step) => change("rival", step))}>
            <Names goals={goals.filter((g) => g.team === "rival")} color={colors.ink} />
          </Half>
        </Animated.View>
      </View>
      {(clock || !tight) && (
        <Animated.View
          pointerEvents="none"
          style={[styles.middle, { width: middle, height: middle, borderRadius: middle / 2, top: (tight ? 52 : 66) + (open + 8) / 2 - middle / 2 }, joint]}
        >
          {clock ? (
            <Ring size={middle - 16} stroke={5} progress={clock.progress} fromZero={false}>
              <Big size={tight ? 25 : 29}>{clock.label}</Big>
            </Ring>
          ) : (
            <Icon name="close" size={22} stroke={2.6} />
          )}
        </Animated.View>
      )}
    </View>
  );
}

function Names({ goals, color }: { goals: Goal[]; color: string }) {
  return (
    <View style={styles.names}>
      {scorers(goals).map((line) => (
        <T key={line} size={14} weight={600} color={color} align="center" leading={1.25} maxFontSizeMultiplier={1.15}>
          {line}
        </T>
      ))}
    </View>
  );
}

interface HalfProps {
  code: string;
  name: string;
  goals: number | null;
  red?: boolean;
  size: number;
  covered: number;
  foot: number;
  tight: boolean;
  onStep?: (step: number) => void;
  children: ReactNode;
}

function Half({ code, name, goals, red, size, covered, foot, tight, onStep, children }: HalfProps) {
  const { small } = useColumn();
  const ink = red ? colors.white : colors.ink;
  const said = goals === null ? "não escolhido" : String(goals);
  // No celular, o leitor de tela trata o lado inteiro como um controle de mais e
  // menos. No navegador, ele lê os dois botões separados.
  const access: ViewProps = !onStep
    ? { accessible: true, accessibilityLabel: `${name}: ${said}` }
    : Platform.OS === "web"
      ? { role: "group", "aria-label": `Gols do ${name}: ${said}` }
      : {
          accessible: true,
          accessibilityRole: "adjustable",
          accessibilityLabel: `Gols do ${name}`,
          accessibilityValue: { text: said },
          accessibilityActions: [{ name: "increment" }, { name: "decrement" }],
          onAccessibilityAction: (e) => onStep(e.nativeEvent.actionName === "increment" ? 1 : -1),
        };
  const steps = onStep && [
    <Step key="menos" icon="minus" label={`Tirar um gol do ${name}`} red={red} small={tight} onPress={() => onStep(-1)} />,
    <Step key="mais" icon="plus" label={`Pôr um gol para o ${name}`} red={red} small={tight} onPress={() => onStep(1)} />,
  ];
  return (
    <View style={[styles.half, tight && styles.halfTight, { paddingBottom: covered + (tight ? 8 : 14) }]} {...access}>
      {/* O lado inteiro é botão. Quem anda pelo teclado usa o + de baixo. */}
      {onStep && (
        <Press sink={1} feel="tick" onPress={() => onStep(1)} style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no" aria-hidden tabIndex={-1} />
      )}
      <View style={styles.team} pointerEvents="none">
        <Crest code={code} size={small ? 26 : 30} />
        <T size={small ? 15 : 17} weight={700} color={ink} numberOfLines={1} style={styles.shrink} maxFontSizeMultiplier={1.15}>
          {name}
        </T>
      </View>
      <View style={[styles.digit, { flexDirection: red ? "row-reverse" : "row" }]} pointerEvents="box-none">
        <View pointerEvents="none">
          <Wheel value={goals} size={size} color={ink} faint={red ? "rgba(255,255,255,0.34)" : "rgba(11,11,13,0.2)"} />
        </View>
        {tight && steps && <View style={styles.pile}>{steps}</View>}
      </View>
      {!(tight && steps) && (
        <View style={[styles.foot, { height: foot }]} pointerEvents="box-none">
          {steps ? <View style={styles.steps}>{steps}</View> : children}
        </View>
      )}
    </View>
  );
}

/** Botão de vidro claro, em cima da cor do time. */
function Step({ icon, label, red, small, onPress }: { icon: "minus" | "plus"; label: string; red?: boolean; small: boolean; onPress: () => void }) {
  return (
    <Press feel="tick" sink={0.88} onPress={onPress} accessibilityLabel={label} style={[styles.step, small && styles.stepSmall, red ? styles.stepRed : styles.stepLight]}>
      <Icon name={icon} size={24} color={red ? colors.white : colors.ink} stroke={2.6} />
    </Press>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: "row", gap: SPLIT },
  side: { overflow: "hidden" },
  half: { flex: 1, alignItems: "center", paddingTop: 20, gap: 14 },
  halfTight: { paddingTop: 14, gap: 6 },
  team: { flexDirection: "row", alignItems: "center", gap: 8, height: 32, maxWidth: "100%", paddingHorizontal: 12 },
  shrink: { flexShrink: 1 },
  digit: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14 },
  foot: { alignSelf: "stretch", alignItems: "center", justifyContent: "flex-end" },
  steps: { flexDirection: "row", gap: 10 },
  // Um em cima do outro, com o mais no alto.
  pile: { flexDirection: "column-reverse", gap: 8 },
  step: { width: 58, height: 58, borderRadius: 29, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  stepSmall: { width: 46, height: 46, borderRadius: 23 },
  stepRed: { backgroundColor: "rgba(255,255,255,0.18)", borderColor: "rgba(255,255,255,0.26)" },
  stepLight: { backgroundColor: "rgba(11,11,13,0.07)", borderColor: "rgba(11,11,13,0.08)" },
  names: { gap: 1, paddingHorizontal: 10, justifyContent: "flex-end" },
  middle: { position: "absolute", left: 0, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" },
});
