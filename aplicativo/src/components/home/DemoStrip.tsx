import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { T } from "@/components/ui/Text";
import { actions, app, type Moment } from "@/state/app";
import { liveActions } from "@/state/live";
import { colors } from "@/theme/colors";
import { useStore } from "@/state/createStore";

const NEXT: Record<Moment, { text: string; label: string; go: () => void }> = {
  antes: {
    text: "Adiante o relógio e veja o jogo acontecer em um minuto.",
    label: "Começar o jogo",
    go: () => {
      actions.setMoment("aovivo");
      router.push("/ao-vivo");
    },
  },
  aovivo: { text: "O jogo está rolando acelerado.", label: "Pular para o fim", go: liveActions.finish },
  depois: { text: "Veja o app no dia seguinte, sem jogo.", label: "Dia seguinte", go: () => actions.setMoment("semjogo") },
  semjogo: {
    text: "Volte para antes do jogo e palpite de novo.",
    label: "Voltar ao jogo",
    go: () => {
      app.set({ guess: null });
      actions.setMoment("antes");
    },
  },
};

/** Atalho que só existe na versão de teste, para passear pelos momentos do dia. */
export function DemoStrip() {
  const moment = useStore(app, (s) => s.moment);
  const { text, label, go } = NEXT[moment];
  return (
    <View style={styles.box}>
      <View style={styles.text}>
        <T size={13} weight={600} color={colors.text3}>
          Versão de teste
        </T>
        <T size={14} color={colors.text2} leading={1.35}>
          {text}
        </T>
      </View>
      <Button label={label} tone="up" height={44} onPress={go} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: "row", alignItems: "center", gap: 12, flexWrap: "wrap", borderRadius: 28, borderWidth: 1.5, borderStyle: "dashed", borderColor: "rgba(255,255,255,0.22)", padding: 16 },
  text: { flex: 1, minWidth: 150, gap: 2 },
});
