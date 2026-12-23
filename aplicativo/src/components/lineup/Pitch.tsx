import { StyleSheet, View } from "react-native";
import Svg, { Circle, Line, Path } from "react-native-svg";
import { Icon } from "@/components/ui/Icon";
import { Press } from "@/components/ui/Press";
import { Pop } from "@/components/ui/Reveal";
import { T } from "@/components/ui/Text";
import { SQUAD } from "@/lib/data";
import { FORMATIONS, type Lineup, type Position } from "@/lib/rules/lineup";
import { colors } from "@/theme/colors";

export const POSITION_NAME: Record<Position, string> = { gol: "goleiro", lat: "lateral", zag: "zagueiro", mei: "meia", ata: "atacante" };

interface Props {
  lineup: Lineup;
  width: number;
  height: number;
  selected?: number | null;
  onSelect?: (index: number) => void;
  /** Camisas em destaque, em vermelho. */
  marked?: readonly number[];
  /** Mais juntos, para um campinho pequeno. */
  compact?: boolean;
  /** Só os jogadores: quem usa já pintou o campo atrás. */
  bare?: boolean;
}

/** Campo com os onze. Serve para montar o time e para ver a escalação. */
export function Pitch({ lineup, width, height, selected = null, onSelect, marked = [], compact, bare }: Props) {
  const slots = FORMATIONS[lineup.formation];
  const dot = compact ? 34 : width < 330 ? 38 : 42;
  const box = width * 0.52;
  // Campo baixo: sobe todo mundo um pouco para o nome do goleiro caber.
  const lowest = Math.max(...slots.map((slot) => slot.y)) / 100;
  // Sem altura para os nomes, só os lugares em destaque ficam com etiqueta.
  const dense = height < 250;
  const rise = height < 400 ? Math.min(0.955, (height - dot / 2 - (dense ? 10 : 28)) / (lowest * height)) : 1;
  return (
    <View style={[!bare && styles.pitch, { width, height }]}>
      {!bare && (
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Line x1={0} x2={width} y1={height / 2} y2={height / 2} stroke={colors.pitchLine} strokeWidth={1.5} />
        <Circle cx={width / 2} cy={height / 2} r={Math.min(46, width * 0.13)} stroke={colors.pitchLine} strokeWidth={1.5} fill="none" />
        <Path d={`M${(width - box) / 2} 0v${height * 0.105}a16 16 0 0 0 16 16h${box - 32}a16 16 0 0 0 16 -16v${-height * 0.105}`} stroke={colors.pitchLine} strokeWidth={1.5} fill="none" />
        <Path d={`M${(width - box) / 2} ${height}v${-height * 0.105}a16 16 0 0 1 16 -16h${box - 32}a16 16 0 0 1 16 16v${height * 0.105}`} stroke={colors.pitchLine} strokeWidth={1.5} fill="none" />
      </Svg>
      )}
      {slots.map((slot, i) => {
        const shirt = lineup.picks[i];
        const player = shirt === null ? null : SQUAD.find((p) => p.number === shirt);
        const on = selected === i;
        const hot = shirt !== null && marked.includes(shirt);
        const place = { left: (slot.x / 100) * width - 40, top: (slot.y / 100) * height * rise - dot / 2 - (compact ? 6 : 8) };
        const content = (
          <>
            <View style={[styles.ring, { width: dot + 8, height: dot + 8, borderRadius: dot }, on && styles.ringOn]}>
              {player ? (
                <Pop key={shirt} from={0.6}>
                  <View style={[styles.dot, { width: dot, height: dot, borderRadius: dot / 2, backgroundColor: hot ? colors.red : colors.white }]}>
                    <T size={dot * 0.35} weight={700} color={hot ? colors.white : colors.ink} maxFontSizeMultiplier={1}>
                      {shirt}
                    </T>
                  </View>
                </Pop>
              ) : (
                <View style={[styles.dot, styles.empty, { width: dot, height: dot, borderRadius: dot / 2 }]}>
                  {onSelect && <Icon name="plus" size={dot * 0.38} stroke={2.4} />}
                </View>
              )}
              {lineup.captain !== null && lineup.captain === shirt && (
                <View style={styles.captain}>
                  <T size={10} weight={800} maxFontSizeMultiplier={1}>
                    C
                  </T>
                </View>
              )}
            </View>
            {(!dense || on || hot) && (
              <View style={styles.tag}>
                <T size={compact ? 10 : 11} weight={600} numberOfLines={1} maxFontSizeMultiplier={1}>
                  {player ? player.short : onSelect ? "Escolher" : "Falta"}
                </T>
              </View>
            )}
          </>
        );
        const label = player ? `${player.name}, ${POSITION_NAME[slot.position]}${lineup.captain === shirt ? ", capitão" : ""}` : `Lugar vazio, ${POSITION_NAME[slot.position]}`;
        return onSelect ? (
          <Press key={i} feel="tick" onPress={() => onSelect(i)} accessibilityLabel={label} accessibilityState={{ selected: on }} style={[styles.slot, place]}>
            {content}
          </Press>
        ) : (
          <View key={i} style={[styles.slot, place]} accessible accessibilityLabel={label}>
            {content}
          </View>
        );
      })}
    </View>
  );
}

/** Campinho de bolso: só os pontos, para mostrar que há um time ali. */
export function MiniPitch({ lineup, size }: { lineup: Lineup | null; size: number }) {
  const slots = FORMATIONS[lineup?.formation ?? "4-3-3"];
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.27, backgroundColor: colors.pitch }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        {slots.map((slot, i) => (
          <Circle
            key={i}
            cx={12 + slot.x * 0.76}
            cy={8 + slot.y * 0.84}
            r={6}
            fill={lineup?.picks[i] ? "#ffffff" : "rgba(255,255,255,0.28)"}
          />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  pitch: { backgroundColor: colors.pitch, borderRadius: 32, overflow: "hidden" },
  slot: { position: "absolute", width: 80, alignItems: "center", gap: 1 },
  ring: { alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: "transparent" },
  ringOn: { borderColor: colors.hot },
  dot: { alignItems: "center", justifyContent: "center" },
  empty: { borderWidth: 2, borderStyle: "dashed", borderColor: "rgba(255,255,255,0.6)", backgroundColor: "rgba(0,0,0,0.25)" },
  captain: { position: "absolute", right: -4, top: -2, width: 20, height: 20, borderRadius: 10, backgroundColor: colors.red, borderWidth: 2, borderColor: colors.pitch, alignItems: "center", justifyContent: "center" },
  tag: { backgroundColor: "rgba(0,0,0,0.6)", borderRadius: 9, paddingHorizontal: 7, paddingVertical: 1, maxWidth: 78 },
});
