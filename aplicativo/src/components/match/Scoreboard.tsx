import { StyleSheet, View } from "react-native";
import { Crest } from "@/components/brand/Crest";
import { Ring } from "@/components/ui/Ring";
import { Pop } from "@/components/ui/Reveal";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { TEAMS } from "@/lib/data";
import type { Goal } from "@/lib/types";
import { colors } from "@/theme/colors";

interface Props {
  belo: number;
  rival: number;
  rivalCode: string;
  goals?: Goal[];
  /** O que vai na bolinha do meio: minuto ou "Fim". */
  center: string;
  /** Quanto do jogo já passou, de 0 a 1. Sem isso a bolinha não tem anel. */
  progress?: number;
  size?: "big" | "medium" | "small";
}

/** "Pedrinho 12', 58'": junta os gols de quem marcou mais de um. */
function scorers(goals: Goal[]): string[] {
  const byPlayer = new Map<string, number[]>();
  goals.forEach((g) => byPlayer.set(g.player, [...(byPlayer.get(g.player) ?? []), g.minute]));
  return [...byPlayer].map(([name, minutes]) => `${name} ${minutes.map((m) => `${m}'`).join(", ")}`);
}

/** Placar em dois cartões, com o relógio no meio. */
export function Scoreboard({ belo, rival, rivalCode, goals = [], center, progress, size = "big" }: Props) {
  const { small: narrow } = useColumn();
  if (size === "small") return <Compact belo={belo} rival={rival} rivalCode={rivalCode} center={center} />;
  const digit = (size === "big" ? 188 : 150) * (narrow ? 0.84 : 1);
  const middle = progress === undefined ? 60 : 104;
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`Belo ${belo}, ${TEAMS[rivalCode].short} ${rival}. ${center}. ${goals.map((g) => `Gol de ${g.player}, ${g.minute} minutos`).join(". ")}`}
    >
      <View style={[styles.side, { backgroundColor: colors.red }]}>
        <View style={styles.team}>
          <Crest code="BOT" size={34} />
          <T size={18} weight={700}>
            Belo
          </T>
        </View>
        <Pop key={belo} from={0.8} style={styles.left}>
          <Big size={digit}>{belo}</Big>
        </Pop>
        <View style={styles.names}>
          {scorers(goals.filter((g) => g.team === "belo")).map((line) => (
            <T key={line} size={14} weight={600}>
              {line}
            </T>
          ))}
        </View>
      </View>
      <View style={[styles.side, styles.sideRight]}>
        <View style={styles.team}>
          <T size={18} weight={700} color={colors.ink} numberOfLines={1} style={styles.shrink}>
            {TEAMS[rivalCode].short}
          </T>
          <Crest code={rivalCode} size={34} />
        </View>
        <Pop key={rival} from={0.8} style={styles.right}>
          <Big size={digit} color={colors.ink}>
            {rival}
          </Big>
        </Pop>
        <View style={[styles.names, styles.right]}>
          {scorers(goals.filter((g) => g.team === "rival")).map((line) => (
            <T key={line} size={14} weight={600} color={colors.ink} align="right">
              {line}
            </T>
          ))}
        </View>
      </View>
      <View style={[styles.middle, { width: middle, height: middle, borderRadius: middle / 2, marginLeft: -middle / 2, marginTop: -middle / 2 }]}>
        {progress === undefined ? (
          <T size={15} weight={700} maxFontSizeMultiplier={1}>
            {center}
          </T>
        ) : (
          <Ring size={86} stroke={6} progress={progress} fromZero={false}>
            <Big size={32}>{center}</Big>
          </Ring>
        )}
      </View>
    </View>
  );
}

function Compact({ belo, rival, rivalCode, center }: { belo: number; rival: number; rivalCode: string; center: string }) {
  const { inner } = useColumn();
  const name = TEAMS[rivalCode].short;
  // O que sobra para o nome, sem o escudo, o número e o círculo do meio. Se ele não
  // couber inteiro, ficam só os escudos.
  const room = (inner - 6) / 2 - 95 - 27 * String(rival).length;
  const names = name.length * 9.2 <= room;
  return (
    <View style={styles.row} accessible accessibilityLabel={`Belo ${belo}, ${TEAMS[rivalCode].short} ${rival}. ${center}`}>
      <View style={[styles.mini, { backgroundColor: colors.red, paddingRight: 34 }]}>
        <Crest code="BOT" size={32} />
        <T size={16} weight={700} style={styles.grow}>
          {names ? "Belo" : ""}
        </T>
        <Big size={60}>{belo}</Big>
      </View>
      <View style={[styles.mini, { backgroundColor: colors.light, paddingLeft: 34 }]}>
        <Big size={60} color={colors.ink}>
          {rival}
        </Big>
        <T size={16} weight={700} color={colors.ink} align="right" numberOfLines={1} style={styles.grow}>
          {names ? name : ""}
        </T>
        <Crest code={rivalCode} size={32} />
      </View>
      <View style={[styles.middle, styles.miniMiddle]}>
        <Big size={24}>{center}</Big>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 6 },
  side: { flex: 1, borderRadius: 34, padding: 17, gap: 20 },
  sideRight: { backgroundColor: colors.light, alignItems: "flex-end" },
  team: { flexDirection: "row", alignItems: "center", gap: 9, maxWidth: "100%" },
  shrink: { flexShrink: 1 },
  left: { alignItems: "flex-start" },
  right: { alignItems: "flex-end" },
  names: { gap: 2, minHeight: 38, justifyContent: "flex-end", flexGrow: 1 },
  middle: { position: "absolute", left: "50%", top: "50%", backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" },
  mini: { flex: 1, height: 80, borderRadius: 32, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 13 },
  miniMiddle: { width: 54, height: 54, borderRadius: 27, marginLeft: -27, marginTop: -27 },
  grow: { flex: 1 },
});
