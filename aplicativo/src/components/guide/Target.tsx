import { useCallback, type ReactNode } from "react";
import { View, type HostInstance, type StyleProp, type ViewStyle } from "react-native";
import { setTarget } from "./targets";

/** Marca um pedaço da tela para o guia poder iluminar. */
export function Target({ id, children, style }: { id: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const ref = useCallback((view: HostInstance | null) => setTarget(id, view), [id]);
  return (
    <View ref={ref} collapsable={false} style={style}>
      {children}
    </View>
  );
}
