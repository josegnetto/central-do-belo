import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { colors } from "@/theme/colors";
import { Hairline } from "./Card";
import { Icon } from "./Icon";
import { Press } from "./Press";
import { Reveal } from "./Reveal";
import { T } from "./Text";

/** Perguntas que abrem e fecham. */
export function Accordion({ items }: { items: { question: string; answer: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <View>
      {items.map((item, i) => (
        <View key={item.question}>
          {i > 0 && <Hairline />}
          <Row item={item} open={open === i} onPress={() => setOpen(open === i ? null : i)} />
        </View>
      ))}
    </View>
  );
}

function Row({ item, open, onPress }: { item: { question: string; answer: string }; open: boolean; onPress: () => void }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withTiming(open ? 1 : 0, { duration: 220 }));
  }, [open, t]);
  const arrow = useAnimatedStyle(() => ({ transform: [{ rotate: `${t.get() * 180}deg` }] }));
  return (
    <View>
      <Press feel="tick" sink={0.99} onPress={onPress} accessibilityState={{ expanded: open }} accessibilityLabel={item.question} style={styles.row}>
        <T size={16} weight={600} style={styles.text}>
          {item.question}
        </T>
        <Animated.View style={arrow}>
          <Icon name="down" size={20} color={colors.text3} />
        </Animated.View>
      </Press>
      {open && (
        <Reveal y={-6} style={styles.answer}>
          <T size={15} color={colors.text2} leading={1.42}>
            {item.answer}
          </T>
        </Reveal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 58, paddingVertical: 8 },
  text: { flex: 1 },
  answer: { paddingBottom: 16, paddingRight: 24 },
});
