import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { ScorePanels } from "@/components/match/ScorePanels";
import { useSpot, useStory } from "@/components/stories/room";
import { Stories, type StoryPage } from "@/components/stories/Stories";
import { Button } from "@/components/ui/Button";
import { Count } from "@/components/ui/Count";
import { Headline, headlineHeight } from "@/components/ui/Headline";
import { Pop } from "@/components/ui/Reveal";
import { goBack } from "@/components/ui/Screen";
import { Big, T } from "@/components/ui/Text";
import { PointsMeter, type MeterState } from "@/components/warmup/PointsMeter";
import { LIVE_EVENTS } from "@/lib/data";
import { haptics } from "@/lib/haptics";
import { MAX_PER_MATCH } from "@/lib/rules/points";
import { scoreParts, type ScorePart } from "@/lib/scoreParts";
import { points } from "@/lib/words";
import { app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { todayMatch } from "@/state/fan";
import { useLiveMatch } from "@/state/match";
import { fitSize } from "@/theme/bebas";
import { colors } from "@/theme/colors";

const GOALS = LIVE_EVENTS.filter((e) => e.kind === "gol").map((e) => ({ team: e.team, player: e.title, shirt: e.shirt, minute: e.minute }));

/** A contagem do jogo em stories: uma conta por página, com a soma subindo no pé. Aparece uma vez por jogo. */
export function Tally({ onDone }: { onDone: () => void }) {
  const { score, facts } = useLiveMatch();
  const guess = useStore(app, (s) => s.guess);
  const parts = scoreParts(score, guess, facts);
  const pages: StoryPage[] = [
    { id: "apito", chapter: "Fim de jogo", icon: "play", color: colors.bg, beats: [3200], dock: "soma", content: <Whistle belo={facts.belo} rival={facts.rival} /> },
    ...parts.map(
      (part, i): StoryPage => ({
        id: part.id, chapter: "Seus pontos", icon: "cup", beats: [2500], dock: "soma", content: <PartPage part={part} />,
        color: part.got === 0 ? "#141417" : i % 2 ? colors.redDeep : colors.red,
      }),
    ),
    { id: "total", chapter: "Seus pontos", icon: "cup", color: colors.red, dock: "total", content: <TotalPage total={score.total} /> },
  ];
  const docks = { soma: <SumDock parts={parts} />, total: <TotalDock parts={parts} onDone={onDone} /> };
  return <Stories pages={pages} docks={docks} exit={{ label: "Pular a contagem", onPress: onDone }} onLeave={goBack} />;
}

const WHISTLE = ["Apito final"];
function Whistle({ belo, rival }: { belo: number; rival: number }) {
  const { width, height, top, bottom } = useStory();
  const start = top + headlineHeight(WHISTLE, width - 40, 84) + 12 + 22 + 22;
  return (
    <>
      <View style={[styles.head, { paddingTop: top, height: start }]}>
        <Headline lines={WHISTLE} width={width - 40} max={84} />
        <T size={16} color={colors.text2} numberOfLines={1} maxFontSizeMultiplier={1.1}>
          Vamos somar os seus pontos.
        </T>
      </View>
      <ScorePanels value={{ belo, rival }} rival={todayMatch.rival} width={width} height={height - start} covered={bottom} clock={{ label: "Fim", progress: 1 }} goals={GOALS} />
    </>
  );
}

/** Uma das quatro contas: o que você disse e quanto rendeu, em número de cartaz. */
function PartPage({ part }: { part: ScorePart }) {
  const { width, height, top, bottom, active } = useStory();
  const hit = part.got > 0;
  const text = hit ? `+${part.got}` : "0";
  const max = height * 0.12;
  const words = headlineHeight([part.title], width - 40, max) + 14 + 54;
  const open = height - top - words - bottom - 24;
  const size = Math.min(fitSize(text, width - 36, 900), open / 0.7);
  useEffect(() => {
    if (!active) return;
    if (hit) haptics.thud();
    else haptics.tick();
  }, [active, hit]);
  return (
    <View style={[styles.part, { paddingTop: top, paddingBottom: bottom + 10 }]}>
      <View style={styles.words}>
        <Headline lines={[part.title]} width={width - 40} max={max} />
        <T size={18} weight={600} leading={1.34} numberOfLines={2} maxFontSizeMultiplier={1.1}>
          {part.detail}
        </T>
      </View>
      <View style={styles.number} accessible accessibilityLabel={points(part.got)}>
        {active && (
          <Pop from={0.55}>
            <Big size={size} color={hit ? colors.white : "#3a3a40"} align="center">
              {text}
            </Big>
          </Pop>
        )}
      </View>
    </View>
  );
}

function TotalPage({ total }: { total: number }) {
  const { width, height, top, bottom, active } = useStory();
  const lines = total === MAX_PER_MATCH ? ["Acertou", "tudo!"] : total >= 15 ? ["Mandou", "bem!"] : total > 0 ? ["Já soma", "na conta"] : ["Hoje não", "veio nada"];
  const max = height * 0.13;
  const words = headlineHeight(lines, width - 40, max) + 14 + 26;
  const open = height - top - words - bottom - 34;
  const size = Math.min(fitSize("26", width - 60, 900), open / 0.7);
  useEffect(() => {
    if (active) haptics.win();
  }, [active]);
  return (
    <View style={[styles.part, { paddingTop: top, paddingBottom: bottom + 10 }]}>
      <View style={styles.words}>
        <Headline lines={lines} width={width - 40} max={max} />
        <T size={18} weight={600} numberOfLines={1} maxFontSizeMultiplier={1.1}>
          {total > 0 ? `${points(total)} de ${MAX_PER_MATCH} neste jogo.` : `No próximo são mais ${MAX_PER_MATCH}.`}
        </T>
      </View>
      <View style={styles.number}>{active && <Count size={size} value={total} from={0} duration={900} />}</View>
    </View>
  );
}

const stateOf = (part: ScorePart, open: boolean): MeterState => (!open ? "vazio" : part.got > 0 ? "ganho" : "zero");

function Sum({ parts, shown }: { parts: ScorePart[]; shown: number }) {
  const sum = parts.slice(0, shown).reduce((total, part) => total + part.got, 0);
  return (
    <View style={styles.sum}>
      <View style={styles.total}>
        <T size={16.5} weight={600} maxFontSizeMultiplier={1.15}>
          Somando
        </T>
        <Count size={46} value={sum} duration={450} suffix=" pts" />
      </View>
      <PointsMeter states={parts.map((part, i) => stateOf(part, i < shown))} got={parts.map((part) => part.got)} height={38} labels />
    </View>
  );
}

function SumDock({ parts }: { parts: ScorePart[] }) {
  const { at } = useSpot();
  return <Sum parts={parts} shown={Math.min(parts.length, at)} />;
}

function TotalDock({ parts, onDone }: { parts: ScorePart[]; onDone: () => void }) {
  return (
    <View style={styles.sum}>
      <PointsMeter states={parts.map((part) => stateOf(part, true))} got={parts.map((part) => part.got)} height={38} labels />
      <Button label="Ver onde eu fiquei" onPress={onDone} />
    </View>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: 20, gap: 12 },
  part: { flex: 1 },
  words: { paddingHorizontal: 20, gap: 14 },
  number: { flex: 1, alignItems: "center", justifyContent: "center" },
  sum: { gap: 13, paddingTop: 5 },
  total: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, minHeight: 34, paddingHorizontal: 4 },
});
