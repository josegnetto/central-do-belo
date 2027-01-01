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

interface Props {
  value: number | null;
  onChange: (shirt: number) => void;
  /** Altura das duas fileiras juntas. */
  height: number;
}

/** Três favoritos da torcida e o elenco inteiro em "Outro", em quatro azulejos em cima do vermelho. */
export function ScorerTiles({ value, onChange, height }: Props) {
  const [open, setOpen] = useState(false);
  const other = value !== null && !CROWD_SCORERS.includes(value) ? byShirt(value) : null;
  const tile = (Math.min(height, 520) - 8) / 2;
  return (
    <>
      <View style={styles.grid}>
        {CROWD_SCORERS.map((n) => (
          <Tile key={n} height={tile} label={n} name={byShirt(n).short} on={value === n} onPress={() => onChange(n)} />
        ))}
        <Tile height={tile} label={other ? other.number : "?"} name={other ? other.short : "Outro"} on={!!other} onPress={() => setOpen(true)} hint="Abre o elenco inteiro" />
      </View>
      <Sheet open={open} onClose={() => setOpen(false)} title="Quem faz o primeiro gol?">
        <View style={styles.people}>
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

function Tile({ label, name, on, onPress, hint, height }: { label: number | string; name: string; on: boolean; onPress: () => void; hint?: string; height: number }) {
  return (
    <Press feel="tick" onPress={onPress} accessibilityLabel={name} accessibilityHint={hint} accessibilityState={{ selected: on }} style={[styles.tile, { height }, on && styles.tileOn]}>
      <Shirt width={Math.min(132, (height - 58) * 0.92)} label={label} tone={on ? "red" : "black"} />
      <T size={17} weight={700} color={on ? colors.ink : colors.white} align="center" numberOfLines={1} maxFontSizeMultiplier={1.15}>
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
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tile: { flexBasis: "46%", flexGrow: 1, borderRadius: 32, backgroundColor: colors.redDeep, alignItems: "center", justifyContent: "center", gap: 9 },
  tileOn: { backgroundColor: colors.white },
  people: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  person: { width: "31%", flexGrow: 1, alignItems: "center", gap: 7, backgroundColor: "rgba(255,255,255,0.09)", borderRadius: 22, paddingVertical: 12, paddingHorizontal: 4 },
  personOn: { backgroundColor: colors.red },
});
