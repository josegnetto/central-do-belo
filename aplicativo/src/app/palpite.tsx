import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { ScorerTiles } from "@/components/guess/ScorerTiles";
import { Ticket } from "@/components/guess/Ticket";
import { DemoStrip } from "@/components/home/DemoStrip";
import { ScorePanels, type DraftScore } from "@/components/match/ScorePanels";
import { useSpot, useStory } from "@/components/stories/room";
import { Stories, type StoryPage } from "@/components/stories/Stories";
import { Button } from "@/components/ui/Button";
import { Headline, headlineHeight } from "@/components/ui/Headline";
import { Icon } from "@/components/ui/Icon";
import { Press } from "@/components/ui/Press";
import { goBack } from "@/components/ui/Screen";
import { Big, T } from "@/components/ui/Text";
import { useCountdown } from "@/hooks/useClock";
import { CROWD_SCORES, TEAMS } from "@/lib/data";
import { hour } from "@/lib/dates";
import { countPicks } from "@/lib/rules/lineup";
import { EXACT_SCORE_TOTAL, POINTS, scoreline, STARTERS, type Guess } from "@/lib/rules/points";
import { actions, app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { todayMatch } from "@/state/fan";
import { explain } from "@/state/info";
import { colors } from "@/theme/colors";

const RIVAL = TEAMS[todayMatch.rival].short;

/** O palpite do jogo, em três páginas: placar, primeiro gol e o bilhete lacrado. */
export default function GuessScreen() {
  const saved = useStore(app, (s) => s.guess);
  const [score, setScore] = useState<DraftScore>({ belo: saved?.belo ?? null, rival: saved?.rival ?? null });
  const [scorer, setScorer] = useState<number | null>(typeof saved?.first === "number" ? saved.first : null);
  const { belo, rival } = score;
  const scored = belo !== null && rival !== null;
  const first: Guess["first"] | null = belo === 0 ? "ninguem" : scorer;
  const guess = scored && first !== null ? { belo, rival, first } : null;

  const pages: StoryPage[] = [
    { id: "placar", chapter: "Placar", icon: "ball", color: colors.bg, ready: scored, dock: "placar", content: <ScorePage value={score} onChange={setScore} /> },
    {
      id: "gol", chapter: "Primeiro gol", icon: "ball", color: colors.red, ready: guess !== null, dock: "gol",
      onPass: () => guess && actions.sealGuess(guess),
      content: belo === 0 ? <NobodyPage /> : <ScorerPage value={scorer} onChange={setScorer} />,
    },
    { id: "lacrado", chapter: "Lacrado", icon: "lock", color: colors.bg, dock: "lacrado", content: <SealedPage guess={saved ?? guess} /> },
  ];
  const docks = {
    placar: <ScoreDock value={score} onChange={setScore} />,
    gol: <ScorerDock ready={guess !== null} />,
    lacrado: <SealedDock />,
  };
  return <Stories pages={pages} docks={docks} exit={{ label: "Fechar", onPress: goBack, close: true }} onLeave={goBack} />;
}

const ASK = ["Quanto vai ser?"];
function ScorePage({ value, onChange }: { value: DraftScore; onChange: (v: DraftScore) => void }) {
  const { width, height, top, bottom } = useStory();
  const closes = useCountdown(todayMatch.date);
  const max = height < 700 ? 58 : 80;
  const start = top + headlineHeight(ASK, width - 40, max) + 12 + 22 + 20;
  return (
    <>
      <View style={[styles.head, { paddingTop: top, height: start }]}>
        <Headline lines={ASK} width={width - 40} max={max} />
        <T size={15.5} color={colors.text2} numberOfLines={1} maxFontSizeMultiplier={1.1}>
          {width < 350 ? `Fecha em ${closes}.` : `Belo × ${RIVAL}, hoje. Fecha em ${closes}.`}
        </T>
      </View>
      <ScorePanels value={value} onChange={onChange} rival={todayMatch.rival} width={width} height={height - start} covered={bottom} />
    </>
  );
}

/** O que a torcida escolheu, para quem quer ir junto, e o quanto vale. */
function ScoreDock({ value, onChange }: { value: DraftScore; onChange: (v: DraftScore) => void }) {
  const { next } = useSpot();
  const ready = value.belo !== null && value.rival !== null;
  return (
    <View style={styles.dock}>
      <View style={styles.crowdHead}>
        <T size={14.5} weight={500} color={colors.text2} maxFontSizeMultiplier={1.1}>
          A torcida vai de
        </T>
        <T size={14.5} weight={600} maxFontSizeMultiplier={1.1}>
          {`Cravar vale ${EXACT_SCORE_TOTAL}`}
        </T>
      </View>
      <View style={styles.crowd}>
        {CROWD_SCORES.map((c) => {
          const on = c.belo === value.belo && c.rival === value.rival;
          return (
            <Press
              key={`${c.belo}${c.rival}`}
              feel="tick"
              onPress={() => onChange({ belo: c.belo, rival: c.rival })}
              accessibilityLabel={`${scoreline(c.belo, c.rival)}, ${c.share}% da torcida`}
              accessibilityState={{ selected: on }}
              style={[styles.crowdItem, on && styles.crowdOn]}
            >
              <Big size={28} color={on ? colors.ink : colors.white}>{`${c.belo}-${c.rival}`}</Big>
              <T size={13} weight={600} color={on ? colors.ink2 : colors.text2} maxFontSizeMultiplier={1.1}>{`${c.share}%`}</T>
            </Press>
          );
        })}
      </View>
      <Button label={ready ? "Próximo" : "Toque num lado para pôr gol"} disabled={!ready} onPress={next} />
    </View>
  );
}

const FIRST = ["Quem abre", "o placar?"];
function ScorerPage({ value, onChange }: { value: number | null; onChange: (shirt: number) => void }) {
  const { width, height, top, bottom } = useStory();
  const max = height * 0.115;
  const start = top + headlineHeight(FIRST, width - 40, max) + 24;
  return (
    <>
      <View style={[styles.head, { paddingTop: top, height: start }]}>
        <Headline lines={FIRST} width={width - 40} max={max} />
      </View>
      <View style={styles.tiles}>
        <ScorerTiles value={value} onChange={onChange} height={height - start - bottom} />
      </View>
    </>
  );
}

const NOBODY = ["Ninguém", "do Belo"];
/** Quem disse Belo 0 já respondeu quem faz o primeiro gol. */
function NobodyPage() {
  const { width, height, top, bottom } = useStory();
  return (
    <View style={[styles.nobody, { paddingTop: top, paddingBottom: bottom }]}>
      <Headline lines={NOBODY} width={width - 40} max={height * 0.16} />
      <T size={19} weight={500} leading={1.38}>
        Você disse que o Belo não marca. Se for assim mesmo, os 5 pontos do primeiro gol também são seus.
      </T>
      <View style={styles.zero}>
        <Big size={Math.min(width * 0.9, (height - top - bottom) * 0.62)} color={colors.redDeep}>
          0
        </Big>
      </View>
    </View>
  );
}

function ScorerDock({ ready }: { ready: boolean }) {
  const { next } = useSpot();
  return (
    <View style={styles.dock}>
      <Press onPress={() => explain("primeirogol")} accessibilityLabel="Entender o primeiro gol" style={styles.rule}>
        <T size={15} weight={500} color={colors.text2} style={styles.grow} maxFontSizeMultiplier={1.15}>
          {`Vale ${POINTS.first} pontos. Só conta gol do Belo.`}
        </T>
        <Icon name="question" size={20} color={colors.text2} />
      </Press>
      <Button label={ready ? "Lacrar meu palpite" : "Escolha uma camisa"} icon={ready ? "lock" : undefined} disabled={!ready} onPress={next} />
    </View>
  );
}

const DONE = ["Palpite dado!"];
function SealedPage({ guess }: { guess: Guess | null }) {
  const { width, height, top, bottom, active } = useStory();
  const lineup = useStore(app, (s) => s.lineup);
  if (!guess) return null;
  // Celular baixo: fica o bilhete, que diz o principal. O resto sai.
  const room = height - top - bottom;
  const max = height * 0.11;
  const told = room >= 350;
  const demo = room >= 540;
  const words = headlineHeight(DONE, width - 40, max) + (told ? 12 + 48 : 0);
  return (
    <View style={[styles.sealed, { paddingTop: top, paddingBottom: bottom }]}>
      <View style={styles.words}>
        <Headline lines={DONE} width={width - 40} max={max} />
        {told && (
          <T size={16.5} color={colors.text2} leading={1.4} maxFontSizeMultiplier={1.15}>
            {`Ninguém vê até ${hour(todayMatch.date)}. Até lá, você pode trocar.`}
          </T>
        )}
      </View>
      <View style={styles.ticket}>{active && <Ticket guess={guess} lineup={lineup} rival={RIVAL} room={room - words - 14 - (demo ? 100 : 0)} />}</View>
      {demo && <DemoStrip />}
    </View>
  );
}

function SealedDock() {
  const { go } = useSpot();
  const lineup = useStore(app, (s) => s.lineup);
  const complete = countPicks(lineup) === STARTERS;
  return (
    <View style={styles.dockTight}>
      {complete ? <Button label="Voltar ao Início" onPress={goBack} /> : <Button label="Montar meu time, vale 11" onPress={() => router.replace("/escalacao")} />}
      <View style={styles.pair}>
        <Button label="Trocar palpite" tone="plain" height={44} style={styles.grow} onPress={() => go(0)} />
        <Button label="Por que lacrado?" tone="plain" height={44} style={styles.grow} onPress={() => explain("lacrado")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  head: { paddingHorizontal: 20, gap: 12 },
  tiles: { paddingHorizontal: 12 },
  dock: { gap: 12 },
  dockTight: { gap: 4, marginBottom: -4 },
  pair: { flexDirection: "row" },
  crowdHead: { flexDirection: "row", justifyContent: "space-between", gap: 10, paddingHorizontal: 4, paddingTop: 3 },
  crowd: { flexDirection: "row", gap: 8 },
  crowdItem: { flex: 1, minHeight: 50, borderRadius: 25, backgroundColor: colors.glassUp, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7 },
  crowdOn: { backgroundColor: colors.white },
  rule: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 34, paddingHorizontal: 6 },
  nobody: { flex: 1, paddingHorizontal: 20, gap: 16 },
  zero: { flex: 1, alignItems: "center", justifyContent: "center" },
  sealed: { flex: 1, paddingHorizontal: 14, gap: 14 },
  words: { gap: 12, paddingHorizontal: 6 },
  ticket: { flex: 1, justifyContent: "center" },
});
