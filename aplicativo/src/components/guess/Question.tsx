import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Icon } from "@/components/ui/Icon";
import { Press } from "@/components/ui/Press";
import { Pop } from "@/components/ui/Reveal";
import { T } from "@/components/ui/Text";
import type { Topic } from "@/state/info";
import { explain } from "@/state/info";
import { colors } from "@/theme/colors";

interface Props {
  number: number;
  title: string;
  /** Quanto vale, por exemplo "até 10 pontos". */
  worth: string;
  done: boolean;
  topic?: Topic;
  children: ReactNode;
}

/** Uma pergunta do palpite: número, o que responder e quanto vale. */
export function Question({ number, title, worth, done, topic, children }: Props) {
  return (
    <View style={styles.box}>
      <View style={styles.head}>
        <View style={[styles.badge, done && styles.badgeOn]}>
          {done ? (
            <Pop>
              <Icon name="check" size={17} stroke={2.8} />
            </Pop>
          ) : (
            <T size={14} weight={700} maxFontSizeMultiplier={1}>
              {number}
            </T>
          )}
        </View>
        <View style={styles.text}>
          <T size={18} weight={700} accessibilityRole="header">
            {title}
          </T>
          <T size={14} weight={500} color={colors.pink}>
            {worth}
          </T>
        </View>
        {topic && (
          <Press onPress={() => explain(topic)} accessibilityLabel={`Entender: ${title}`} hitSlop={6} style={styles.info}>
            <Icon name="question" size={18} color={colors.text2} />
          </Press>
        )}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 12, paddingTop: 6 },
  head: { flexDirection: "row", alignItems: "center", gap: 12 },
  badge: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.up, alignItems: "center", justifyContent: "center" },
  badgeOn: { backgroundColor: colors.red },
  text: { flex: 1, gap: 1 },
  info: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.card, alignItems: "center", justifyContent: "center" },
});
