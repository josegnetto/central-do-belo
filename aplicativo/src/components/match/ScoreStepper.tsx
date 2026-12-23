import { Platform, StyleSheet, View, type ViewProps } from "react-native";
import { Crest } from "@/components/brand/Crest";
import { Icon } from "@/components/ui/Icon";
import { Press } from "@/components/ui/Press";
import { Pop } from "@/components/ui/Reveal";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { TEAMS } from "@/lib/data";
import { colors } from "@/theme/colors";

export interface DraftScore {
  belo: number | null;
  rival: number | null;
}
const MAX_GOALS = 9;

interface Props {
  value: DraftScore;
  onChange: (value: { belo: number; rival: number }) => void;
  rival: string;
  /** Tamanho dos números. */
  size?: number;
}

/** Dois cartões com o placar. Começa em branco: quem não escolheu não palpitou. */
export function ScoreStepper({ value, onChange, rival, size = 172 }: Props) {
  const { small } = useColumn();
  const digit = small ? size * 0.86 : size;
  const change = (side: "belo" | "rival", step: number) => {
    const next = { belo: value.belo ?? 0, rival: value.rival ?? 0 };
    // O primeiro toque no menos só preenche com zero.
    if (value[side] !== null || step > 0) next[side] = Math.max(0, Math.min(MAX_GOALS, next[side] + step));
    onChange(next);
  };
  return (
    <View style={styles.row}>
      <Side code="BOT" name="Belo" goals={value.belo} size={digit} onStep={(s) => change("belo", s)} red />
      <Side code={rival} name={TEAMS[rival].short} goals={value.rival} size={digit} onStep={(s) => change("rival", s)} />
      <View style={styles.versus} pointerEvents="none">
        <Icon name="close" size={22} stroke={2.6} />
      </View>
    </View>
  );
}

function Side({ code, name, goals, size, onStep, red }: { code: string; name: string; goals: number | null; size: number; onStep: (step: number) => void; red?: boolean }) {
  const ink = red ? colors.white : colors.ink;
  const value = goals === null ? "não escolhido" : String(goals);
  // No celular, o leitor de tela trata o cartão inteiro como um controle de mais e
  // menos. No navegador, ele lê os dois botões separados.
  const access: ViewProps =
    Platform.OS === "web"
      ? { role: "group", "aria-label": `Gols do ${name}: ${value}` }
      : {
          accessible: true,
          accessibilityRole: "adjustable",
          accessibilityLabel: `Gols do ${name}`,
          accessibilityValue: { text: value },
          accessibilityActions: [{ name: "increment" }, { name: "decrement" }],
          onAccessibilityAction: (e) => onStep(e.nativeEvent.actionName === "increment" ? 1 : -1),
        };
  return (
    <View style={[styles.side, { backgroundColor: red ? colors.red : colors.light }]} {...access}>
      <View style={styles.team}>
        <Crest code={code} size={30} />
        <T size={17} weight={700} color={ink} numberOfLines={1} style={styles.name}>
          {name}
        </T>
      </View>
      <View style={[styles.digit, { height: size * 0.7 }]}>
        <Pop key={goals ?? "vazio"} from={0.82}>
          <Big size={size} color={goals === null ? (red ? "rgba(255,255,255,0.38)" : "rgba(11,11,13,0.24)") : ink}>
            {goals ?? "?"}
          </Big>
        </Pop>
      </View>
      <View style={styles.steps}>
        <Step icon="minus" label={`Tirar um gol do ${name}`} red={red} onPress={() => onStep(-1)} />
        <Step icon="plus" label={`Pôr um gol para o ${name}`} red={red} onPress={() => onStep(1)} />
      </View>
    </View>
  );
}

function Step({ icon, label, red, onPress }: { icon: "minus" | "plus"; label: string; red?: boolean; onPress: () => void }) {
  return (
    <Press feel="tick" sink={0.92} onPress={onPress} accessibilityLabel={label} style={[styles.step, { backgroundColor: red ? colors.redDeep : colors.lightDeep }]}>
      <Icon name={icon} size={22} color={red ? colors.white : colors.ink} stroke={2.6} />
    </Press>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 6 },
  side: { flex: 1, borderRadius: 34, paddingHorizontal: 12, paddingTop: 15, paddingBottom: 12, gap: 14, alignItems: "center" },
  team: { flexDirection: "row", alignItems: "center", gap: 8, maxWidth: "100%" },
  name: { flexShrink: 1 },
  digit: { justifyContent: "center" },
  steps: { flexDirection: "row", gap: 8, alignSelf: "stretch" },
  step: { flex: 1, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
  versus: { position: "absolute", left: "50%", top: "46%", marginLeft: -24, marginTop: -24, width: 48, height: 48, borderRadius: 24, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" },
});
