import AsyncStorage from "@react-native-async-storage/async-storage";
import { renderRouter } from "expo-router/testing-library";
import { SAMPLE_FAN, SQUAD } from "@/lib/data";
import { crowdLineup } from "@/lib/rules/lineup";
import { app, INITIAL, type AppState } from "@/state/app";

export const guess = { belo: 2, rival: 1, first: 11 };

/** Abre o app inteiro numa tela, com a memória do aparelho já preenchida. Só para testes. */
export async function open(initialUrl: string, state: Partial<AppState> = {}) {
  const saved: AppState = {
    ...INITIAL,
    fan: "exemplo",
    account: SAMPLE_FAN,
    warmupDone: true,
    lineup: { ...crowdLineup(SQUAD, "4-3-3"), captain: 10 },
    toursSeen: ["inicio", "jogos", "mercado", "torcida", "perfil"],
    ...state,
  };
  app.set(saved);
  await AsyncStorage.setItem("cdb:v1", JSON.stringify(saved));
  await renderRouter("./src/app", { initialUrl });
}
