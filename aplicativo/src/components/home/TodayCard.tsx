import { router, type Href } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Card, CardTitle } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Press } from "@/components/ui/Press";
import { Pop } from "@/components/ui/Reveal";
import { Ring } from "@/components/ui/Ring";
import { Big, T } from "@/components/ui/Text";
import { MARKET_VOTES, SQUAD } from "@/lib/data";
import { dayMonth, hour, weekday } from "@/lib/dates";
import { countPicks } from "@/lib/rules/lineup";
import { EXACT_SCORE_TOTAL, MARKET_POINTS, POINTS, scoreline, STARTERS } from "@/lib/rules/points";
import { count, points } from "@/lib/words";
import { actions, app } from "@/state/app";
import { nextMatch } from "@/state/fan";
import { colors } from "@/theme/colors";
import { useStore } from "@/state/createStore";

interface Task {
  id: string;
  title: string;
  detail: string;
  done: boolean;
  /** Pontos que a tarefa ainda pode render. */
  worth?: number;
  href?: Href;
  onPress?: () => void;
}

/** O que fazer agora, com quanto cada coisa vale. */
export function TodayCard() {
  const moment = useStore(app, (s) => s.moment);
  return moment === "semjogo" ? <OffDay /> : <Matchday />;
}

function useMarketTask(): Task {
  const votes = useStore(app, (s) => s.votes);
  const left = MARKET_VOTES.filter((v) => votes[v.id] === undefined).length;
  return {
    id: "mercado",
    title: "Palpitar no Mercado",
    detail:
      left === 0
        ? "Respondido, espere o clube confirmar"
        : left === MARKET_VOTES.length
          ? `${left} perguntas, ${MARKET_POINTS} pontos cada`
          : count(left, "pergunta aberta", "perguntas abertas"),
    done: left === 0,
    worth: (left || MARKET_VOTES.length) * MARKET_POINTS,
    href: "/mercado",
  };
}

function Matchday() {
  const guess = useStore(app, (s) => s.guess);
  const picks = useStore(app, (s) => countPicks(s.lineup));
  const market = useMarketTask();
  const scorer = guess && guess.first !== "ninguem" ? SQUAD.find((p) => p.number === guess.first)?.short : null;
  const tasks: Task[] = [
    {
      id: "palpite",
      title: "Dar seu palpite",
      detail: guess
        ? `${scoreline(guess.belo, guess.rival)}, ${scorer ? `primeiro gol de ${scorer}` : "sem gol do Belo"}`
        : "Placar e primeiro gol",
      done: guess !== null,
      worth: EXACT_SCORE_TOTAL + POINTS.first,
      href: "/palpite",
    },
    {
      id: "time",
      title: "Montar o time",
      detail:
        picks === STARTERS
          ? "Enviado, dá para trocar"
          : picks > 0
            ? `${count(STARTERS - picks, "jogador ainda falta", "jogadores ainda faltam")}`
            : "Quem você acha que começa jogando",
      done: picks === STARTERS,
      worth: STARTERS,
      href: "/escalacao",
    },
    market,
  ];
  return <Tasks title="Para fazer hoje" allDone="Tudo pronto. Agora é torcer." tasks={tasks} />;
}

function OffDay() {
  const next = nextMatch(true);
  const reminder = useStore(app, (s) => s.reminders.includes(next.id));
  const rated = useStore(app, (s) => Object.keys(s.ratings).length);
  const market = useMarketTask();
  const tasks: Task[] = [
    {
      id: "notas",
      title: "Dar nota aos jogadores",
      detail: rated > 0 ? `Você avaliou ${count(rated, "jogador", "jogadores")}` : "Quem foi o craque contra o Treze?",
      done: rated > 0,
      href: "/depois-do-jogo",
    },
    market,
    {
      id: "aviso",
      title: reminder ? "Aviso do próximo jogo ligado" : "Ligar o aviso do próximo jogo",
      detail: `${weekday(next.date)}, ${dayMonth(next.date)}, ${hour(next.date)}`,
      done: reminder,
      onPress: () => actions.toggleReminder(next.id),
    },
  ];
  return <Tasks title="Enquanto o jogo não vem" allDone="Tudo em dia. Até o próximo jogo." tasks={tasks} />;
}

function Tasks({ title, allDone, tasks }: { title: string; allDone: string; tasks: Task[] }) {
  const done = tasks.filter((t) => t.done).length;
  const open = tasks.reduce((sum, t) => sum + (t.done ? 0 : (t.worth ?? 0)), 0);
  const finished = done === tasks.length;
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Ring size={60} stroke={6} progress={done / tasks.length}>
          {finished ? <Icon name="check" size={26} color={colors.hot} stroke={2.6} /> : <Big size={24}>{`${done}/${tasks.length}`}</Big>}
        </Ring>
        <View style={styles.headText}>
          <CardTitle>{title}</CardTitle>
          <T size={14} color={colors.text2} leading={1.35}>
            {finished ? allDone : open > 0 ? `Ainda dá para ganhar ${points(open)}` : `${tasks.length - done} de ${tasks.length} por fazer`}
          </T>
        </View>
      </View>
      {tasks.map((task) => (
        <Row key={task.id} task={task} />
      ))}
    </Card>
  );
}

function Row({ task }: { task: Task }) {
  return (
    <Press
      sink={0.98}
      onPress={task.onPress ?? (() => task.href && router.push(task.href))}
      accessibilityLabel={`${task.title}. ${task.detail}.${task.worth ? ` Vale até ${points(task.worth)}.` : ""}${task.done ? " Feito." : ""}`}
      style={styles.row}
    >
      <View style={[styles.mark, task.done ? styles.markOn : styles.markOff]}>
        {task.done && (
          <Pop>
            <Icon name="check" size={20} stroke={2.4} />
          </Pop>
        )}
      </View>
      <View style={styles.rowText}>
        <T size={16} weight={600} color={task.done ? colors.text2 : colors.white}>
          {task.title}
        </T>
        <T size={13.5} color={colors.text3} leading={1.3}>
          {task.detail}
        </T>
      </View>
      {task.worth ? (
        <View style={styles.worth}>
          <T size={12} color={colors.text3}>
            até
          </T>
          <Big size={28} color={task.done ? colors.text3 : colors.white}>
            {`+${task.worth}`}
          </Big>
        </View>
      ) : (
        <Icon name="next" size={20} color={colors.text3} />
      )}
    </Press>
  );
}

const styles = StyleSheet.create({
  card: { gap: 4, paddingBottom: 10 },
  head: { flexDirection: "row", alignItems: "center", gap: 14, paddingBottom: 8 },
  headText: { flex: 1, gap: 2 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 62, paddingVertical: 6 },
  mark: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  markOn: { backgroundColor: colors.red },
  markOff: { borderWidth: 2, borderStyle: "dashed", borderColor: colors.dash },
  rowText: { flex: 1, gap: 2 },
  worth: { flexDirection: "row", alignItems: "center", gap: 5 },
});
