import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { PlayerArt } from "@/components/brand/PlayerArt";
import { Shirt } from "@/components/brand/Shirt";
import { Button, Chip } from "@/components/ui/Button";
import { Press } from "@/components/ui/Press";
import { Bar } from "@/components/ui/Ring";
import { Sheet } from "@/components/ui/Sheet";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { SQUAD } from "@/lib/data";
import type { Player } from "@/lib/types";
import { app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { matchesAt, useFan } from "@/state/fan";
import { colors } from "@/theme/colors";

const FILTERS: { id: string; label: string; positions: Player["position"][] }[] = [
  { id: "todos", label: "Todos", positions: ["gol", "lat", "zag", "mei", "ata"] },
  { id: "goleiros", label: "Goleiros", positions: ["gol"] },
  { id: "defesa", label: "Defesa", positions: ["lat", "zag"] },
  { id: "meio", label: "Meio", positions: ["mei"] },
  { id: "ataque", label: "Ataque", positions: ["ata"] },
];
// Quem acabou de chegar abre a lista.
const ORDERED = [...SQUAD].sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));

/** Todos os jogadores do Belo. */
export function Squad() {
  const { pad, column } = useColumn();
  const [filter, setFilter] = useState("todos");
  const [open, setOpen] = useState<Player | null>(null);
  const [shown, setShown] = useState<Player>(SQUAD[0]);
  const { positions } = FILTERS.find((f) => f.id === filter)!;
  const players = ORDERED.filter((p) => positions.includes(p.position));
  // Completa a última fila para os cartões não esticarem.
  const gaps = (3 - (players.length % 3)) % 3;

  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -pad }} contentContainerStyle={[styles.chips, { paddingHorizontal: pad }]}>
        {FILTERS.map((f) => (
          <Chip key={f.id} label={f.label} selected={filter === f.id} onPress={() => setFilter(f.id)} />
        ))}
      </ScrollView>
      <View style={styles.grid}>
        {players.map((p) => (
          <Press
            key={p.number}
            onPress={() => {
              setShown(p);
              setOpen(p);
            }}
            accessibilityLabel={`${p.name}, ${p.isNew ? "reforço" : p.role}, camisa ${p.number}`}
            style={[styles.card, p.isNew && styles.new]}
          >
            <Shirt width={62} label={p.number} tone={p.isNew ? "black" : p.position === "gol" ? "light" : "red"} />
            <View style={styles.name}>
              <T size={column < 390 ? 13 : 13.5} weight={600} align="center" leading={1.2} maxFontSizeMultiplier={1.1}>
                {p.name}
              </T>
              <T size={12.5} color={p.isNew ? colors.white : colors.text3} align="center" maxFontSizeMultiplier={1.1}>
                {p.isNew ? "Reforço" : p.role}
              </T>
            </View>
          </Press>
        ))}
        {Array.from({ length: gaps }, (_, i) => (
          <View key={`gap-${i}`} style={styles.gap} />
        ))}
      </View>
      <Sheet
        open={open !== null}
        onClose={() => setOpen(null)}
        title={shown.name}
        footer={
          <Button
            label="Montar meu time"
            onPress={() => {
              setOpen(null);
              router.push("/escalacao");
            }}
          />
        }
      >
        <PlayerSheet player={shown} />
      </Sheet>
    </>
  );
}

function PlayerSheet({ player }: { player: Player }) {
  const { finished } = useFan();
  const mine = useStore(app, (s) => s.lineup?.picks.includes(player.number) ?? false);
  const goals = matchesAt(finished)
    .flatMap((m) => m.goals ?? [])
    .filter((g) => g.shirt === player.number).length;
  const keeper = player.position === "gol";
  return (
    <>
      <View style={styles.art}>
        <PlayerArt
          width={176}
          name={player.short}
          number={player.number}
          shirt={keeper ? colors.light : colors.red}
          collar={keeper ? "#c9c9ce" : colors.ink}
          ink={keeper ? "#17171a" : "#ffffff"}
        />
      </View>
      <View style={styles.facts}>
        <Fact value={String(player.number)} label="camisa" />
        <Fact value={String(goals)} label={goals === 1 ? "gol no ano" : "gols no ano"} />
        <Fact value={mine ? "Sim" : "Não"} label="no seu time" />
      </View>
      <View style={styles.crowd}>
        <T size={15} weight={600}>
          {`${player.crowd}% da torcida escala ${player.short}`}
        </T>
        <Bar progress={player.crowd / 100} />
      </View>
    </>
  );
}

const Fact = ({ value, label }: { value: string; label: string }) => (
  <View style={styles.fact} accessible accessibilityLabel={`${value} ${label}`}>
    <Big size={38}>{value}</Big>
    <T size={13} color={colors.text2} align="center" maxFontSizeMultiplier={1.1}>
      {label}
    </T>
  </View>
);

const styles = StyleSheet.create({
  chips: { gap: 8 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  card: { flexBasis: "30%", flexGrow: 1, minHeight: 140, borderRadius: 26, backgroundColor: colors.card, alignItems: "center", justifyContent: "center", gap: 12, paddingHorizontal: 6, paddingVertical: 14 },
  new: { backgroundColor: colors.red },
  gap: { flexBasis: "30%", flexGrow: 1 },
  name: { gap: 1, alignSelf: "stretch" },
  art: { alignItems: "center", justifyContent: "flex-end", backgroundColor: colors.up, borderRadius: 28, overflow: "hidden", paddingTop: 20 },
  facts: { flexDirection: "row", gap: 8 },
  fact: { flex: 1, backgroundColor: colors.up, borderRadius: 22, alignItems: "center", gap: 10, paddingVertical: 16, paddingHorizontal: 6 },
  crowd: { gap: 10, paddingVertical: 4 },
});
