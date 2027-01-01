import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Shirt } from "@/components/brand/Shirt";
import { Target } from "@/components/guide/Target";
import { Chip } from "@/components/ui/Button";
import { Card, CardTitle, Hairline } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Press } from "@/components/ui/Press";
import { Ring } from "@/components/ui/Ring";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { MARKET_VOTES, MOVEMENTS, NEW_SIGNING } from "@/lib/data";
import { count } from "@/lib/words";
import { app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { explain } from "@/state/info";
import { fitSize } from "@/theme/bebas";
import { colors } from "@/theme/colors";
import { MovementRow } from "./MovementRow";
import { VoteDeck } from "./VoteDeck";

/** Quem chega, quem sai e os palpites sobre isso. */
export function Movements() {
  return (
    <>
      <Target id="voto">
        <VoteDeck />
      </Target>
      <Target id="olheiro">
        <ScoutCard />
      </Target>
      <Signing />
      <List />
    </>
  );
}

function ScoutCard() {
  const votes = useStore(app, (s) => s.votes);
  const total = MARKET_VOTES.length;
  const done = MARKET_VOTES.filter((v) => votes[v.id] !== undefined).length;
  return (
    <Press sink={0.98} onPress={() => explain("olheiro")} accessibilityLabel={`Selo Olheiro, ${done} de ${total} palpites. O que é isso?`} style={styles.scout}>
      <Ring size={60} stroke={6} progress={done / total}>
        <T size={16} weight={700} maxFontSizeMultiplier={1}>
          {`${done}/${total}`}
        </T>
      </Ring>
      <View style={styles.grow}>
        <T size={17} weight={600}>
          Selo Olheiro
        </T>
        <T size={14} color={colors.text2} leading={1.35}>
          {done === 0
            ? `Acerte os ${total} palpites e leve o selo.`
            : done < total
              ? `${count(total - done, "palpite falta", "palpites faltam")} para concorrer.`
              : "Tudo respondido. Acerte os três e ele é seu."}
        </T>
      </View>
      <Icon name="question" size={20} color={colors.text3} />
    </Press>
  );
}

function Signing() {
  const { inner } = useColumn();
  const size = fitSize([NEW_SIGNING.first, NEW_SIGNING.last], inner - 36 - 130, 62);
  return (
    <Card tone="light" style={styles.signing}>
      <View style={styles.signingText}>
        <View style={styles.official}>
          <Icon name="check" size={18} color="#b0211a" stroke={2.8} />
          <T size={15} weight={700} color="#b0211a">
            Chegou, é oficial
          </T>
        </View>
        <View style={{ gap: size * 0.15 }} accessible accessibilityLabel={`${NEW_SIGNING.first} ${NEW_SIGNING.last}, camisa ${NEW_SIGNING.shirt}`}>
          <Big size={size} color={colors.ink}>
            {NEW_SIGNING.first}
          </Big>
          <Big size={size} color={colors.ink}>
            {NEW_SIGNING.last}
          </Big>
        </View>
        <T size={15} weight={500} color={colors.ink2}>
          {NEW_SIGNING.detail}
        </T>
      </View>
      <Shirt width={118} label={NEW_SIGNING.shirt} />
    </Card>
  );
}

const FILTERS = [
  { id: "tudo", label: "Tudo" },
  { id: "chega", label: "Chegadas" },
  { id: "sai", label: "Saídas" },
] as const;

function List() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("tudo");
  const items = MOVEMENTS.filter((m) => filter === "tudo" || m.way === filter);
  return (
    <Card style={styles.list}>
      <CardTitle>Todas as negociações</CardTitle>
      <View style={styles.chips}>
        {FILTERS.map((f) => (
          <Chip key={f.id} label={f.label} idle={colors.up} selected={filter === f.id} onPress={() => setFilter(f.id)} />
        ))}
      </View>
      <View>
        {items.map((item, i) => (
          <View key={item.id}>
            {i > 0 && <Hairline style={styles.line} />}
            <MovementRow item={item} />
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1, gap: 2 },
  scout: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: colors.card, borderRadius: 28, padding: 16 },
  signing: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  signingText: { gap: 16, flexShrink: 1 },
  official: { flexDirection: "row", alignItems: "center", gap: 6 },
  list: { gap: 14, paddingBottom: 10 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  line: { marginLeft: 52 },
});
