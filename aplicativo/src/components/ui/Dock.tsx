import { StyleSheet, type ViewProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Glass } from "./Glass";
import { dockBottom, FLOAT } from "./Island";

/** Placa de vidro no pé da tela, com o botão principal. A página passa por trás dela. */
export function Dock({ style, ...rest }: ViewProps) {
  const insets = useSafeAreaInsets();
  return <Glass radius={34} {...rest} style={[styles.dock, { bottom: dockBottom(insets.bottom) }, style]} />;
}

const styles = StyleSheet.create({
  dock: { position: "absolute", left: FLOAT, right: FLOAT, padding: 10 },
});
