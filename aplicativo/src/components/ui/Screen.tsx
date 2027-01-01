import { router, useFocusEffect, useIsFocused } from "expo-router";
import { useCallback, useEffect, useRef, useState, type ComponentRef, type ReactNode } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, View, type ScrollView } from "react-native";
import Animated, { useAnimatedRef, useScrollOffset } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { setScroller } from "@/components/guide/scrollers";
import { Target } from "@/components/guide/Target";
import { startTour, tour } from "@/components/guide/tour";
import { useColumn } from "@/hooks/useColumn";
import { TOURS, type TourId } from "@/lib/tours";
import { app } from "@/state/app";
import { useFan } from "@/state/fan";
import { explain, openHelp } from "@/state/info";
import { scene } from "@/state/scene";
import { colors, TAB_BAR_HEIGHT } from "@/theme/colors";
import { RoundButton } from "./Button";
import { Dock } from "./Dock";
import { Entrance } from "./Entrance";
import { Glass, GlassScene } from "./Glass";
import { Icon } from "./Icon";
import { dockBottom, Island, ISLAND_HEIGHT, islandTop } from "./Island";
import { PAGE_GAP, ScrollSpace } from "./pageScroll";
import { Press } from "./Press";
import { Big, T } from "./Text";

/** Distância da barra de abas até o pé da tela. */
export const tabBarBottom = (inset: number) => Math.max(inset - 10, 14);

/** Jogos seguidos com palpite. Tocar explica. */
export function StreakPill() {
  const { streak } = useFan();
  const label = streak.count === 1 ? "1 jogo seguido com palpite" : `${streak.count} jogos seguidos com palpite`;
  return (
    <Target id="fogo">
      <Press onPress={() => explain("sequencia")} accessibilityLabel={`Sequência: ${label}`} style={styles.streak}>
        <Icon name="fire" size={22} color={streak.count > 0 ? colors.hot : "#6b6b72"} />
        <Big size={26}>{streak.count}</Big>
      </Press>
    </Target>
  );
}

/** Faixa de vidro atrás do relógio e da bateria, para a página passar sem embolar. */
function StatusGlass({ height }: { height: number }) {
  if (height === 0) return null;
  return <Glass flat plain tone="night" radius={0} style={[styles.status, { height }]} pointerEvents="none" />;
}

interface TabScreenProps {
  id: TourId;
  /** Sem título, a página monta o próprio cabeçalho. */
  title?: string;
  subtitle?: string;
  header?: ReactNode;
  children: ReactNode;
}

/** Página de aba: título, o que se faz ali em uma linha, ajuda e o guia da primeira visita. */
export function TabScreen({ id, title, subtitle, header, children }: TabScreenProps) {
  const insets = useSafeAreaInsets();
  const { pad } = useColumn();
  const scroll = useAnimatedRef<ScrollView>();
  const y = useScrollOffset(scroll);
  const glass = useRef<ComponentRef<typeof View>>(null);
  const covered = useCovered();
  const foot = tabBarBottom(insets.bottom) + TAB_BAR_HEIGHT + 26;

  useFocusEffect(
    useCallback(() => {
      scene.set({ target: glass });
      const scroller = {
        by: (delta: number) => scroll.current?.scrollTo({ y: Math.max(0, y.get() + delta), animated: true }),
      };
      setScroller(scroller);
      const timer = setTimeout(() => {
        const { toursSeen, fan } = app.get();
        if (fan === "fora" || toursSeen.includes(id) || tour.get().id) return;
        startTour(id, TOURS[id], scroller);
      }, 900);
      return () => {
        clearTimeout(timer);
        setScroller(null);
      };
    }, [id, scroll, y]),
  );

  return (
    <ScrollSpace scroll={scroll} y={y} top={insets.top + 8} foot={foot}>
      <View style={[styles.fill, covered && styles.covered]}>
        <GlassScene target={glass} over={<StatusGlass height={insets.top} />}>
          <Animated.ScrollView
            ref={scroll}
            style={styles.fill}
            contentContainerStyle={{
              paddingTop: insets.top + 12,
              paddingHorizontal: pad,
              paddingBottom: foot,
              gap: PAGE_GAP,
            }}
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={16}
          >
            {header ?? (
              <View style={styles.tabHeader}>
                <View style={styles.titleRow}>
                  <T size={36} weight={700} accessibilityRole="header" numberOfLines={1} style={styles.shrink}>
                    {title}
                  </T>
                  <View style={styles.actions}>
                    <StreakPill />
                    <HelpButton id={id} />
                  </View>
                </View>
                {subtitle && (
                  <T size={15} color={colors.text3} leading={1.35} numberOfLines={2}>
                    {subtitle}
                  </T>
                )}
              </View>
            )}
            {children}
          </Animated.ScrollView>
        </GlassScene>
      </View>
    </ScrollSpace>
  );
}

/** No navegador, a aba de trás continua montada: some depois que a troca termina. */
function useCovered(): boolean {
  const focused = useIsFocused();
  const [covered, setCovered] = useState(false);
  if (focused && covered) setCovered(false);
  useEffect(() => {
    if (Platform.OS !== "web" || focused) return;
    const timer = setTimeout(() => setCovered(true), 320);
    return () => clearTimeout(timer);
  }, [focused]);
  return covered;
}

export function HelpButton({ id }: { id: TourId }) {
  return <RoundButton icon="question" label="Ajuda desta página" bg={colors.card} color={colors.text2} iconSize={22} onPress={() => openHelp(id)} />;
}

interface PushScreenProps {
  /** Sem nome, só o botão de voltar flutua. */
  title?: ReactNode;
  subtitle?: string;
  /** No canto direito do cabeçalho. */
  right?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  onBack?: () => void;
  back?: "back" | "close";
  gap?: number;
  /** Faz o conteúdo ocupar a altura toda e subir junto com o teclado. */
  form?: boolean;
}

/** Página aberta por cima das abas. O cabeçalho e o botão principal são de vidro e a página passa por trás. */
export function PushScreen({ title, subtitle, right, footer, children, onBack, back = "back", gap = PAGE_GAP, form }: PushScreenProps) {
  const insets = useSafeAreaInsets();
  const { pad } = useColumn();
  const head = islandTop(insets.top) + ISLAND_HEIGHT;
  const scroll = useAnimatedRef<ScrollView>();
  const y = useScrollOffset(scroll);
  const [dock, setDock] = useState(74);
  const foot = footer ? dock + dockBottom(insets.bottom) + 16 : insets.bottom + 28;
  return (
    <Entrance>
      <KeyboardAvoidingView enabled={!!form} behavior="padding" style={styles.fill}>
        <ScrollSpace scroll={scroll} y={y} top={head + 8} foot={foot}>
          <GlassScene
            over={
              <>
                <Island title={title} subtitle={subtitle} right={right} back={back} onBack={onBack ?? goBack} />
                {footer && <Dock onLayout={(e) => setDock(e.nativeEvent.layout.height)}>{footer}</Dock>}
              </>
            }
          >
            <Animated.ScrollView
              ref={scroll}
              style={styles.fill}
              contentContainerStyle={{
                paddingHorizontal: pad,
                paddingTop: head + 12,
                paddingBottom: foot,
                gap,
                flexGrow: form ? 1 : undefined,
              }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              scrollEventThrottle={16}
            >
              {children}
            </Animated.ScrollView>
          </GlassScene>
        </ScrollSpace>
      </KeyboardAvoidingView>
    </Entrance>
  );
}

/** Volta, ou vai para o Início quando a página foi aberta direto. */
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace("/inicio");
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  // Some do teclado e do leitor de tela.
  covered: { visibility: "hidden" } as object,
  status: { position: "absolute", left: 0, right: 0, top: 0 },
  shrink: { flexShrink: 1 },
  streak: { height: 44, borderRadius: 22, backgroundColor: colors.card, flexDirection: "row", alignItems: "center", gap: 6, paddingLeft: 13, paddingRight: 16 },
  tabHeader: { gap: 2, paddingBottom: 4 },
  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, minHeight: 48 },
  actions: { flexDirection: "row", gap: 8 },
});
