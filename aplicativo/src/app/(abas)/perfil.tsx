import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Target } from "@/components/guide/Target";
import { Badges } from "@/components/profile/Badges";
import { FanCard } from "@/components/profile/FanCard";
import { TestPanel } from "@/components/profile/TestPanel";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, Hairline } from "@/components/ui/Card";
import { LinkRow } from "@/components/ui/LinkRow";
import { TabScreen } from "@/components/ui/Screen";
import { T } from "@/components/ui/Text";
import { ToggleRow } from "@/components/ui/Toggle";
import { actions, app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { useFan } from "@/state/fan";
import { showToast } from "@/state/toast";
import { colors } from "@/theme/colors";

const SWITCHES = [
  { id: "gols", label: "Gols do Belo", detail: "Na hora em que a bola entra" },
  { id: "escalacao", label: "Escalação divulgada", detail: "Quando sai o time oficial" },
  { id: "mercado", label: "Mercado confirmado", detail: "Quando uma negociação fecha" },
  { id: "noticias", label: "Notícias", detail: "As principais do Belo" },
];

export default function ProfileScreen() {
  const { isNew } = useFan();
  const switches = useStore(app, (s) => s.switches);
  return (
    <TabScreen id="perfil" title="Perfil" subtitle="Sua camisa, seus selos e os ajustes.">
      <FanCard />
      <Button label="Trocar nome e número" icon="user" tone="card" height={50} onPress={() => router.push("/camisa")} />
      <Target id="conquistas">
        <Badges />
      </Target>
      <Target id="aprender">
        <Card style={styles.list}>
          <CardTitle>Aprender</CardTitle>
          <View>
            <LinkRow icon="cup" label="Como ganho pontos" detail="As contas, com exemplos" onPress={() => router.push("/regras")} />
            <Hairline style={styles.line} />
            <LinkRow icon="play" label="Refazer o aquecimento" detail="Um jogo de treino, em 1 minuto" onPress={() => router.push("/aquecimento")} />
            <Hairline style={styles.line} />
            <LinkRow
              icon="question"
              label="Ver os guias de novo"
              detail="Aparecem ao abrir cada página"
              go={false}
              onPress={() => {
                app.set({ toursSeen: [] });
                showToast({ icon: "question", title: "Guias ligados", text: "Abra uma página aí embaixo para ver o dela." });
              }}
            />
          </View>
        </Card>
      </Target>
      <Card style={styles.list}>
        <CardTitle>Notificações</CardTitle>
        <View>
          {SWITCHES.map((item, i) => (
            <View key={item.id}>
              {i > 0 && <Hairline />}
              <ToggleRow label={item.label} detail={item.detail} value={switches[item.id]} onChange={() => actions.toggleSwitch(item.id)} />
            </View>
          ))}
        </View>
      </Card>
      <Card style={styles.plan}>
        <View style={styles.planText}>
          <T size={17} weight={600}>
            {`Teste grátis, faltam ${isNew ? 7 : 5} dias`}
          </T>
          <T size={14} color={colors.text3}>
            Depois, R$ 4,90 por mês
          </T>
        </View>
        <Button label="Ver" tone="up" height={44} accessibilityHint="Abre os detalhes da assinatura" onPress={() => router.push("/assinatura")} />
      </Card>
      <TestPanel />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  list: { gap: 6, paddingBottom: 8 },
  line: { marginLeft: 55 },
  plan: { flexDirection: "row", alignItems: "center", gap: 14 },
  planText: { flex: 1, gap: 2 },
});
