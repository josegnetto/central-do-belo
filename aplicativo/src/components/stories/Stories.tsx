import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, AppState, BackHandler, Platform, StyleSheet, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { cancelAnimation, Easing, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { GlassScene } from "@/components/ui/Glass";
import type { IconName } from "@/components/ui/Icon";
import { dockBottom, islandTop } from "@/components/ui/Island";
import { useColumn } from "@/hooks/useColumn";
import { haptics } from "@/lib/haptics";
import { colors } from "@/theme/colors";
import { SpotContext } from "./room";
import { Slide } from "./Slide";
import { StoryDock } from "./StoryDock";
import { STORY_ISLAND, StoryIsland } from "./StoryIsland";

export interface StoryPage {
  id: string;
  /** Nome e desenho na ilha do alto. */
  chapter: string;
  icon: IconName;
  color: string;
  content: ReactNode;
  /** Quanto cada momento fica na tela, em milésimos. Sem isso, a página espera a pessoa. */
  beats?: readonly number[];
  /** Página com pergunta: só passa depois da resposta. */
  ready?: boolean;
  /** Muda a cada toque numa resposta. Com `auto`, a página passa sozinha depois desse tempo. */
  answer?: number;
  auto?: number;
  /** Nome da placa do pé. Páginas seguidas com o mesmo nome dividem a mesma placa. */
  dock?: string;
  /** Acontece ao passar daqui para a frente, pelo botão ou pelo dedo. */
  onPass?: () => void;
}

interface Props {
  pages: readonly StoryPage[];
  docks: Record<string, ReactNode>;
  /** Saída na ponta da ilha: "Pular", que some na última página, ou o X, que fica sempre. */
  exit?: { label: string; onPress: () => void; close?: boolean };
  /** Voltar na primeira página. */
  onLeave: () => void;
}
const NEXT = "proximo";
const SLIDE = { duration: 460, dampingRatio: 1 } as const;

/**
 * Sequência em formato de stories: barrinhas no alto, toque para passar, segurar
 * para parar e dedo para o lado. As páginas com pergunta esperam a resposta. A
 * ilha do alto e a placa do pé ficam paradas enquanto as páginas passam por trás.
 */
export function Stories({ pages, docks, exit, onLeave }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { column } = useColumn();
  const reduced = useReducedMotion();
  const reader = useReader();
  /** Sem passar sozinho, para quem pediu menos movimento ou usa leitor de tela. */
  const manual = reduced || reader;

  const [spot, setSpot] = useState({ at: 0, beat: 0, was: -1, wasBeat: 0, revisit: false });
  const [settled, setSettled] = useState(0);
  const [held, setHeld] = useState(false);
  const [sizes, setSizes] = useState<Record<string, number>>({});
  const away = useAway();
  const { at, beat } = spot;
  const page = pages[at];
  const blocked = page.ready === false;
  const total = page.beats?.reduce((sum, ms) => sum + ms, 0) ?? 0;
  const duration = manual ? 0 : (page.beats?.[beat] ?? 0);
  const paused = held || away;

  const pos = useSharedValue(0);
  const from = useSharedValue(0);
  const bar = useSharedValue(0);
  const shake = useSharedValue(0);
  /** O arrasto do mouse também termina em clique: esse não conta como toque. */
  const dragged = useRef(false);
  const left = useRef(0);
  const answered = useRef(page.answer);

  const go = (to: number, step = 0) => {
    if (to < 0) return onLeave();
    if (to >= pages.length) return;
    if (to > at) page.onPass?.();
    setSpot({ at: to, beat: step, was: at, wasBeat: beat, revisit: pages[to].ready === true });
  };
  const refuse = () => {
    haptics.thud();
    shake.set(withSequence(withTiming(1, { duration: 60 }), withTiming(-1, { duration: 90 }), withTiming(0.6, { duration: 80 }), withTiming(0, { duration: 90 })));
  };
  const next = () => {
    if (blocked) return refuse();
    if (page.beats && beat < page.beats.length - 1) return setSpot({ ...spot, beat: beat + 1 });
    go(at + 1);
  };
  const back = () => {
    if (page.beats && beat > 0) return setSpot({ ...spot, beat: 0 });
    go(at - 1);
  };
  const tap = (move: () => void) => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    haptics.tick();
    move();
  };
  const onTimer = useEffectEvent(next);
  const onBack = useEffectEvent(back);

  // As páginas deslizam até a atual. A vizinha seguinte só é montada quando a troca termina.
  useEffect(() => {
    pos.set(reduced ? at : withSpring(at, SLIDE));
    const timer = setTimeout(() => setSettled(at), reduced ? 0 : 480);
    return () => clearTimeout(timer);
  }, [at, pos, reduced]);

  // O tempo de cada momento. Ao segurar, guarda o que faltava.
  useEffect(() => {
    left.current = duration;
    if (duration) {
      const before = page.beats!.slice(0, beat).reduce((sum, ms) => sum + ms, 0);
      bar.set(before / total);
    }
    // O que manda é a página e o momento.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, beat, duration]);
  useEffect(() => {
    if (!duration || paused) return;
    const started = Date.now();
    const before = page.beats!.slice(0, beat + 1).reduce((sum, ms) => sum + ms, 0);
    const timer = setTimeout(onTimer, left.current);
    bar.set(withTiming(before / total, { duration: left.current, easing: Easing.linear }));
    return () => {
      clearTimeout(timer);
      cancelAnimation(bar);
      left.current = Math.max(0, left.current - (Date.now() - started));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, beat, duration, paused]);
  useEffect(() => {
    if (page.beats && !manual) return;
    bar.set(withTiming(blocked ? 0.35 : page.beats ? (beat + 1) / page.beats.length : 1, { duration: 320 }));
  }, [at, beat, blocked, manual, page.beats, bar]);

  // Resposta nova passa sozinha. Quem voltou para olhar não é empurrado.
  useEffect(() => {
    answered.current = page.answer;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);
  useEffect(() => {
    if (!page.auto || !page.ready || manual || page.answer === answered.current) return;
    answered.current = page.answer;
    const timer = setTimeout(onTimer, page.auto);
    return () => clearTimeout(timer);
  }, [page.answer, page.auto, page.ready, manual]);

  useEffect(() => {
    if (Platform.OS === "android") {
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        onBack();
        return true;
      });
      return () => sub.remove();
    }
    if (Platform.OS !== "web") return;
    const press = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") onTimer();
      else if (event.key === "ArrowLeft") onBack();
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, []);

  const last = pages.length - 1;
  const max = blocked || at === last ? at : at + 1;
  const min = Math.max(0, at - 1);
  const drag = (on: boolean) => {
    dragged.current = on || dragged.current;
    setHeld(on);
    if (!on) setTimeout(() => (dragged.current = false), 60);
  };
  const pan = usePanGesture({
    // No navegador, o dedo na vertical continua rolando a página. A biblioteca pede isso no
    // GestureDetector e esquece quando a configuração do gesto muda. Aqui ela guarda.
    // @ts-expect-error aceito, mas não declarado
    touchAction: "pan-y",
    activeOffsetX: [-14, 14],
    failOffsetY: [-16, 16],
    onActivate: () => {
      from.set(pos.get());
      scheduleOnRN(drag, true);
    },
    onUpdate: (event) => {
      const to = from.get() - event.translationX / column;
      pos.set(to > max ? max + (to - max) * 0.16 : to < min ? min + (to - min) * 0.16 : to);
    },
    onDeactivate: (event) => {
      const moved = pos.get() - at;
      const flick = Math.abs(event.velocityX) > 380 ? -Math.sign(event.velocityX) : 0;
      const step = Math.abs(moved) > 0.3 || (flick !== 0 && Math.sign(moved) === flick) ? Math.sign(moved) : 0;
      const to = Math.min(max, Math.max(min, at + step));
      pos.set(withSpring(to, { ...SLIDE, velocity: -event.velocityX / column }));
      if (to !== at) scheduleOnRN(go, to);
      else if (blocked && moved > 0.03) scheduleOnRN(refuse);
    },
    onFinalize: () => scheduleOnRN(drag, false),
  });

  // Quem passa as páginas na mão ganha um botão na placa do pé.
  const byHand = (p: StoryPage, index: number) => (manual && (p.beats !== undefined || p.auto !== undefined)) || (index === at && spot.revisit && p.auto !== undefined);
  const dockOf = (p: StoryPage, index: number) => p.dock ?? (byHand(p, index) ? NEXT : null);
  const keys = pages.map(dockOf);
  const measure = (key: string, tall: number) => setSizes((s) => (Math.abs((s[key] ?? 0) - tall) < 1 ? s : { ...s, [key]: tall }));
  const foot = dockBottom(insets.bottom);
  const head = islandTop(insets.top) + STORY_ISLAND;

  return (
    <View style={styles.stage}>
      <SpotContext value={{ id: page.id, at, beat, next, go }}>
        <GlassScene
          over={
            <>
              <StoryIsland pages={pages} at={at} bar={bar} exit={exit?.close || at < last ? exit : undefined} />
              <StoryDock
                keys={keys}
                docks={docks}
                at={at}
                settled={settled}
                pos={pos}
                shake={shake}
                sizes={sizes}
                onSize={measure}
                next={byHand(page, at) ? { label: "Próximo", onPress: next, disabled: blocked } : undefined}
              />
            </>
          }
        >
          <GestureDetector gesture={pan} touchAction="pan-y" userSelect="none">
            <View style={styles.fill} collapsable={false}>
              {pages.map((p, i) => {
                if (Math.abs(i - settled) > 1 && Math.abs(i - at) > 0) return null;
                const key = keys[i];
                const room = {
                  width: column,
                  height,
                  top: head + 24,
                  bottom: key ? (sizes[key] ?? 130) + foot + 14 : Math.max(insets.bottom, 18) + 8,
                  beat: i === at ? beat : i === spot.was ? spot.wasBeat : i < at ? (p.beats?.length ?? 1) - 1 : 0,
                  active: i === at,
                };
                return (
                  <Slide
                    key={p.id}
                    index={i}
                    pos={pos}
                    room={room}
                    color={p.color}
                    timed={p.beats !== undefined}
                    onHold={setHeld}
                    onNext={() => tap(next)}
                    onBack={() => tap(back)}
                  >
                    {p.content}
                  </Slide>
                );
              })}
            </View>
          </GestureDetector>
        </GlassScene>
      </SpotContext>
    </View>
  );
}

/** Leitor de tela ligado. No navegador não dá para saber. */
function useReader(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (Platform.OS === "web") return;
    AccessibilityInfo.isScreenReaderEnabled().then(setOn, () => {});
    const sub = AccessibilityInfo.addEventListener("screenReaderChanged", setOn);
    return () => sub.remove();
  }, []);
  return on;
}

/** Fora do app: o tempo para. */
function useAway(): boolean {
  const [away, setAway] = useState(false);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => setAway(state !== "active"));
    return () => sub.remove();
  }, []);
  return away;
}

const styles = StyleSheet.create({
  stage: { flex: 1, backgroundColor: colors.bg },
  fill: { flex: 1, overflow: "hidden" },
});
