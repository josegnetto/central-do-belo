import { router, useFocusEffect, useIsFocused } from "expo-router";
import { useCallback, useRef, type ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type ScrollViewInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Target } from "@/components/guide/Target";
import { setScroller } from "@/components/guide/scrollers";
import { startTour, tour } from "@/components/guide/tour";
import { useColumn } from "@/hooks/useColumn";
import { TOURS, type TourId } from "@/lib/tours";
import { app } from "@/state/app";
import { useFan } from "@/state/fan";
import { explain, openHelp } from "@/state/info";
import { colors, TAB_BAR_HEIGHT } from "@/theme/colors";
import { RoundButton } from "./Button";
import { Icon } from "./Icon";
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
  const scroll = useRef<ScrollViewInstance>(null);
  const offset = useRef(0);
  const focused = useIsFocused();

  useFocusEffect(
    useCallback(() => {
      const scroller = {
        by: (delta: number) => scroll.current?.scrollTo({ y: Math.max(0, offset.current + delta), animated: true }),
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
    }, [id]),
  );

  return (
    <ScrollView
      ref={scroll}
      style={[styles.fill, Platform.OS === "web" && !focused && styles.covered]}
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingHorizontal: pad,
        paddingBottom: tabBarBottom(insets.bottom) + TAB_BAR_HEIGHT + 26,
        gap: 14,
      }}
      showsVerticalScrollIndicator={false}
      scrollEventThrottle={32}
      onScroll={(e) => {
        offset.current = e.nativeEvent.contentOffset.y;
      }}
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
            <T size={15} color={colors.text3} leading={1.35}>
              {subtitle}
            </T>
          )}
        </View>
      )}
      {children}
    </ScrollView>
  );
}

export function HelpButton({ id }: { id: TourId }) {
  return <RoundButton icon="question" label="Ajuda desta página" bg={colors.card} color={colors.text2} iconSize={22} onPress={() => openHelp(id)} />;
}

interface PushScreenProps {
  title: ReactNode;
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

/** Página aberta por cima das abas: volta no alto e botão principal preso no pé. */
export function PushScreen({ title, subtitle, right, footer, children, onBack, back = "back", gap = 14, form }: PushScreenProps) {
  const insets = useSafeAreaInsets();
  const { pad } = useColumn();
  return (
    <KeyboardAvoidingView enabled={!!form} behavior="padding" style={styles.fill}>
      <View style={[styles.pushHeader, { paddingTop: insets.top + 10, paddingHorizontal: pad }]}>
        <RoundButton icon={back} label="Voltar" onPress={onBack ?? goBack} />
        <View style={styles.pushTitle}>
          {typeof title === "string" ? (
            <T size={17} weight={600} align="center" accessibilityRole="header" numberOfLines={1}>
              {title}
            </T>
          ) : (
            title
          )}
          {subtitle && (
            <T size={13} color={colors.text3} align="center" numberOfLines={1}>
              {subtitle}
            </T>
          )}
        </View>
        <View style={styles.pushRight}>{right}</View>
      </View>
      <ScrollView
        style={styles.fill}
        contentContainerStyle={{ paddingHorizontal: pad, paddingTop: 4, paddingBottom: footer ? 20 : insets.bottom + 28, gap, flexGrow: form ? 1 : undefined }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      {footer && (
        <View style={{ paddingHorizontal: pad, paddingTop: 12, paddingBottom: Math.max(insets.bottom, 18), backgroundColor: colors.bg }}>
          {footer}
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

/** Volta, ou vai para o Início quando a página foi aberta direto. */
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace("/inicio");
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  // No navegador, a aba de trás continua montada: some do teclado e do leitor de tela.
  covered: { visibility: "hidden" } as object,
  shrink: { flexShrink: 1 },
  streak: { height: 44, borderRadius: 22, backgroundColor: colors.card, flexDirection: "row", alignItems: "center", gap: 6, paddingLeft: 13, paddingRight: 16 },
  tabHeader: { gap: 2, paddingBottom: 4 },
  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, minHeight: 48 },
  actions: { flexDirection: "row", gap: 8 },
  pushHeader: { flexDirection: "row", alignItems: "center", gap: 8, paddingBottom: 10 },
  pushTitle: { flex: 1, minWidth: 0 },
  pushRight: { minWidth: 44, alignItems: "flex-end" },
});
