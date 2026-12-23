import { Share, StyleSheet, View } from "react-native";
import { Star } from "@/components/brand/Star";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { T } from "@/components/ui/Text";
import { showToast } from "@/state/toast";
import { colors } from "@/theme/colors";

/** Mostra a mensagem antes de abrir o compartilhar do celular. */
export function ShareSheet({ open, onClose, title, message }: { open: boolean; onClose: () => void; title: string; message: string }) {
  const send = async () => {
    try {
      await Share.share({ message });
      onClose();
    } catch (error) {
      // Quem fechou a janela do celular só desistiu. O resto é navegador sem suporte.
      if ((error as Error).name === "AbortError") return;
      onClose();
      showToast({ icon: "share", title: "O envio abre no celular", text: "Aqui no navegador não dá. No app, a mensagem vai pelo WhatsApp ou por onde você escolher." });
    }
  };
  return (
    <Sheet open={open} onClose={onClose} title={title} footer={<Button label="Enviar" icon="share" onPress={send} />}>
      <T size={15} color={colors.text2} leading={1.4}>
        A mensagem vai assim:
      </T>
      <View style={styles.bubble}>
        <Star size={34} />
        <T size={16} weight={500} color={colors.ink} leading={1.4} style={styles.text}>
          {message}
        </T>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  bubble: { flexDirection: "row", gap: 12, backgroundColor: colors.light, borderRadius: 24, borderBottomRightRadius: 8, padding: 16 },
  text: { flex: 1 },
});
