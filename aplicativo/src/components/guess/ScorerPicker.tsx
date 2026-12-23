import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Shirt } from "@/components/brand/Shirt";
import { Press } from "@/components/ui/Press";
import { Sheet } from "@/components/ui/Sheet";
import { T } from "@/components/ui/Text";
import { CROWD_SCORERS, SQUAD } from "@/lib/data";
import type { Player } from "@/lib/types";
import { colors } from "@/theme/colors";

const byShirt = (n: number) => SQUAD.find((p) => p.number === n)!;
const ORDER = { ata: 0, mei: 1, lat: 2, zag: 3, gol: 4 };
const ALL = [...SQUAD].sort((a, b) => ORDER[a.position] - ORDER[b.position] || b.crowd - a.crowd);

/** Três favoritos da torcida e o elenco inteiro em "Outro". */
export function ScorerPicker({ value, onChange, card }: { value: number | null; onChange: (shirt: number) => void; /** Altura de cada opção em cartões grandes, dois por linha. */ card?: number }) {
  const [open, setOpen] = useState(false);
  const other = value !== null && !CROWD_SCORERS.includes(value) ? byShirt(value) : null;
  return (
    <>
      <View style={card ? styles.cards : styles.row}>
        {CROWD_SCORERS.map((n) => (
          <Option key={n} card={card} label={n} name={byShirt(n).short} on={value === n} onPress={() => onChange(n)} />
        ))}
        <Option card={card} label={other ? other.number : "?"} name={other ? other.short : "Outro"} on={!!other} onPress={() => setOpen(true)} hint="Abre o elenco inteiro" />
      </View>
      <Sheet open={open} onClose={() => setOpen(false)} title="Quem faz o primeiro gol?">
        <View style={styles.grid}>
          {ALL.map((p) => (
            <Person
              key={p.number}
              player={p}
              on={p.number === value}
              onPress={() => {
                onChange(p.number);
                setOpen(false);
              }}
            />
          ))}
        </View>
      </Sheet>
    </>
  );
}

function Option({ label, name, on, onPress, hint, card }: { label: number | string; name: string; on: boolean; onPress: () => void; hint?: string; card?: number }) {
  if (card) {
    return (
      <Press feel="tick" onPress={onPress} accessibilityLabel={name} accessibilityHint={hint} accessibilityState={{ selected: on }} style={[styles.card, { height: card }, on && styles.personOn]}>
        <Shirt width={card * 0.52} label={label} tone={on ? "black" : "outline"} />
        <T size={16} weight={600} align="center" numberOfLines={1} maxFontSizeMultiplier={1.15}>
          {name}
        </T>
      </Press>
    );
  }
  return (
    <Press feel="tick" onPress={onPress} accessibilityLabel={name} accessibilityHint={hint} accessibilityState={{ selected: on }} style={styles.option}>
      <Shirt width={60} label={label} tone={on ? "red" : "outline"} />
      <T size={14} weight={on ? 700 : 500} color={on ? colors.white : colors.text2} align="center" numberOfLines={1} maxFontSizeMultiplier={1.15}>
        {name}
      </T>
    </Press>
  );
}

function Person({ player, on, onPress }: { player: Player; on: boolean; onPress: () => void }) {
  return (
    <Press feel="tick" onPress={onPress} accessibilityLabel={`${player.name}, ${player.role}`} accessibilityState={{ selected: on }} style={[styles.person, on && styles.personOn]}>
      <Shirt width={50} label={player.number} tone={on ? "black" : player.position === "gol" ? "light" : "red"} />
      <T size={13.5} weight={600} align="center" numberOfLines={1} maxFontSizeMultiplier={1.1}>
        {player.short}
      </T>
    </Press>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", backgroundColor: colors.card, borderRadius: 28, paddingVertical: 16, paddingHorizontal: 6 },
  option: { flex: 1, alignItems: "center", gap: 9 },
  cards: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  card: { flexBasis: "46%", flexGrow: 1, borderRadius: 30, backgroundColor: colors.card, alignItems: "center", justifyContent: "center", gap: 10 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  person: { width: "31%", flexGrow: 1, alignItems: "center", gap: 7, backgroundColor: colors.up, borderRadius: 22, paddingVertical: 12, paddingHorizontal: 4 },
  personOn: { backgroundColor: colors.red },
});
