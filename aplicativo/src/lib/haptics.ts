import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

/** Toques de vibração. No navegador e em aparelho sem motor, não fazem nada. */
const run = (action: () => Promise<void>) => {
  if (Platform.OS !== "web") action().catch(() => {});
};

export const haptics = {
  /** Trocar de opção, mexer no placar. */
  tick: () => run(() => Haptics.selectionAsync()),
  /** Botão principal, jogador escalado. */
  tap: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** Lacrar o palpite, gol. */
  thud: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)),
  win: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
};
