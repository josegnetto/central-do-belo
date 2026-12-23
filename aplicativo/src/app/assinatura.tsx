import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Star } from "@/components/brand/Star";
import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Press } from "@/components/ui/Press";
import { goBack, PushScreen } from "@/components/ui/Screen";
import { Sheet } from "@/components/ui/Sheet";
import { Big, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { useRoom } from "@/hooks/useRoom";
import { actions, app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { useFan } from "@/state/fan";
import { showToast } from "@/state/toast";
import { fitSize } from "@/theme/bebas";
import { colors } from "@/theme/colors";

const PERKS: { icon: IconName; label: string }[] = [
  { icon: "play", label: "Jogos ao vivo" },
  { icon: "bell", label: "Aviso de gol" },
  { icon: "cup", label: "Palpites e ranking" },
  { icon: "swap", label: "Mercado do Belo" },
];

const TIMELINE: { icon: IconName; day: string; text: string; free: boolean }[] = [
  { icon: "lock", day: "Hoje", text: "Tudo liberado, sem pagar nada", free: true },
  { icon: "bell", day: "Dia 5", text: "Avisamos que o teste está acabando", free: true },
  { icon: "card", day: "Dia 8", text: "Primeira cobrança, R$ 4,90", free: false },
];

const TEXTS = {
  termos: { title: "Termos de uso", text: "Este texto ainda está sendo escrito. Ele entra aqui antes de o app ir para as lojas." },
  privacidade: { title: "Privacidade", text: "Este texto ainda está sendo escrito. Ele entra aqui antes de o app ir para as lojas." },
  cancelar: {
    title: "Como cancelar",
    text: "Abra as assinaturas na App Store ou no Google Play, toque em Central do Belo e em cancelar. Quem cancela durante o teste não paga nada.",
  },
};
type TextId = keyof typeof TEXTS;

/** O teste grátis: o que vem junto, quando avisa e quando cobra. */
export default function PlanScreen() {
  const { inner } = useColumn();
  const { free } = useRoom();
  const entering = useStore(app, (s) => s.fan === "fora");
  const { isNew } = useFan();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState<TextId>("termos");
  const title = entering ? "7 dias grátis" : `Faltam ${isNew ? 7 : 5} dias grátis`;
  const show = (id: TextId) => {
    setText(id);
    setOpen(true);
  };
  const start = () => {
    const account = app.get().account ?? { name: "Torcida", shirtName: "Torcida", number: 12 };
    actions.enterAsNew(account);
    if (router.canDismiss()) router.dismissAll();
    router.replace("/inicio");
  };

  return (
    <>
      <PushScreen
        form
        title=""
        right={
          <Press
            onPress={() => showToast({ icon: "replay", title: "Versão de teste", text: "Restaurar compra passa a funcionar quando o app estiver na loja." })}
            accessibilityLabel="Restaurar compra"
            style={styles.restore}
          >
            <T size={15} weight={500} color={colors.text2}>
              Restaurar compra
            </T>
          </Press>
        }
        footer={
          <View style={styles.footer}>
            {entering ? <Button label="Começar grátis" tone="red" onPress={start} /> : <Button label="Entendi" onPress={goBack} />}
            <T size={13} color={colors.text3} align="center" leading={1.35}>
              Renova todo mês até você cancelar.{"\n"}Nesta versão de teste, nada é cobrado.
            </T>
            <View style={styles.links}>
              {!entering && <Link label="Como cancelar" onPress={() => show("cancelar")} />}
              <Link label="Termos de uso" onPress={() => show("termos")} />
              <Link label="Privacidade" onPress={() => show("privacidade")} />
            </View>
          </View>
        }
      >
        <View style={styles.page}>
          <View style={styles.head}>
            {free >= 800 && (
              <View style={styles.tile}>
                <Star size={48} />
              </View>
            )}
            <Big size={fitSize(title, inner - 30, 74)} align="center" accessibilityRole="header">
              {title}
            </Big>
            <T size={17} color={colors.text2} align="center" leading={1.35}>
              Depois, R$ 4,90 por mês.{"\n"}Cancele quando quiser.
            </T>
          </View>
          <View style={styles.perks}>
            {PERKS.map((perk) => (
              <View key={perk.label} style={[styles.perk, free < 740 && styles.perkLow]}>
                <Icon name={perk.icon} size={22} color={colors.hot} />
                <T size={15} weight={600} style={styles.shrink}>
                  {perk.label}
                </T>
              </View>
            ))}
          </View>
          <View style={styles.timeline}>
            {TIMELINE.map((item, i) => (
              <View key={item.day} style={styles.moment}>
                {i > 0 && <View style={styles.link} />}
                <View style={[styles.dot, { backgroundColor: item.free ? colors.red : colors.selected }]}>
                  <Icon name={item.icon} size={20} />
                </View>
                <View style={styles.shrink}>
                  <T size={16} weight={600}>
                    {i === 0 && !entering ? "Dia 1" : item.day}
                  </T>
                  <T size={14} color={colors.text3} leading={1.3}>
                    {item.text}
                  </T>
                </View>
              </View>
            ))}
          </View>
        </View>
      </PushScreen>
      <Sheet open={open} onClose={() => setOpen(false)} title={TEXTS[text].title} footer={<Button label="Entendi" onPress={() => setOpen(false)} />}>
        <T size={16} color={colors.text2} leading={1.45}>
          {TEXTS[text].text}
        </T>
      </Sheet>
    </>
  );
}

const Link = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Press onPress={onPress} accessibilityLabel={label} hitSlop={6} style={styles.linkText}>
    <T size={14} weight={500} color={colors.text2}>
      {label}
    </T>
  </Press>
);

const styles = StyleSheet.create({
  shrink: { flexShrink: 1 },
  restore: { minHeight: 44, justifyContent: "center" },
  page: { flexGrow: 1, justifyContent: "space-evenly", gap: 18 },
  head: { alignItems: "center", gap: 20 },
  tile: {
    width: 76,
    height: 76,
    borderRadius: 21,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  perks: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  perk: {
    flexBasis: "46%",
    flexGrow: 1,
    minHeight: 76,
    borderRadius: 24,
    backgroundColor: colors.card,
    justifyContent: "center",
    gap: 9,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  perkLow: { minHeight: 62, gap: 6, paddingVertical: 9 },
  timeline: { backgroundColor: colors.card, borderRadius: 30, padding: 18, gap: 16 },
  moment: { flexDirection: "row", alignItems: "center", gap: 14 },
  dot: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  link: { position: "absolute", left: 19, top: -20, width: 4, height: 24, backgroundColor: colors.red },
  footer: { gap: 10 },
  links: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", columnGap: 22 },
  linkText: { minHeight: 32, justifyContent: "center" },
});
