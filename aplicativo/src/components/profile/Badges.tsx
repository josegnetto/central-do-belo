import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Star } from "@/components/brand/Star";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Press } from "@/components/ui/Press";
import { Ring } from "@/components/ui/Ring";
import { Sheet } from "@/components/ui/Sheet";
import { Big, T } from "@/components/ui/Text";
import { MARKET_VOTES } from "@/lib/data";
import { STARTERS } from "@/lib/rules/points";
import { STREAK_GOAL } from "@/lib/rules/streak";
import { count } from "@/lib/words";
import { app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { useFan } from "@/state/fan";
import { colors } from "@/theme/colors";

interface Badge {
  id: string;
  name: string;
  /** Linha debaixo do nome. */
  note: string;
  earned: boolean;
  /** Quanto já andou, de 0 a 1. */
  progress: number;
  how: string;
  status: string;
  art: "star" | "ball" | "cup" | "fire" | "people" | "swap";
}

function useBadges(): Badge[] {
  const fan = useFan();
  const warmup = useStore(app, (s) => s.warmupDone);
  const votes = useStore(app, (s) => s.votes);
  const exact = fan.rounds.filter((r) => r.exact > 0).length;
  const best = Math.max(0, ...fan.rounds.map((r) => r.starters));
  const debut = fan.rounds.find((r) => r.total > 0);
  const voted = MARKET_VOTES.filter((v) => votes[v.id] !== undefined).length;
  const streak = fan.streak.count;
  return [
    {
      id: "exato", name: "Placar exato", art: "star", earned: exact > 0, progress: exact > 0 ? 1 : 0,
      note: exact > 0 ? count(exact, "vez", "vezes") : "10 pontos",
      how: "Diga o placar certinho de um jogo do Belo.",
      status: exact > 0 ? `Você já cravou ${count(exact, "placar", "placares")}.` : "Você ainda não cravou nenhum.",
    },
    {
      id: "estreia", name: "Estreia", art: "ball", earned: !!debut, progress: debut ? 1 : 0,
      note: debut ? `na ${debut.round}ª rodada` : "1º ponto",
      how: "Faça o seu primeiro ponto.",
      status: debut ? `Aconteceu na ${debut.round}ª rodada.` : "Pode ser no jogo de hoje.",
    },
    {
      id: "time", name: "Time inteiro", art: "people", earned: best === STARTERS, progress: best / STARTERS,
      note: `${best} de ${STARTERS}`,
      how: "Acerte os 11 que começam jogando.",
      status: best === STARTERS ? "Você acertou todo mundo!" : best > 0 ? `Seu melhor até aqui foi ${best} de ${STARTERS}.` : "Monte seu time antes do jogo para concorrer.",
    },
    {
      id: "cinco", name: "Cinco seguidos", art: "fire", earned: fan.streak.bonus > 0, progress: Math.min(1, streak / STREAK_GOAL),
      note: `${Math.min(streak, STREAK_GOAL)} de ${STREAK_GOAL}`,
      how: "Palpite em 5 jogos seguidos do Belo.",
      status: streak > 0 ? `Você está com ${count(streak, "jogo seguido", "jogos seguidos")}.` : "O primeiro pode ser hoje.",
    },
    {
      id: "olheiro", name: "Olheiro", art: "swap", earned: false, progress: 0,
      note: `${voted} de ${MARKET_VOTES.length}`,
      how: "Acerte os três palpites do Mercado.",
      status: voted === 0 ? "Você ainda não palpitou no Mercado." : `Você já respondeu ${voted} de ${MARKET_VOTES.length}. Falta o clube confirmar.`,
    },
    {
      id: "aquecimento", name: "Aquecimento", art: "cup", earned: warmup, progress: warmup ? 1 : 0,
      note: warmup ? "feito" : "1 minuto",
      how: "Jogue o aquecimento até o fim.",
      status: warmup ? "Feito! Você já sabe como tudo funciona." : "Fica logo aqui embaixo, em Aprender.",
    },
  ];
}

/** Selos ganhos e os que faltam. Tocar explica como ganhar. */
export function Badges() {
  const badges = useBadges();
  const [open, setOpen] = useState(false);
  const [id, setId] = useState(badges[0].id);
  const shown = badges.find((b) => b.id === id)!;
  return (
    <Card style={styles.card}>
      <CardTitle aside={`${badges.filter((b) => b.earned).length} de ${badges.length}`}>Conquistas</CardTitle>
      <View style={styles.grid}>
        {badges.map((badge) => (
          <Press
            key={badge.id}
            onPress={() => {
              setId(badge.id);
              setOpen(true);
            }}
            accessibilityLabel={`${badge.name}, ${badge.earned ? "conquistado" : "ainda não"}. ${badge.note}`}
            style={styles.item}
          >
            <Medal badge={badge} size={80} />
            <View style={styles.name}>
              <T size={14} weight={600} color={badge.earned ? colors.white : colors.text2} align="center" numberOfLines={2} leading={1.2} maxFontSizeMultiplier={1.1}>
                {badge.name}
              </T>
              <T size={13} color={colors.text3} align="center" maxFontSizeMultiplier={1.1}>
                {badge.note}
              </T>
            </View>
          </Press>
        ))}
      </View>
      <Sheet open={open} onClose={() => setOpen(false)} title={shown.name} footer={<Button label="Entendi" onPress={() => setOpen(false)} />}>
        <View style={styles.sheetArt}>
          <Medal badge={shown} size={124} />
        </View>
        <T size={18} weight={600} align="center" leading={1.35}>
          {shown.how}
        </T>
        <T size={15} color={colors.text2} align="center" leading={1.4}>
          {shown.status}
        </T>
      </Sheet>
    </Card>
  );
}

function Medal({ badge, size }: { badge: Badge; size: number }) {
  const { earned, progress, art } = badge;
  const ink = earned ? colors.white : colors.text3;
  const inner = size - 10;
  return (
    <Ring size={size} stroke={earned ? 3.5 : 3} progress={earned ? 1 : progress} track="rgba(255,255,255,0.16)">
      <View style={[styles.medal, { width: inner, height: inner, borderRadius: inner / 2, backgroundColor: earned ? colors.badge : "transparent" }]}>
        {art === "star" ? (
          <Star size={size * 0.44} tone={earned ? "brand" : "brand"} />
        ) : art === "ball" && earned ? (
          <Big size={size * 0.4}>1º</Big>
        ) : (
          <Icon name={art} size={size * 0.38} color={ink} filled={earned && (art === "fire" || art === "cup")} />
        )}
      </View>
      {!earned && (
        <View style={styles.lock}>
          <Icon name="lock" size={13} color={colors.text2} stroke={2.2} />
        </View>
      )}
    </Ring>
  );
}

const styles = StyleSheet.create({
  card: { gap: 18 },
  grid: { flexDirection: "row", flexWrap: "wrap", rowGap: 18 },
  item: { width: "33.33%", alignItems: "center", gap: 9 },
  name: { gap: 1, paddingHorizontal: 2 },
  medal: { alignItems: "center", justifyContent: "center" },
  lock: { position: "absolute", right: -2, bottom: -2, width: 26, height: 26, borderRadius: 13, backgroundColor: colors.selected, alignItems: "center", justifyContent: "center" },
  sheetArt: { alignItems: "center", paddingTop: 6 },
});
