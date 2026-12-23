import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Chip } from "@/components/ui/Button";
import { Hairline } from "@/components/ui/Card";
import { LinkRow } from "@/components/ui/LinkRow";
import { T } from "@/components/ui/Text";
import { actions, app, type Moment } from "@/state/app";
import { useStore } from "@/state/createStore";
import { showToast } from "@/state/toast";
import { colors } from "@/theme/colors";

const MOMENTS: { id: Moment; label: string }[] = [
  { id: "antes", label: "Antes do jogo" },
  { id: "aovivo", label: "Ao vivo" },
  { id: "depois", label: "Fim de jogo" },
  { id: "semjogo", label: "Dia seguinte" },
];

/** Controles que só existem enquanto os dados são de exemplo. */
export function TestPanel() {
  const moment = useStore(app, (s) => s.moment);
  const isSample = useStore(app, (s) => s.fan === "exemplo");
  return (
    <View style={styles.box}>
      <View style={styles.head}>
        <T size={19} weight={700} accessibilityRole="header">
          Versão de teste
        </T>
        <T size={14} color={colors.text2} leading={1.4}>
          Jogos, torcedores e números aqui são de exemplo. Escolha a hora do dia para ver o app em cada momento.
        </T>
      </View>
      <View style={styles.chips}>
        {MOMENTS.map((m) => (
          <Chip
            key={m.id}
            label={m.label}
            selected={moment === m.id}
            onPress={() => {
              actions.setMoment(m.id);
              router.push(m.id === "aovivo" ? "/ao-vivo" : "/inicio");
            }}
          />
        ))}
      </View>
      <View>
        <LinkRow
          icon="user"
          label={isSample ? "Ver como quem acabou de chegar" : "Ver como João, com 3 rodadas"}
          detail={isSample ? "Zero ponto e tudo por fazer" : "58 pontos, em 128º"}
          onPress={() => {
            if (isSample) actions.enterAsNew({ name: "Visitante", shirtName: "Belo", number: 12 });
            else actions.enterAsSample();
            router.push("/inicio");
            showToast({ icon: "user", title: isSample ? "Agora você acabou de chegar" : "Agora você é João Pereira" });
          }}
        />
        <Hairline style={styles.line} />
        <LinkRow
          icon="replay"
          label="Recomeçar do zero"
          detail="Volta para a tela de boas-vindas"
          onPress={() => {
            actions.restart();
            router.dismissTo("/boas-vindas");
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 28, borderWidth: 1.5, borderStyle: "dashed", borderColor: "rgba(255,255,255,0.22)", padding: 18, paddingBottom: 6, gap: 16 },
  head: { gap: 4 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  line: { marginLeft: 55 },
});
