import { Image } from "expo-image";

/** Marca CDB com a estrela. */
export function Logo({ height = 38 }: { height?: number }) {
  return (
    <Image
      source={require("@/assets/images/logo.png")}
      style={{ height, width: (height * 266) / 160 }}
      contentFit="contain"
      accessibilityLabel="Central do Belo"
    />
  );
}
