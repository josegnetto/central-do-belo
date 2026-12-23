import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { Crest } from "@/components/brand/Crest";
import { StarGuide } from "@/components/brand/StarGuide";
import { Button, Chip } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Press } from "@/components/ui/Press";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { QUALIFIED } from "@/lib/data";
import { placeOf, simulate, type TableRow, type WhatIf } from "@/lib/rules/table";
import { ordinal, signed } from "@/lib/words";
import { app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { tableAt, todayMatch, useFan } from "@/state/fan";
import { remind } from "@/state/nextStep";
import { colors } from "@/theme/colors";

const OPTIONS: { id: WhatIf; label: string }[] = [
  { id: "vencer", label: "Vencer" },
  { id: "empatar", label: "Empatar" },
  { id: "perder", label: "Perder" },
];

export function Tables() {
  const [league, setLeague] = useState<"paraibano" | "seriec">("paraibano");
  const { finished } = useFan();
  const [what, setWhat] = useState<WhatIf>("vencer");
  const now = tableAt(finished);
  // A brincadeira do "e se" só existe no dia, enquanto o jogo não acabou.
  const rows = finished ? now : simulate(now, "BOT", todayMatch.rival, what);
  const before = placeOf(now, "BOT");
  const after = placeOf(rows, "BOT");
  const verdict = after === 1 && before !== 1 ? "Vira líder" : after === before ? `Fica em ${ordinal(after)}` : `${after < before ? "Sobe" : "Cai"} para ${ordinal(after)}`;

  return (
    <>
      <View style={styles.chips}>
        <Chip label="Paraibano" selected={league === "paraibano"} onPress={() => setLeague("paraibano")} />
        <Chip label="Série C" selected={league === "seriec"} onPress={() => setLeague("seriec")} />
      </View>
      {league === "seriec" ? (
        <SerieC />
      ) : (
        <>
          {!finished && (
            <Card style={styles.what}>
              <CardTitle
                aside={
                  <T size={15} weight={600} color={colors.pink} accessibilityLiveRegion="polite">
                    {verdict}
                  </T>
                }
              >
                E se hoje o Belo…
              </CardTitle>
              <View style={styles.options}>
                {OPTIONS.map((o) => (
                  <Press
                    key={o.id}
                    feel="tick"
                    onPress={() => setWhat(o.id)}
                    accessibilityState={{ selected: what === o.id }}
                    style={[styles.option, what === o.id && styles.optionOn]}
                  >
                    <T size={15} weight={600} color={what === o.id ? colors.ink : colors.white}>
                      {o.label}
                    </T>
                  </Press>
                ))}
              </View>
              <T size={14} color={colors.text3} leading={1.35}>
                Escolha e veja a tabela mudar aqui embaixo.
              </T>
            </Card>
          )}
          <Table rows={rows} />
        </>
      )}
    </>
  );
}

function Table({ rows }: { rows: TableRow[] }) {
  // No celular mais estreito as vitórias saem para o nome do time caber.
  const { small } = useColumn();
  return (
    <Card style={styles.table}>
      <View style={styles.row} accessible={false} importantForAccessibility="no-hide-descendants">
        <Cell style={styles.place}>Nº</Cell>
        <Cell style={styles.team}>Time</Cell>
        <Cell style={styles.small}>J</Cell>
        {!small && <Cell style={styles.small}>V</Cell>}
        <Cell style={styles.balance}>SG</Cell>
        <Cell style={styles.points}>P</Cell>
      </View>
      {rows.map((row, i) => {
        const belo = row.code === "BOT";
        const ink = belo ? colors.white : colors.text2;
        return (
          <Animated.View
            key={row.code}
            layout={LinearTransition.duration(380)}
            style={[styles.row, belo && styles.belo]}
            accessible
            accessibilityLabel={`${ordinal(i + 1)}, ${row.name}, ${row.points} pontos, ${row.played} jogos, ${row.won} vitórias, saldo ${row.balance}`}
          >
            <T size={15} weight={i < QUALIFIED ? 700 : 500} color={i < QUALIFIED ? colors.white : colors.text3} align="center" style={styles.place} maxFontSizeMultiplier={1.1}>
              {i + 1}
            </T>
            <View style={[styles.team, styles.teamRow]}>
              <Crest code={row.code} size={small ? 28 : 30} />
              <T size={small ? 14 : 15} weight={600} numberOfLines={1} style={styles.grow} maxFontSizeMultiplier={1.1}>
                {row.name}
              </T>
            </View>
            <T size={14} color={ink} align="center" style={styles.small} maxFontSizeMultiplier={1.1}>
              {row.played}
            </T>
            {!small && (
              <T size={14} color={ink} align="center" style={styles.small} maxFontSizeMultiplier={1.1}>
                {row.won}
              </T>
            )}
            <T size={14} color={ink} align="center" style={styles.balance} maxFontSizeMultiplier={1.1}>
              {signed(row.balance)}
            </T>
            <Big size={26} align="center" style={styles.points}>
              {row.points}
            </Big>
          </Animated.View>
        );
      })}
      <View style={styles.legend}>
        <T size={14} weight={500} color={colors.text2} leading={1.35}>
          Os quatro primeiros vão à semifinal.
        </T>
        <T size={13} color={colors.text3} leading={1.4}>
          {small ? "J jogos, SG saldo de gols, P pontos" : "J jogos, V vitórias, SG saldo de gols, P pontos"}
        </T>
      </View>
    </Card>
  );
}

const Cell = ({ children, style }: { children: string; style: object }) => (
  <T size={13} weight={600} color={colors.text3} align={children === "Time" ? "left" : "center"} style={style} maxFontSizeMultiplier={1.1}>
    {children}
  </T>
);

function SerieC() {
  const on = useStore(app, (s) => s.reminders.includes("seriec"));
  return (
    <Card style={styles.soon}>
      <StarGuide size={92} mood="pisca" />
      <View style={styles.soonText}>
        <T size={22} weight={700} align="center">
          Começa em abril
        </T>
        <T size={15} color={colors.text2} align="center" leading={1.4}>
          Quando a Série C começar, a tabela aparece aqui com o Belo em destaque.
        </T>
      </View>
      <Button label={on ? "Aviso ligado" : "Me avise"} icon={on ? "check" : "bell"} tone={on ? "up" : "white"} style={styles.soonButton} onPress={() => remind("seriec", on, "Série C")} />
    </Card>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  chips: { flexDirection: "row", gap: 8 },
  what: { gap: 14 },
  options: { flexDirection: "row", gap: 8 },
  option: { flex: 1, minHeight: 46, borderRadius: 23, backgroundColor: colors.up, alignItems: "center", justifyContent: "center" },
  optionOn: { backgroundColor: colors.white },
  table: { gap: 0, paddingTop: 8, paddingHorizontal: 8, paddingBottom: 16 },
  row: { flexDirection: "row", alignItems: "center", minHeight: 41, paddingHorizontal: 6, borderRadius: 16 },
  belo: { backgroundColor: colors.red },
  place: { width: 28 },
  team: { flex: 1, paddingLeft: 6 },
  teamRow: { flexDirection: "row", alignItems: "center", gap: 9 },
  small: { width: 28 },
  balance: { width: 38 },
  points: { width: 36 },
  legend: { gap: 3, paddingTop: 14, paddingHorizontal: 12 },
  soon: { alignItems: "center", gap: 20, paddingVertical: 32 },
  soonText: { gap: 6 },
  soonButton: { paddingHorizontal: 30 },
});
