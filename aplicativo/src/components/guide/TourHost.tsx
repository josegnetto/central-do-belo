import { useEffect, useRef, useState } from "react";
import { BackHandler, Platform, StyleSheet, View, type HostInstance, type ViewProps } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { Button } from "@/components/ui/Button";
import { Glass, GlassTarget } from "@/components/ui/Glass";
import { Icon } from "@/components/ui/Icon";
import { Press } from "@/components/ui/Press";
import { Reveal } from "@/components/ui/Reveal";
import { T } from "@/components/ui/Text";
import { useTween } from "@/hooks/useTween";
import { actions } from "@/state/app";
import { scene } from "@/state/scene";
import { showToast } from "@/state/toast";
import { colors } from "@/theme/colors";
import { TOUR_IDS } from "@/lib/tours";
import { measureTarget, type Rect } from "./targets";
import { endTour, tour } from "./tour";
import { useStore } from "@/state/createStore";

const PAD = 6;

/** Retângulo de cantos redondos, em desenho. */
function rounded({ x, y, width: w, height: h }: Rect, radius: number): string {
  const r = Math.min(radius, w / 2, h / 2);
  return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
}

/**
 * O guia da primeira visita: escurece a tela, ilumina uma parte e explica em uma
 * frase. Fica na raiz do app para poder apontar também a barra de baixo.
 */
export function TourHost() {
  const id = useStore(tour, (s) => s.id);
  if (!id) return null;
  return <TourOverlay key={id} id={id} />;
}

function TourOverlay({ id }: { id: string }) {
  const insets = useSafeAreaInsets();
  const steps = useStore(tour, (s) => s.steps);
  const index = useStore(tour, (s) => s.index);
  const scroller = useStore(tour, (s) => s.scroller);
  const step = steps[index];
  const target = useStore(scene, (s) => s.target);
  const host = useRef<HostInstance>(null);
  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const [hole, setHole] = useState<Rect | null>(null);
  const last = index === steps.length - 1;

  const finish = () => {
    actions.markTour(id);
    endTour();
  };
  const next = () => (last ? finish() : tour.set({ index: index + 1 }));
  /** Quem pula um guia não quer ver os outros. */
  const skip = () => {
    TOUR_IDS.forEach(actions.markTour);
    endTour();
    showToast({ title: "Tudo bem", text: "Quando quiser ajuda, toque no ponto de interrogação no alto da página." });
  };

  // Rola até a parte aparecer, mede e ilumina.
  useEffect(() => {
    if (!step || frame.height === 0) return;
    let alive = true;
    const measure = async () => {
      const origin = await new Promise<{ x: number; y: number }>((resolve) => {
        if (!host.current) return resolve({ x: 0, y: 0 });
        host.current.measureInWindow((x, y) => resolve({ x, y }));
        setTimeout(() => resolve({ x: 0, y: 0 }), 400);
      });
      const rect = await measureTarget(step.target);
      return rect && { ...rect, x: rect.x - origin.x, y: rect.y - origin.y };
    };
    const run = async () => {
      let rect = await measure();
      if (!alive) return;
      if (!rect) return next();
      const top = insets.top + 76;
      const bottom = frame.height - 300;
      const fits = rect.y >= top && rect.y + Math.min(rect.height, 260) <= bottom;
      if (!fits && scroller && step.target !== "abas") {
        scroller.by(rect.y - top);
        await new Promise((r) => setTimeout(r, 420));
        rect = await measure();
        if (!alive || !rect) return;
      }
      setHole({ x: rect.x - PAD, y: rect.y - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2 });
    };
    run();
    return () => {
      alive = false;
    };
    // `next` muda a cada desenho; o que manda aqui é o passo e o tamanho da tela.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, frame, scroller, insets.top]);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      finish();
      return true;
    });
    return () => sub.remove();
  });

  return (
    <View
      ref={host}
      collapsable={false}
      style={StyleSheet.absoluteFill}
      onLayout={(e) => setFrame({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
      accessibilityViewIsModal
      role="dialog"
      aria-modal
      aria-label={step?.title}
    >
      {hole && step && <Spot hole={hole} radius={step.radius ?? 32} frame={frame} />}
      {hole && step && (
        <Bubble frame={frame} hole={hole} top={insets.top + 12} bottom={Math.max(insets.bottom, 14)}>
          <GlassTarget value={target}>
            <Glass radius={32} style={styles.bubble}>
              <Reveal key={index} y={8} style={styles.row}>
                <View style={styles.icon}>
                  <Icon name={step.icon} size={22} />
                </View>
                <View style={styles.text}>
                  <T size={17} weight={700}>
                    {step.title}
                  </T>
                  <T size={15} color={colors.text2} leading={1.38}>
                    {step.text}
                  </T>
                </View>
              </Reveal>
              <View style={styles.foot}>
                <View style={styles.dots} accessibilityLabel={`Passo ${index + 1} de ${steps.length}`}>
                  {steps.map((s, i) => (
                    <View key={s.target + i} style={[styles.dot, i === index && styles.dotOn]} />
                  ))}
                </View>
                {!last && (
                  <Press onPress={skip} accessibilityLabel="Pular o guia" style={styles.skip} hitSlop={4}>
                    <T size={15} weight={600} color={colors.text3}>
                      Pular
                    </T>
                  </Press>
                )}
                <Button label={last ? "Entendi" : "Próximo"} height={44} onPress={next} />
              </View>
            </Glass>
          </GlassTarget>
        </Bubble>
      )}
    </View>
  );
}

function Spot({ hole, radius, frame }: { hole: Rect; radius: number; frame: { width: number; height: number } }) {
  const x = useTween(hole.x, { duration: 340 });
  const y = useTween(hole.y, { duration: 340 });
  const width = useTween(hole.width, { duration: 340 });
  const height = useTween(hole.height, { duration: 340 });
  const shape = rounded({ x, y, width, height }, radius);
  return (
    <Reveal y={0} style={StyleSheet.absoluteFill}>
      <Svg width={frame.width} height={frame.height}>
        <Path d={`M0 0h${frame.width}v${frame.height}h${-frame.width}z${shape}`} fill="#000000" fillOpacity={0.62} fillRule="evenodd" />
        <Path d={shape} fill="none" stroke="#ffffff" strokeOpacity={0.55} strokeWidth={2} />
      </Svg>
    </Reveal>
  );
}

/** Põe o balão embaixo do recorte, ou em cima quando não cabe. */
function Bubble({ hole, frame, top, bottom, children }: { hole: Rect; frame: { height: number }; top: number; bottom: number; children: React.ReactNode }) {
  const [height, setHeight] = useState(190);
  const below = hole.y + hole.height + 14;
  const above = hole.y - 14 - height;
  const y = below + height <= frame.height - bottom ? below : above >= top ? above : frame.height - bottom - height;
  return (
    <Slide y={y} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      {children}
    </Slide>
  );
}

/** O balão escorrega de um passo para o outro, junto com o recorte. */
function Slide({ y, children, onLayout }: { y: number; children: React.ReactNode; onLayout: ViewProps["onLayout"] }) {
  const reduced = useReducedMotion();
  const top = useSharedValue(y);
  useEffect(() => {
    top.set(reduced ? y : withSpring(y, { duration: 420, dampingRatio: 0.9 }));
  }, [y, reduced, top]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: top.get() }] }));
  return (
    <Animated.View style={[styles.place, style]} onLayout={onLayout}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  place: { position: "absolute", left: 10, right: 10, top: 0 },
  bubble: { padding: 14, gap: 12 },
  row: { flexDirection: "row", gap: 13, paddingTop: 2, paddingHorizontal: 2 },
  icon: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.red, alignItems: "center", justifyContent: "center" },
  text: { flex: 1, gap: 4 },
  foot: { flexDirection: "row", alignItems: "center", gap: 6 },
  dots: { flex: 1, flexDirection: "row", gap: 6, paddingLeft: 4 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.22)" },
  dotOn: { width: 20, backgroundColor: colors.hot },
  skip: { minHeight: 44, paddingHorizontal: 14, justifyContent: "center" },
});
