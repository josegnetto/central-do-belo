import { useWindowDimensions } from "react-native";
import { MAX_WIDTH } from "@/theme/colors";

/** Largura da coluna do app e o espaço que sobra dentro das margens. */
export function useColumn() {
  const { width, height } = useWindowDimensions();
  const column = Math.min(width, MAX_WIDTH);
  const small = column < 360;
  const pad = small ? 14 : 16;
  return { column, pad, inner: column - pad * 2, small, height };
}
