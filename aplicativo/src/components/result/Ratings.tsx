import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Slider } from "@/components/ui/Slider";
import { Big, T } from "@/components/ui/Text";
import { LIVE_EVENTS, REAL_LINEUP, SQUAD } from "@/lib/data";
import { join } from "@/lib/words";
import { actions, app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { colors } from "@/theme/colors";

const shirts = (kind: "gol" | "troca") => LIVE_EVENTS.filter((e) => e.kind === kind && e.team === "belo").flatMap((e) => e.shirt ?? []);
/** Quem jogou, com quem fez gol na frente. */
const PLAYED = [...new Set([...shirts("gol"), ...REAL_LINEUP, ...shirts("troca")])].map((n) => SQUAD.find((p) => p.number === n)!);
const FIRST = 3;

/** Nota de 0 a 10 para quem entrou em campo. */
export function Ratings() {
  const ratings = useStore(app, (s) => s.ratings);
  const [all, setAll] = useState(false);
  const rated = PLAYED.filter((p) => ratings[p.number] !== undefined);
  const best = Math.max(...rated.map((p) => ratings[p.number]));
  const stars = rated.filter((p) => ratings[p.number] === best);
  const shown = all ? PLAYED : PLAYED.slice(0, FIRST);

  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <CardTitle aside={`${rated.length} de ${PLAYED.length}`}>Dê sua nota</CardTitle>
        <T size={14} color={colors.text3} leading={1.35}>
          Arraste de 0 a 10. Não muda seus pontos.
        </T>
      </View>
      {shown.map((player) => {
        const value = ratings[player.number] ?? null;
        return (
          <View key={player.number} style={styles.row}>
            <View style={[styles.shirt, value !== null && styles.shirtOn]}>
              <T size={15} weight={700} maxFontSizeMultiplier={1}>
                {player.number}
              </T>
            </View>
            <View style={styles.middle}>
              <T size={16} weight={600} numberOfLines={1}>
                {player.name}
              </T>
              <Slider value={value} onChange={(next) => actions.rate(player.number, next)} label={`Nota de ${player.name}`} />
            </View>
            <View style={styles.value}>
              <Big size={40} align="right" color={value === null ? "#7b7b83" : colors.white}>
                {value ?? "-"}
              </Big>
            </View>
          </View>
        );
      })}
      {!all && <Button label={`Ver os outros ${PLAYED.length - FIRST}`} tone="up" height={44} onPress={() => setAll(true)} />}
      {rated.length > 0 && (
        <T size={15} weight={500} color={colors.text2} leading={1.4} accessibilityLiveRegion="polite">
          {stars.length === 1 ? `Seu craque do jogo é ${stars[0].name}.` : `Seus craques do jogo: ${join(stars.map((p) => p.short))}.`}
        </T>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 16 },
  head: { gap: 3 },
  row: { flexDirection: "row", alignItems: "center", gap: 13 },
  shirt: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.up, alignItems: "center", justifyContent: "center" },
  shirtOn: { backgroundColor: colors.red },
  middle: { flex: 1 },
  value: { width: 40 },
});
