import { use, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Platform, StyleSheet, type HostInstance } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { scrollTo, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";
import { Target } from "@/components/guide/Target";
import { useColumn } from "@/hooks/useColumn";
import { PageScroll, PAGE_GAP } from "./pageScroll";
import { Segmented, SEGMENTED_HEIGHT } from "./Segmented";

interface Props<K extends string> {
  label: string;
  options: readonly { id: K; label: string }[];
  value: K;
  onChange: (id: K) => void;
  panels: Record<K, ReactNode>;
  /** Nome da faixa de abas para o guia iluminar. */
  target?: string;
}
const WEB = Platform.OS === "web";
/** Aba quase vazia ainda dá onde passar o dedo. */
const MIN = 260;

/**
 * Abas de dentro da página. Mudam no toque ou passando o dedo para o lado, e a
 * faixa fica presa no alto quando a página sobe. A aba nova sempre começa do
 * começo, mesmo quando a anterior estava rolada lá embaixo.
 */
export function Tabbed<K extends string>({ label, options, value, onChange, panels, target }: Props<K>) {
  const { column, pad, height } = useColumn();
  const reduced = useReducedMotion();
  const page = use(PageScroll)!;
  const index = Math.max(0, options.findIndex((o) => o.id === value));
  const last = options.length - 1;
  /** Quem dá a altura da página. Só troca quando a nova já chegou. */
  const [settled, setSettled] = useState(index);
  const [all, setAll] = useState(false);
  const area = useRef<HostInstance>(null);
  const pos = useSharedValue(index);
  const goal = useSharedValue(index);
  const from = useSharedValue(index);
  const home = useSharedValue(index);
  /** Quanto a página precisa subir para a faixa encostar no alto. */
  const stick = useSharedValue(100000);
  /** Altura mínima da área. Segura a faixa no alto quando a aba nova é mais curta. */
  const floor = useSharedValue(0);
  const full = height - page.top - SEGMENTED_HEIGHT - PAGE_GAP - page.foot;

  // As outras abas ficam prontas logo depois, para já estarem lá quando o dedo puxar.
  useEffect(() => {
    const timer = setTimeout(() => setAll(true), 700);
    return () => clearTimeout(timer);
  }, []);

  const { y: scrolled } = page;
  /** Antes de trocar: se a faixa já está presa no alto, a página não pode encolher. */
  const hold = () => {
    "worklet";
    if (scrolled.get() >= stick.get() - 1) floor.set(full);
    else if (scrolled.get() < 1) floor.set(0);
  };
  const locate = () => {
    if (!WEB) return hold();
    const box = area.current as unknown as HTMLElement | null;
    const view = page.scroll.current as unknown as { getScrollableNode?: () => HTMLElement } | null;
    const node = view?.getScrollableNode?.();
    if (!box?.getBoundingClientRect || !node?.getBoundingClientRect) return;
    const y = box.getBoundingClientRect().top - node.getBoundingClientRect().top + node.scrollTop;
    stick.set(y - PAGE_GAP - SEGMENTED_HEIGHT - page.top);
    hold();
  };
  const choose = (next: number) => {
    if (next !== index) onChange(options[next].id);
  };

  useEffect(() => {
    if (goal.get() === index) return;
    goal.set(index);
    const land = () => setSettled(index);
    if (reduced) {
      pos.set(index);
      land();
      return;
    }
    pos.set(
      withSpring(index, { duration: 420, dampingRatio: 1 }, (finished) => {
        if (finished) scheduleOnRN(land);
      }),
    );
  }, [index, goal, pos, reduced]);

  useLayoutEffect(() => {
    if (home.get() === settled) return;
    const { scroll, y } = page;
    if (WEB) {
      const top = Math.max(0, stick.get());
      if (y.get() > top) scroll.current?.scrollTo({ y: top, animated: false });
      home.set(settled);
      return;
    }
    scheduleOnUI(() => {
      const top = Math.max(0, stick.get());
      if (y.get() > top) scrollTo(scroll, 0, top, false);
      home.set(settled);
    });
  }, [settled, home, page, stick]);

  const pan = usePanGesture({
    // No navegador, o dedo na vertical continua rolando a página. A biblioteca pede isso no
    // GestureDetector e esquece quando a configuração do gesto muda. Aqui ela guarda.
    // @ts-expect-error aceito, mas não declarado
    touchAction: "pan-y",
    activeOffsetX: [-16, 16],
    failOffsetY: [-12, 12],
    onActivate: () => {
      from.set(pos.get());
      if (WEB) scheduleOnRN(locate);
      else hold();
    },
    onUpdate: (event) => {
      const next = from.get() - event.translationX / column;
      const over = next < 0 ? next : next > last ? next - last : 0;
      pos.set(next - over * 0.72);
    },
    onDeactivate: (event) => {
      const start = Math.round(from.get());
      const moved = pos.get() - start;
      const flick = Math.abs(event.velocityX) > 420 ? -Math.sign(event.velocityX) : 0;
      const step = flick !== 0 && Math.sign(moved) === flick ? flick : Math.abs(moved) > 0.42 ? Math.sign(moved) : 0;
      const to = Math.min(last, Math.max(0, start + step));
      goal.set(to);
      pos.set(
        withSpring(to, { duration: 380, dampingRatio: 1, velocity: -event.velocityX / column }, (finished) => {
          if (finished) scheduleOnRN(setSettled, to);
        }),
      );
      scheduleOnRN(choose, to);
    },
  });

  const row = useAnimatedStyle(() => ({ transform: [{ translateX: -pos.get() * column }] }));
  const room = useAnimatedStyle(() => ({ minHeight: Math.max(MIN, floor.get()) }));
  const held = useAnimatedStyle(() => ({ transform: [{ translateY: WEB ? 0 : Math.max(0, scrolled.get() - stick.get()) }] }));
  const bar = (
    <Segmented
      label={label}
      options={options}
      value={value}
      pos={pos}
      onChange={(id) => {
        locate();
        onChange(id);
      }}
    />
  );
  return (
    <>
      <Animated.View style={[styles.bar, WEB ? ({ position: "sticky", top: page.top } as object) : held]}>
        {target ? <Target id={target}>{bar}</Target> : bar}
      </Animated.View>
      <GestureDetector gesture={pan} touchAction="pan-y">
        <Animated.View
          ref={area}
          collapsable={false}
          style={[{ marginHorizontal: -pad }, room]}
          onLayout={(event) => {
            if (!WEB) stick.set(event.nativeEvent.layout.y - PAGE_GAP - SEGMENTED_HEIGHT - page.top);
          }}
        >
          <Animated.View style={row}>
            {options.map(
              (option, i) =>
                (all || i === index || i === settled) && (
                  <Panel key={option.id} at={i} pos={pos} home={home} settled={i === settled} width={column} pad={pad} stick={stick} scrolled={scrolled}>
                    {panels[option.id]}
                  </Panel>
                ),
            )}
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </>
  );
}

interface PanelProps {
  at: number;
  pos: SharedValue<number>;
  home: SharedValue<number>;
  settled: boolean;
  width: number;
  pad: number;
  stick: SharedValue<number>;
  scrolled: SharedValue<number>;
  children: ReactNode;
}

function Panel({ at, pos, home, settled, width, pad, stick, scrolled, children }: PanelProps) {
  const style = useAnimatedStyle(() => ({
    display: at === home.get() || Math.abs(pos.get() - at) < 0.999 ? "flex" : "none",
    transform: [{ translateY: at === home.get() ? 0 : Math.max(0, scrolled.get() - Math.max(0, stick.get())) }],
  }));
  const left = at * width;
  return (
    <Animated.View
      style={[styles.panel, { width, paddingHorizontal: pad }, settled ? { marginLeft: left } : { position: "absolute", top: 0, left }, style]}
      aria-hidden={!settled}
      accessibilityElementsHidden={!settled}
      importantForAccessibility={settled ? "auto" : "no-hide-descendants"}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: { zIndex: 10 },
  panel: { gap: PAGE_GAP },
});
