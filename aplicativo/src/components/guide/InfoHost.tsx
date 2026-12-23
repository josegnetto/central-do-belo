import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Star } from "@/components/brand/Star";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Ring } from "@/components/ui/Ring";
import { Sheet } from "@/components/ui/Sheet";
import { Big, T } from "@/components/ui/Text";
import { HELP } from "@/lib/help";
import { TOURS } from "@/lib/tours";
import { closeInfo, info, type Topic } from "@/state/info";
import { useFan } from "@/state/fan";
import { STREAK_GOAL } from "@/lib/rules/streak";
import { colors } from "@/theme/colors";
import { StreakRow, type StreakStep } from "./StreakRow";
import { currentScroller } from "./scrollers";
import { startTour } from "./tour";
import { useStore } from "@/state/createStore";

/** Folha de ajuda da página e as explicações curtas. Uma só para o app todo. */
export function InfoHost() {
  const topic = useStore(info, (s) => s.topic);
  const help = useStore(info, (s) => s.help);
  return (
    <>
      <HelpSheet help={help} />
      <TopicSheet topic={topic} />
    </>
  );
}

function HelpSheet({ help }: { help: ReturnType<typeof info.get>["help"] }) {
  const content = help ? HELP[help] : null;
  const replay = () => {
    if (!help) return;
    closeInfo();
    setTimeout(() => startTour(help, TOURS[help], currentScroller()), 260);
  };
  return (
    <Sheet
      open={content !== null}
      onClose={closeInfo}
      title={content?.title ?? ""}
      footer={
        <View style={styles.footer}>
          <Button
            label="Como ganho pontos"
            onPress={() => {
              closeInfo();
              router.push("/regras");
            }}
          />
          <Button label="Mostrar na tela" tone="up" onPress={replay} />
        </View>
      }
    >
      {content?.items.map((item) => (
        <Line key={item.title} icon={item.icon} title={item.title} text={item.text} />
      ))}
    </Sheet>
  );
}

function Line({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  return (
    <View style={styles.line}>
      <View style={styles.lineIcon}>
        <Icon name={icon} size={20} color={colors.hot} />
      </View>
      <View style={styles.lineText}>
        <T size={16} weight={600}>
          {title}
        </T>
        <T size={15} color={colors.text2} leading={1.4}>
          {text}
        </T>
      </View>
    </View>
  );
}

const TITLES: Record<Topic, string> = {
  sequencia: "Sua sequência",
  folga: "Folga guardada",
  camarote: "O Camarote",
  olheiro: "Selo Olheiro",
  lacrado: "Palpite lacrado",
  primeirogol: "O primeiro gol do Belo",
  capitao: "O capitão",
};

function TopicSheet({ topic }: { topic: Topic | null }) {
  return (
    <Sheet
      open={topic !== null}
      onClose={closeInfo}
      title={topic ? TITLES[topic] : ""}
      footer={<Button label="Entendi" onPress={closeInfo} />}
    >
      {topic === "sequencia" && <StreakTopic />}
      {topic === "folga" && (
        <>
          <Art>
            <StreakRow steps={[{ state: "feito" }, { state: "feito" }, { state: "folga" }, { state: "feito" }]} size={48} />
          </Art>
          <P>Esqueceu de palpitar num jogo? A folga entra no lugar e sua sequência continua de onde estava.</P>
          <P>Você tem uma. Depois de usar, ela volta quando você completa 5 jogos.</P>
        </>
      )}
      {topic === "camarote" && <BoxTopic />}
      {topic === "olheiro" && (
        <>
          <Art>
            <Ring size={92} stroke={8} progress={1}>
              <Star size={40} />
            </Ring>
          </Art>
          <P>Acerte os três palpites do Mercado e o selo aparece no seu perfil, para a torcida ver.</P>
          <P>Cada acerto também vale 5 pontos no ranking.</P>
        </>
      )}
      {topic === "lacrado" && (
        <>
          <Art>
            <View style={styles.sealArt}>
              <Icon name="lock" size={36} />
            </View>
          </Art>
          <P>Seu palpite fica escondido dos outros até a bola rolar. Assim ninguém copia ninguém.</P>
          <P>Enquanto o jogo não começa, você pode trocar quantas vezes quiser. Depois do apito, não muda mais.</P>
        </>
      )}
      {topic === "primeirogol" && (
        <>
          <Art>
            <Icon name="ball" size={64} />
          </Art>
          <P>Vale o primeiro jogador do Belo a marcar, mesmo que o outro time tenha feito gol antes. Gol contra não conta.</P>
          <P>Se você acha que o Belo não marca, o palpite vira “ninguém” e também vale 5 pontos.</P>
        </>
      )}
      {topic === "capitao" && (
        <>
          <Art>
            <View style={styles.captain}>
              <T size={26} weight={800}>
                C
              </T>
            </View>
          </Art>
          <P>O capitão é a sua escolha de liderança e aparece no time que você compartilha. Ele não muda os pontos.</P>
        </>
      )}
    </Sheet>
  );
}

function StreakTopic() {
  const { streak } = useFan();
  const inCycle = streak.count % STREAK_GOAL;
  const steps: StreakStep[] = Array.from({ length: STREAK_GOAL }, (_, i) =>
    i < inCycle ? { state: "feito" } : i === STREAK_GOAL - 1 ? { state: "premio" } : { state: "falta" },
  );
  return (
    <>
      <Art>
        <StreakRow steps={steps} size={48} />
      </Art>
      <P>
        {streak.count === 0
          ? "Cada jogo com palpite acende uma bolinha. Quando a quinta acender, você ganha 5 pontos extras."
          : `Você já palpitou em ${streak.count} ${streak.count === 1 ? "jogo seguido" : "jogos seguidos"}. Quando a quinta bolinha acender, você ganha 5 pontos extras.`}
      </P>
      <P>
        {streak.shield
          ? "Se esquecer um jogo, sua folga segura a sequência uma vez."
          : "Sua folga já foi usada. Ela volta quando você completar 5 jogos."}
      </P>
    </>
  );
}

function BoxTopic() {
  return (
    <>
      <Art>
        <View style={styles.stand}>
          <View style={[styles.seat, styles.seatTop]}>
            <Big size={30}>100º</Big>
            <View style={styles.seatFans}>
              {["Marina Sá", "Tiago Reis", "Lúcia Melo"].map((n) => (
                <Avatar key={n} name={n} size={34} tone="white" />
              ))}
            </View>
          </View>
          <View style={styles.seatLine} />
          <View style={styles.seat}>
            <Big size={30} color={colors.text3}>
              101º
            </Big>
            <T size={14} weight={600} color={colors.text3}>
              Arquibancada
            </T>
          </View>
        </View>
      </Art>
      <P>Os 100 primeiros do ranking ficam no Camarote. O resto da torcida fica na Arquibancada.</P>
      <P>É questão de honra: não tem prêmio em dinheiro. A lista muda a cada jogo, então dá para entrar e dá para cair.</P>
    </>
  );
}

const Art = ({ children }: { children: React.ReactNode }) => <View style={styles.art}>{children}</View>;
const P = ({ children }: { children: React.ReactNode }) => (
  <T size={16} color={colors.text2} leading={1.42}>
    {children}
  </T>
);

const styles = StyleSheet.create({
  footer: { gap: 10 },
  line: { flexDirection: "row", gap: 14 },
  lineIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.up, alignItems: "center", justifyContent: "center" },
  lineText: { flex: 1, gap: 3, paddingTop: 1 },
  art: { backgroundColor: colors.bg, borderRadius: 24, paddingVertical: 24, paddingHorizontal: 14, minHeight: 116, justifyContent: "center", alignItems: "stretch" },
  sealArt: { alignSelf: "center", width: 88, height: 88, borderRadius: 44, backgroundColor: colors.red, alignItems: "center", justifyContent: "center" },
  captain: { alignSelf: "center", width: 72, height: 72, borderRadius: 36, backgroundColor: colors.red, alignItems: "center", justifyContent: "center" },
  stand: { gap: 10 },
  seat: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, minHeight: 56, borderRadius: 18, backgroundColor: colors.card },
  seatTop: { backgroundColor: colors.red },
  seatFans: { flexDirection: "row", gap: 6 },
  seatLine: { height: 2, borderRadius: 1, backgroundColor: colors.hot },
});
