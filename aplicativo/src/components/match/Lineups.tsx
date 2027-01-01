import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Pitch } from "@/components/lineup/Pitch";
import { Chip } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Ring } from "@/components/ui/Ring";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { REAL_LINEUP, SQUAD } from "@/lib/data";
import { crowdLineup, type Lineup } from "@/lib/rules/lineup";
import { STARTERS } from "@/lib/rules/points";
import { useStore } from "@/state/createStore";
import { app } from "@/state/app";
import { colors } from "@/theme/colors";

type Side = "tecnico" | "voce" | "torcida";
const REAL: Lineup = { formation: "4-3-3", picks: REAL_LINEUP, captain: 10 };
const CROWD = crowdLineup(SQUAD, "4-3-3");

/** Compara o time do técnico com o seu e com o da torcida. Vermelho é quem difere. */
export function Lineups() {
  const { inner } = useColumn();
  const mine = useStore(app, (s) => s.lineup);
  const [side, setSide] = useState<Side>("tecnico");
  const shown = side === "tecnico" ? REAL : side === "voce" && mine ? mine : CROWD;
  const compared = mine ?? CROWD;
  const marked = side === "tecnico" ? REAL_LINEUP.filter((n) => !compared.picks.includes(n)) : shown.picks.filter((n): n is number => n !== null && !REAL_LINEUP.includes(n));
  const hits = (list: Lineup) => list.picks.filter((n) => n !== null && REAL_LINEUP.includes(n)).length;
  const who = side === "torcida" || !mine ? "A torcida" : "Você";
  const right = side === "torcida" || !mine ? hits(CROWD) : hits(mine);

  return (
    <View style={styles.box}>
      <View style={styles.chips}>
        <Chip label="Do técnico" selected={side === "tecnico"} onPress={() => setSide("tecnico")} />
        {mine && <Chip label="O seu" selected={side === "voce"} onPress={() => setSide("voce")} />}
        <Chip label="Da torcida" selected={side === "torcida"} onPress={() => setSide("torcida")} />
      </View>
      <Pitch lineup={{ ...shown, captain: null }} width={inner} height={Math.round(inner * 1.1)} marked={marked} />
      <Card style={styles.note}>
        <Ring size={54} stroke={5} progress={right / STARTERS}>
          <Big size={22}>{right}</Big>
        </Ring>
        <View style={styles.text}>
          <T size={16} weight={600}>
            {`${who} acertou ${right} dos 11`}
          </T>
          <T size={13.5} color={colors.text3} leading={1.35}>
            {marked.length === 0 ? "Bateu com o time do técnico" : side === "tecnico" ? `Em vermelho, quem ${who === "Você" ? "você" : "a torcida"} não escalou` : "Em vermelho, quem não começou o jogo"}
          </T>
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 14 },
  chips: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  note: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 14 },
  text: { flex: 1, gap: 2 },
});
