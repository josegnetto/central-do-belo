import { BlurTargetView, BlurView } from "expo-blur";
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from "expo-glass-effect";
import { createContext, use, useRef, useSyncExternalStore, type ComponentRef, type ReactNode, type RefObject } from "react";
import { Platform, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { colors } from "@/theme/colors";

/** Vidro de verdade do iPhone, do iOS 26 em diante. Antes disso, um desfoque com a mesma cor. */
const LIQUID = Platform.OS === "ios" && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

/**
 * dark: o padrão, legível em cima de qualquer cor.
 * thin: deixa passar mais cor, para avisos pequenos.
 * thick: folhas com texto comprido.
 * night: some no fundo preto e só aparece quando algo passa por trás.
 */
export type GlassTone = "dark" | "thin" | "thick" | "night";
const TONES: Record<GlassTone, { tint: string; solid: string; blur: string; intensity: number }> = {
  dark: { tint: "rgba(62,62,70,0.6)", solid: "#26262a", blur: "blur(22px) saturate(190%) brightness(54%)", intensity: 70 },
  thin: { tint: "rgba(60,60,68,0.4)", solid: "#2b2b30", blur: "blur(16px) saturate(190%) brightness(56%)", intensity: 50 },
  thick: { tint: "rgba(28,28,32,0.76)", solid: "#1c1c1f", blur: "blur(30px) saturate(170%) brightness(80%)", intensity: 90 },
  night: { tint: "rgba(0,0,0,0.56)", solid: "#000000", blur: "blur(20px) saturate(160%)", intensity: 40 },
};

export type GlassTargetRef = RefObject<ComponentRef<typeof View> | null>;
/** No Android o vidro só embaça o que está dentro de um alvo, e cada página informa o seu. */
export const GlassTarget = createContext<GlassTargetRef | null>(null);

/** O que passa por baixo (`children`) e o que flutua por cima (`over`). */
export function GlassScene({ children, over, target }: { children: ReactNode; over?: ReactNode; target?: GlassTargetRef }) {
  const own = useRef<ComponentRef<typeof View>>(null);
  const ref = target ?? own;
  return (
    <>
      {/* Quem está dentro do alvo não pode embaçar o próprio alvo. */}
      <GlassTarget value={null}>
        {Platform.OS === "android" ? (
          <BlurTargetView ref={ref} style={styles.fill}>
            {children}
          </BlurTargetView>
        ) : (
          <View style={styles.fill}>{children}</View>
        )}
      </GlassTarget>
      <GlassTarget value={ref}>{over}</GlassTarget>
    </>
  );
}

const solidQuery = Platform.OS === "web" && typeof window !== "undefined" ? window.matchMedia?.("(prefers-reduced-transparency: reduce)") : undefined;
const watchSolid = (listener: () => void) => {
  solidQuery?.addEventListener("change", listener);
  return () => solidQuery?.removeEventListener("change", listener);
};
/** Quem pede menos transparência no aparelho vê cor cheia. O iPhone já faz isso sozinho. */
const useSolid = () => useSyncExternalStore(watchSolid, () => solidQuery?.matches ?? false, () => false);

interface Props extends ViewProps {
  radius?: number;
  tone?: GlassTone;
  /** Cantos diferentes, para o que encosta na borda da tela. */
  corners?: Pick<ViewStyle, "borderTopLeftRadius" | "borderTopRightRadius" | "borderBottomLeftRadius" | "borderBottomRightRadius">;
  /** Sem sombra, para o que não flutua. */
  flat?: boolean;
  /** Sem o filete de luz, para faixa que vai de uma borda à outra. */
  plain?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Placa de vidro: mostra, embaçado, o que passa por trás. A borda é um filete de luz. */
export function Glass({ radius = 28, corners, tone = "dark", flat, plain, style, children, ...rest }: Props) {
  const shape: ViewStyle = { borderRadius: radius, ...corners };
  return (
    <View {...rest} style={[shape, !flat && styles.shadow, style]}>
      <Pane shape={shape} tone={tone} edge={plain ? null : styles.edge} />
      {children}
    </View>
  );
}

function Pane({ shape, tone, edge }: { shape: ViewStyle; tone: GlassTone; edge: ViewStyle | null }) {
  const target = use(GlassTarget);
  const solid = useSolid();
  const { tint, solid: full, blur, intensity } = TONES[tone];
  const night = tone === "night";
  if (LIQUID && !night) {
    return <GlassView pointerEvents="none" glassEffectStyle="regular" colorScheme="dark" tintColor={tint} style={[StyleSheet.absoluteFill, shape]} />;
  }
  if (Platform.OS === "web") {
    const pane = solid ? { backgroundColor: full } : { backgroundColor: tint, backdropFilter: blur };
    return <View pointerEvents="none" style={[StyleSheet.absoluteFill, shape, edge, pane as object]} />;
  }
  // No Android, sem alvo para embaçar (folha, aviso por cima de tudo), a placa fica quase cheia.
  const blind = Platform.OS === "android" && !target;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, shape, styles.clip]}>
      {!blind && (
        <BlurView
          style={StyleSheet.absoluteFill}
          tint={night ? "dark" : "systemThinMaterialDark"}
          intensity={intensity}
          blurTarget={target ?? undefined}
          blurMethod="dimezisBlurViewSdk31Plus"
        />
      )}
      <View style={[StyleSheet.absoluteFill, shape, edge, blind ? { backgroundColor: full, opacity: 0.96 } : { backgroundColor: tint }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  clip: { overflow: "hidden" },
  shadow: { boxShadow: "0px 10px 30px rgba(0,0,0,0.34)" },
  edge: { borderWidth: 1, borderColor: colors.edge, boxShadow: "inset 0px 1px 0px rgba(255,255,255,0.16)" },
});
