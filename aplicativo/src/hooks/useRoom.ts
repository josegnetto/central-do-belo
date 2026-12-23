import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** Altura livre da tela, sem o recorte de cima e a barra de baixo. */
export function useRoom() {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const free = height - insets.top - insets.bottom;
  return { free, tall: free >= 700, short: free < 620 };
}
