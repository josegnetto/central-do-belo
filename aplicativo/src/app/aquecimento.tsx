import { router } from "expo-router";
import { useMemo, useState } from "react";
import type { DraftScore } from "@/components/match/ScorePanels";
import { Stories, type StoryPage } from "@/components/stories/Stories";
import { goBack } from "@/components/ui/Screen";
import { Cover } from "@/components/warmup/Cover";
import { ScoreDock, ScorePage, scoreReady, ScorerDock, ScorerPage, TeamDock, TeamPage } from "@/components/warmup/Guess";
import { MatchDock, MatchPage } from "@/components/warmup/Match";
import { RankPage } from "@/components/warmup/Rank";
import { ReadyDock, ReadyPage } from "@/components/warmup/Ready";
import { STREAK_BEATS, STREAK_POSTERS, StreakDock, StreakPage } from "@/components/warmup/Streak";
import { placePlayer } from "@/lib/rules/lineup";
import { MAX_PER_MATCH } from "@/lib/rules/points";
import { warmupMatch, warmupTeam } from "@/lib/warmup";
import { actions, app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { colors } from "@/theme/colors";

/** Quanto o placar final fica na tela. */
const FULL_TIME = 4200;

/** Aquecimento: um jogo de treino, em stories, que ensina palpite, pontos, ranking e sequência. */
export default function WarmupScreen() {
  const isNew = useStore(app, (s) => s.fan === "fora");
  const matchday = useStore(app, (s) => s.moment === "antes");
  const [score, setScore] = useState<DraftScore>({ belo: null, rival: null });
  const [scorer, setScorer] = useState<number | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  /** Cada toque numa resposta conta, mesmo quando repete a de antes. */
  const [taps, setTaps] = useState(0);

  const team = useMemo(() => warmupTeam(scorer ?? 11), [scorer]);
  const lineup = useMemo(() => (pick === null ? team.lineup : placePlayer(team.lineup, team.gap, pick)), [team, pick]);
  const beats = useMemo(() => {
    const starters = lineup.picks.filter((n): n is number => n !== null);
    return warmupMatch({ belo: Math.max(1, score.belo ?? 1), rival: score.rival ?? 0, first: scorer ?? 11 }, starters);
  }, [score, scorer, lineup]);

  const leave = () => {
    if (isNew) router.replace("/conta");
    else goBack();
  };
  const finish = () => {
    actions.finishWarmup(lineup);
    if (isNew) router.push("/conta");
    else goBack();
  };

  const pages: StoryPage[] = [
    { id: "capa", chapter: "Aquecimento", icon: "play", color: colors.red, beats: [4200], content: <Cover /> },
    { id: "placar", chapter: "Seu palpite", icon: "ball", color: colors.bg, ready: scoreReady(score), dock: "placar", content: <ScorePage value={score} onChange={setScore} /> },
    {
      id: "gol", chapter: "Seu palpite", icon: "ball", color: colors.red, ready: scorer !== null, answer: taps, auto: 950, dock: "gol",
      content: (
        <ScorerPage
          value={scorer}
          onChange={(shirt) => {
            setScorer(shirt);
            setPick(null);
            setTaps(taps + 1);
          }}
        />
      ),
    },
    { id: "time", chapter: "Seu time", icon: "people", color: colors.pitch, ready: pick !== null, answer: taps, auto: 1300, dock: "time", content: <TeamPage team={team} value={pick} /> },
    {
      id: "jogo", chapter: "Bola rolando", icon: "play", color: colors.bg, dock: "jogo", content: <MatchPage beats={beats} />,
      beats: beats.map((beat, i) => beat.run + (i === beats.length - 1 ? FULL_TIME : beat.hold)),
    },
    { id: "ranking", chapter: "Ranking", icon: "cup", color: colors.light, beats: [1700, 5000], content: <RankPage total={MAX_PER_MATCH} /> },
    ...STREAK_POSTERS.map(
      (poster): StoryPage => ({ id: `seguido${poster.game}`, chapter: "Sua sequência", icon: "fire", color: poster.color, beats: STREAK_BEATS[poster.game], dock: "sequencia", content: <StreakPage poster={poster} /> }),
    ),
    {
      id: "pronto", chapter: "Tudo pronto", icon: "check", color: colors.red, dock: "pronto",
      content: <ReadyPage note={isNew && matchday ? "E o time que você montou já vale para o jogo de hoje." : undefined} />,
    },
  ];
  const docks = {
    placar: <ScoreDock value={score} />,
    gol: <ScorerDock value={scorer} />,
    time: (
      <TeamDock
        team={team}
        value={pick}
        onChange={(shirt) => {
          setPick(shirt);
          setTaps(taps + 1);
        }}
      />
    ),
    jogo: <MatchDock beats={beats} />,
    sequencia: <StreakDock first={6} />,
    pronto: <ReadyDock label={isNew ? "Criar minha conta" : "Voltar ao app"} onPress={finish} />,
  };
  return <Stories pages={pages} docks={docks} exit={{ label: "Pular o aquecimento", onPress: leave }} onLeave={goBackOut} />;
}

/** Sai do aquecimento pela porta por onde entrou. */
function goBackOut() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}
