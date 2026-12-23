import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Star } from "@/components/brand/Star";
import { Target } from "@/components/guide/Target";
import { Avatar } from "@/components/ui/Avatar";
import { Button, Pill } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Count } from "@/components/ui/Count";
import { Icon } from "@/components/ui/Icon";
import { Press } from "@/components/ui/Press";
import { Bar } from "@/components/ui/Ring";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { FAN_CURVE, NEWCOMER_CURVE, PODIUM_AFTER, PODIUM_BEFORE, TOTAL_FANS } from "@/lib/data";
import { hour } from "@/lib/dates";
import { MAX_PER_MATCH, POINTS, STARTERS } from "@/lib/rules/points";
import { BOX_SIZE, boxProgress, projectedPosition } from "@/lib/rules/ranking";
import { ordinal, places, points } from "@/lib/words";
import { app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { neighbors, target, todayMatch, useFan } from "@/state/fan";
import { explain } from "@/state/info";
import { useNextStep } from "@/state/nextStep";
import { colors } from "@/theme/colors";
import { Podium } from "./Podium";
import { RankRow } from "./RankRow";

/** O ranking que soma todos os jogos. */
export function Overall() {
  const fan = useFan();
  const moment = useStore(app, (s) => s.moment);
  const near = neighbors(fan);
  const climbed = fan.finished && fan.before.position !== null && fan.position !== null ? fan.before.position - fan.position : 0;
  return (
    <>
      <Target id="lugar">
        <Place />
      </Target>
      {(moment === "antes" || moment === "aovivo") && (
        <Target id="simular">
          <Simulator />
        </Target>
      )}
      {near.length > 0 && (
        <Card style={styles.list}>
          <View style={styles.listHead}>
            <CardTitle aside={climbed > 0 ? <Pill icon="up">{places(climbed)}</Pill> : undefined}>Perto de você</CardTitle>
          </View>
          {near.map((n) => (
            <RankRow
              key={n.name}
              position={n.position}
              name={n.name}
              points={n.points}
              me={n.me}
              detail={
                n.me
                  ? undefined
                  : n.ready !== undefined && moment === "antes"
                    ? n.ready
                      ? "Já palpitou"
                      : "Ainda não palpitou"
                    : n.points === fan.points
                      ? "Empatado com você"
                      : `${points(Math.abs(n.points - fan.points))} ${n.points > fan.points ? "na frente" : "atrás"}`
              }
            />
          ))}
        </Card>
      )}
      <Podium title="Quem está liderando" aside={`${TOTAL_FANS} torcedores`} fans={fan.finished ? PODIUM_AFTER : PODIUM_BEFORE} />
    </>
  );
}

/** Seu lugar e quem dá para passar. */
function Place() {
  const { small } = useColumn();
  const fan = useFan();
  const step = useNextStep();
  const rival = target(fan);
  const gap = rival ? rival.points - fan.points : 0;
  const label = step && rival && (step.id === "palpite" || step.id === "time") ? `${step.label} e passar ${rival.name}` : step?.label;

  if (fan.position === null) {
    return (
      <View style={styles.place}>
        <View style={styles.placeStar} pointerEvents="none">
          <Star size={250} tone="onRed" />
        </View>
        <View style={styles.newbie} accessible accessibilityRole="header" accessibilityLabel="Você entra no ranking com 1 ponto">
          <T size={16} weight={600}>
            Você entra no ranking com
          </T>
          <Big size={small ? 84 : 104}>1 ponto</Big>
        </View>
        <T size={15} weight={500} leading={1.4}>
          {fan.finished ? "No próximo jogo tem mais 26 em disputa." : `Hoje, às ${hour(todayMatch.date)}, dá para fazer até ${MAX_PER_MATCH}.`}
        </T>
        {step ? <Button label={step.label} onPress={step.go} /> : <Ready />}
      </View>
    );
  }
  return (
    <View style={styles.place}>
      <View style={styles.placeRow}>
        <View style={styles.placeLeft} accessible accessibilityRole="header" accessibilityLabel={`Você está em ${ordinal(fan.position)}, com ${points(fan.points)}`}>
          <T size={15} weight={600}>
            Você está em
          </T>
          <Big size={small ? 92 : 112}>{ordinal(fan.position)}</Big>
          <T size={15} weight={600}>
            {`com ${points(fan.points)}`}
          </T>
        </View>
        {rival && (
          <View style={styles.placeRight}>
            <View style={styles.faces}>
              <Avatar name={fan.name} size={44} tone="black" />
              <View style={styles.faceOver}>
                <Avatar name={rival.name} size={44} tone="white" />
              </View>
            </View>
            <T size={16} weight={600} align="right" leading={1.35}>
              {`${rival.name} está\n${points(gap)} na frente`}
            </T>
          </View>
        )}
      </View>
      {step && label ? <Button label={label} onPress={step.go} /> : <Ready />}
    </View>
  );
}

const Ready = () => (
  <View style={styles.ready}>
    <Icon name="check" size={20} stroke={2.6} />
    <T size={16} weight={600}>
      Tudo enviado. Agora é torcer.
    </T>
  </View>
);

const PARTS = [
  { id: "winner", label: "Quem\nganha", points: POINTS.winner },
  { id: "exact", label: "Placar\nexato", points: POINTS.exact },
  { id: "first", label: "Primeiro\ngol", points: POINTS.first },
  { id: "starters", label: "Os 11\ndo time", points: STARTERS * POINTS.starter },
] as const;
type PartId = (typeof PARTS)[number]["id"];

/** Faz a conta de onde a pessoa vai parar com cada acerto. */
function Simulator() {
  const { small } = useColumn();
  const fan = useFan();
  const [on, setOn] = useState<PartId[]>(["winner", "exact", "first"]);
  const total = PARTS.filter((p) => on.includes(p.id)).reduce((sum, p) => sum + p.points, 0);
  const curve = fan.isNew ? NEWCOMER_CURVE : FAN_CURVE;
  const from = fan.position ?? TOTAL_FANS + 1;
  const position = projectedPosition(curve, total);
  const climb = from - position;

  // Cravar o placar já inclui acertar quem ganha.
  const toggle = (id: PartId) =>
    setOn((list) => {
      if (list.includes(id)) return list.filter((p) => p !== id && !(id === "winner" && p === "exact"));
      return [...list, id, ...(id === "exact" && !list.includes("winner") ? (["winner"] as const) : [])];
    });

  const message =
    total === 0
      ? "Ligue o que você acha que acerta hoje."
      : position <= BOX_SIZE
        ? "Você entraria no Camarote, entre os 100 primeiros!"
        : fan.isNew
          ? `Você já passaria ${climb} torcedores na estreia.`
          : `Ainda faltariam ${places(position - BOX_SIZE)} para o Camarote.`;

  return (
    <Card style={styles.simulator}>
      <CardTitle>Até onde você sobe hoje?</CardTitle>
      <View style={styles.result} accessible accessibilityLiveRegion="polite" accessibilityLabel={`Com ${points(total)}, você iria para ${ordinal(position)}. ${message}`}>
        {fan.isNew && total === 0 ? (
          <Big size={small ? 66 : 80} color="#7b7b83">
            -
          </Big>
        ) : (
          <Count size={small ? 66 : 80} value={position} suffix="º" duration={450} />
        )}
        <View style={styles.resultRight}>
          {climb > 0 && total > 0 ? <Pill icon="up">{places(climb)}</Pill> : <Pill tone="up">Seu lugar de agora</Pill>}
          <T size={14} weight={500} color={colors.text2}>
            {`com ${points(total)}`}
          </T>
        </View>
      </View>
      <View style={styles.chips}>
        {PARTS.map((part) => {
          const active = on.includes(part.id);
          return (
            <Press
              key={part.id}
              feel="tick"
              onPress={() => toggle(part.id)}
              accessibilityRole="switch"
              accessibilityLabel={`${part.label.replace("\n", " ")}, ${points(part.points)}`}
              accessibilityState={{ checked: active }}
              style={[styles.chip, active && styles.chipOn]}
            >
              <Big size={30} color={active ? colors.ink : colors.white}>{`+${part.points}`}</Big>
              <T size={12.5} weight={600} color={active ? colors.ink : colors.text2} align="center" leading={1.2} maxFontSizeMultiplier={1.1}>
                {part.label}
              </T>
            </Press>
          );
        })}
      </View>
      <Press sink={0.99} onPress={() => explain("camarote")} accessibilityLabel="O que é o Camarote" hitSlop={5} style={styles.bar}>
        <Bar progress={Math.max(0.03, boxProgress(from, position))} fromZero={false} duration={450} />
        <View style={styles.barEnds}>
          <T size={13} weight={600}>
            Arquibancada
          </T>
          <T size={13} weight={600}>
            Camarote, top 100
          </T>
        </View>
      </Press>
      <T size={14} weight={500} color={colors.text2} leading={1.35}>
        {message}
      </T>
    </Card>
  );
}

const styles = StyleSheet.create({
  place: { backgroundColor: colors.red, borderRadius: 36, padding: 20, gap: 20, overflow: "hidden" },
  placeStar: { position: "absolute", right: -84, top: -40 },
  placeRow: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  placeLeft: { gap: 14 },
  placeRight: { flexShrink: 1, alignItems: "flex-end", justifyContent: "flex-end", gap: 12 },
  faces: { flexDirection: "row" },
  faceOver: { marginLeft: -9 },
  newbie: { gap: 16 },
  ready: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 54, borderRadius: 27, backgroundColor: colors.redDeep },
  simulator: { gap: 16 },
  result: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 10, minHeight: 58 },
  resultRight: { alignItems: "flex-end", gap: 7 },
  chips: { flexDirection: "row", gap: 7 },
  chip: { flex: 1, minHeight: 84, borderRadius: 22, backgroundColor: colors.up, alignItems: "center", justifyContent: "center", gap: 9, paddingHorizontal: 3, paddingVertical: 10 },
  chipOn: { backgroundColor: colors.white },
  bar: { gap: 8 },
  barEnds: { flexDirection: "row", justifyContent: "space-between" },
  list: { gap: 0, paddingTop: 16, paddingBottom: 8 },
  listHead: { paddingBottom: 6, minHeight: 34, justifyContent: "center" },
});
