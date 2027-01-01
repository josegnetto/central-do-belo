import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Pitch, POSITION_NAME } from "@/components/lineup/Pitch";
import { Button } from "@/components/ui/Button";
import { Press } from "@/components/ui/Press";
import { dockBottom, ISLAND_HEIGHT, islandTop } from "@/components/ui/Island";
import { Bar } from "@/components/ui/Ring";
import { goBack, PushScreen } from "@/components/ui/Screen";
import { Segmented } from "@/components/ui/Segmented";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { SQUAD } from "@/lib/data";
import {
  changeFormation, countPicks, crowdLineup, emptyLineup, FORMATION_IDS, FORMATIONS, isComplete, placePlayer, type Lineup,
} from "@/lib/rules/lineup";
import { STARTERS } from "@/lib/rules/points";
import { count } from "@/lib/words";
import { actions, app } from "@/state/app";
import { explain } from "@/state/info";
import { showToast } from "@/state/toast";
import { colors } from "@/theme/colors";

const firstEmpty = (lineup: Lineup) => {
  const i = lineup.picks.indexOf(null);
  return i < 0 ? null : i;
};

/** Altura da placa do pé: título, cartas e botão. */
const FOOTER = 240;
/** O que ela encolhe em celular baixo: cartas menores e sem o botão enquanto falta gente. */
const CARD_TRIM = 28;
const BUTTON = 66;
/** Dica com a barra de quantos já entraram, e a faixa dos esquemas. */
const HINT = 48;
const SCHEMES = 62;

export default function LineupScreen() {
  const { inner, height: screen } = useColumn();
  const insets = useSafeAreaInsets();
  const [saved] = useState(() => app.get().lineup);
  const [draft, setDraft] = useState<Lineup>(() => saved ?? emptyLineup());
  const [selected, setSelected] = useState<number | null>(() => firstEmpty(saved ?? emptyLineup()));
  const picked = countPicks(draft);
  const missing = STARTERS - picked;
  const slot = selected === null ? null : FORMATIONS[draft.formation][selected];
  const current = selected === null ? null : draft.picks[selected];
  // O campo ocupa o que sobra entre o cabeçalho e a escolha, sem ficar achatado.
  // Em celular baixo some a dica, as cartas encolhem e o botão só entra com o time completo.
  const short = screen < 720;
  const head = islandTop(insets.top) + ISLAND_HEIGHT + 12;
  const foot = dockBottom(insets.bottom) + 16 + FOOTER - (short ? CARD_TRIM + BUTTON : 0);
  const room = screen - head - foot - SCHEMES - (short ? 0 : HINT);
  const pitch = Math.round(Math.max(short ? 264 : 322, Math.min(inner * 1.17, room)));

  const pick = (shirt: number) => {
    if (selected === null) return;
    const next = placePlayer(draft, selected, shirt);
    setDraft(next);
    const empty = firstEmpty(next);
    if (empty !== null) setSelected(empty);
  };
  const leave = () => {
    // Quem saiu no meio encontra o time do jeito que deixou.
    if (!isComplete(saved) && picked > 0) actions.sendLineup(draft);
    goBack();
  };
  const save = () => {
    actions.sendLineup(draft);
    showToast({ icon: "check", title: "Time enviado", text: "Cada titular que você acertou vale 1 ponto quando o jogo acabar.", red: true });
    goBack();
  };

  // Primeiro quem está no lugar, depois quem está livre. Quem já joga em outro lugar vai para o fim.
  const order = (shirt: number) => (shirt === current ? 0 : draft.picks.includes(shirt) ? 2 : 1);
  const choices = slot
    ? SQUAD.filter((p) => p.position === slot.position).sort((a, b) => order(a.number) - order(b.number) || b.crowd - a.crowd)
    : [];
  const hint =
    picked === 0
      ? "Quem você acha que começa jogando?"
      : missing > 0
        ? `${missing === 1 ? "Falta 1" : `Faltam ${missing}`}. Cada acerto vale 1 ponto.`
        : "Time completo, vale até 11 pontos.";

  return (
    <PushScreen
      title="Monte seu time"
      subtitle={`${draft.formation}, ${picked} de ${STARTERS}`}
      onBack={leave}
      gap={12}
      right={
        picked > 0 && (
          <Press
            onPress={() => {
              setDraft(emptyLineup(draft.formation));
              setSelected(0);
            }}
            accessibilityLabel="Tirar todos os jogadores"
            style={styles.clear}
          >
            <T size={15} weight={600} color={colors.hot}>
              Limpar
            </T>
          </Press>
        )
      }
      footer={
        <View style={styles.footer}>
          <View style={styles.pickerHead}>
            <T size={18} weight={700} style={styles.pickerTitle}>
              {slot ? `${current === null ? "Escolha o" : "Trocar o"} ${POSITION_NAME[slot.position]}` : "Tudo certo?"}
            </T>
            {picked === 0 ? (
              <Button
                label="Time da torcida"
                tone="glass"
                height={40}
                accessibilityHint="Preenche com os mais escalados"
                onPress={() => {
                  setDraft(crowdLineup(SQUAD, draft.formation));
                  setSelected(null);
                }}
              />
            ) : (
              current !== null &&
              (draft.captain === current ? (
                <Press onPress={() => explain("capitao")} accessibilityLabel="É o capitão. Entender" style={styles.captainOn}>
                  <T size={14} weight={600}>
                    É o capitão
                  </T>
                </Press>
              ) : (
                <Button label="Fazer capitão" tone="glass" height={40} onPress={() => setDraft({ ...draft, captain: current })} />
              ))
            )}
          </View>
          {slot ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.strip} contentContainerStyle={styles.cards}>
              {choices.map((p) => {
                const here = current === p.number;
                const used = !here && draft.picks.includes(p.number);
                return (
                  <Press
                    key={p.number}
                    feel="tap"
                    onPress={() => pick(p.number)}
                    accessibilityLabel={`${p.name}. ${here ? "Escolhido" : used ? "Já está no time, troca de lugar" : `${p.crowd}% da torcida escala`}`}
                    accessibilityState={{ selected: here }}
                    style={[styles.card, short && styles.cardShort, here && styles.cardOn]}
                  >
                    <Big size={short ? 28 : 34} color={used ? colors.text3 : colors.white}>
                      {p.number}
                    </Big>
                    <View style={styles.cardText}>
                      <T size={14} weight={600} color={used ? colors.text3 : colors.white} numberOfLines={1} align="center" maxFontSizeMultiplier={1.1}>
                        {p.short}
                      </T>
                      {!short && (
                        <T size={12} color={here ? colors.white : colors.text3} numberOfLines={1} align="center" maxFontSizeMultiplier={1.1}>
                          {here ? "Escalado" : used ? "No time" : `${p.crowd}% escala`}
                        </T>
                      )}
                    </View>
                  </Press>
                );
              })}
            </ScrollView>
          ) : (
            <View style={[styles.idle, short && styles.idleShort]}>
              <T size={15} color={colors.text2} leading={1.4}>
                {short ? "Toque num jogador para trocar ou fazer capitão." : "Toque num jogador do campo para trocar ou para fazer capitão. Quando gostar do time, é só salvar."}
              </T>
            </View>
          )}
          {!(short && missing > 0) && (
            <Button label={missing > 0 ? count(missing, "jogador falta", "jogadores faltam") : "Salvar meu time"} disabled={missing > 0} onPress={save} />
          )}
        </View>
      }
    >
      {!short && (
        <View style={styles.hint}>
          <T size={15} weight={500} color={colors.text2} numberOfLines={1} maxFontSizeMultiplier={1.1}>
            {hint}
          </T>
          <Bar progress={picked / STARTERS} height={8} duration={400} fromZero={false} />
        </View>
      )}
      <Segmented
        label="Esquema"
        value={draft.formation}
        onChange={(id) => {
          const next = changeFormation(draft, id);
          setDraft(next);
          setSelected(firstEmpty(next));
        }}
        options={FORMATION_IDS.map((id) => ({ id, label: id }))}
      />
      <Pitch lineup={draft} width={inner} height={pitch} selected={selected} onSelect={setSelected} compact={short} />
    </PushScreen>
  );
}

const styles = StyleSheet.create({
  clear: { minHeight: 44, paddingHorizontal: 10, justifyContent: "center" },
  footer: { gap: 12 },
  hint: { gap: 10, paddingHorizontal: 4 },
  idle: { minHeight: 102, justifyContent: "center", paddingHorizontal: 6 },
  pickerHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, minHeight: 40, paddingLeft: 6 },
  pickerTitle: { flexShrink: 1 },
  captainOn: { minHeight: 40, borderRadius: 20, paddingHorizontal: 16, justifyContent: "center", backgroundColor: colors.red },
  // A fileira vai de borda a borda da placa.
  strip: { marginHorizontal: -10 },
  cards: { gap: 8, paddingHorizontal: 10 },
  card: { width: 94, minHeight: 102, borderRadius: 24, backgroundColor: colors.glassUp, alignItems: "center", justifyContent: "center", gap: 12, paddingHorizontal: 6 },
  cardShort: { minHeight: 102 - CARD_TRIM, gap: 9 },
  idleShort: { minHeight: 0, paddingBottom: 4 },
  cardOn: { backgroundColor: colors.red },
  cardText: { gap: 1, alignSelf: "stretch" },
});
