import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { PlayerArt } from "@/components/brand/PlayerArt";
import { Star } from "@/components/brand/Star";
import { Button, RoundButton } from "@/components/ui/Button";
import { PushScreen, goBack } from "@/components/ui/Screen";
import { Sheet } from "@/components/ui/Sheet";
import { BEBAS, inter, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { showToast } from "@/state/toast";
import { colors } from "@/theme/colors";

const MAX_NAME = 12;
const CROWD_NUMBER = 12;
/** Só o que cabe nas costas de uma camisa. */
const cleanName = (text: string) =>
  text
    .replace(/[^\p{L}\p{N} .'-]/gu, "")
    .replace(/\s+/g, " ")
    .trimStart()
    .slice(0, MAX_NAME);
const cleanNumber = (text: string) => text.replace(/\D/g, "").slice(0, 2);

/** Nome e número que a torcida vai ver. Na primeira entrada, leva à conta. */
export default function ShirtScreen() {
  const { inner } = useColumn();
  const isNew = useStore(app, (s) => s.fan === "fora");
  const account = useStore(app, (s) => s.account);
  const [name, setName] = useState(account?.shirtName ?? "");
  const [digits, setDigits] = useState(String(account?.number ?? CROWD_NUMBER));
  const [focus, setFocus] = useState<"name" | "number" | null>(null);
  const [login, setLogin] = useState(false);
  const number = Math.max(1, Number(digits) || CROWD_NUMBER);
  const ready = name.trim().length >= 2;
  const step = (by: number) => setDigits(String(((number - 1 + by + 99) % 99) + 1));

  const save = () => {
    const shirtName = name.trim();
    app.set({ account: { name: isNew || !account ? shirtName : account.name, shirtName, number } });
  };
  const next = () => {
    save();
    if (isNew) return setLogin(true);
    showToast({ icon: "user", title: "Camisa nova!", text: "É assim que a torcida vê você agora." });
    goBack();
  };
  const signIn = () => {
    setLogin(false);
    router.push("/assinatura");
  };

  return (
    <>
      <PushScreen
        form
        title="Vista a camisa"
        subtitle="Como a torcida vai ver você"
        footer={<Button label={ready ? (isNew ? "Criar minha conta" : "Salvar") : "Escreva seu nome"} disabled={!ready} onPress={next} />}
      >
        <View style={styles.stage}>
          <View style={styles.star} pointerEvents="none">
            <Star size={380} tone="onRed" />
          </View>
          <View style={styles.art} accessible accessibilityLabel={`Camisa ${number}, ${name.trim() || "sem nome"}`}>
            <PlayerArt
              width={Math.min(300, inner * 0.78)}
              name={name.trim() || "Seu nome"}
              number={number}
              shirt={colors.ink}
              collar={colors.red}
              ink={ready ? "#ffffff" : "#8e8e95"}
              star
            />
          </View>
        </View>
        <View style={styles.form}>
          <View style={styles.field}>
            <View style={styles.label}>
              <T size={15} weight={600}>
                Nome na camisa
              </T>
              <T size={14} color={colors.text3}>
                {`${name.length} de ${MAX_NAME}`}
              </T>
            </View>
            <TextInput
              value={name}
              onChangeText={(text) => setName(cleanName(text))}
              onFocus={() => setFocus("name")}
              onBlur={() => setFocus(null)}
              placeholder="Seu apelido"
              placeholderTextColor={colors.text3}
              accessibilityLabel="Nome na camisa"
              autoCapitalize="words"
              autoCorrect={false}
              autoComplete="off"
              maxLength={MAX_NAME}
              returnKeyType="done"
              selectionColor={colors.hot}
              style={[styles.input, focus === "name" && styles.focused]}
            />
          </View>
          <View style={styles.numberRow}>
            <View style={styles.numberLabel}>
              <T size={15} weight={600}>
                Número
              </T>
              <T size={14} color={colors.text3}>
                {number === CROWD_NUMBER ? "A camisa da torcida" : "De 1 a 99"}
              </T>
            </View>
            <RoundButton icon="minus" label="Número anterior" onPress={() => step(-1)} />
            <TextInput
              value={digits}
              onChangeText={(text) => setDigits(cleanNumber(text))}
              onFocus={() => setFocus("number")}
              onBlur={() => {
                setFocus(null);
                setDigits(String(number));
              }}
              accessibilityLabel="Número da camisa"
              inputMode="numeric"
              maxLength={2}
              selectTextOnFocus
              returnKeyType="done"
              selectionColor={colors.hot}
              style={[styles.number, focus === "number" && styles.focused]}
            />
            <RoundButton icon="plus" label="Próximo número" onPress={() => step(1)} />
          </View>
        </View>
      </PushScreen>
      <Sheet open={login} onClose={() => setLogin(false)} title="Guarde seus pontos">
        <T size={16} color={colors.text2} leading={1.4}>
          Com uma conta, seus pontos e sua camisa continuam com você mesmo se trocar de celular.
        </T>
        <View style={styles.login}>
          <Button label="Continuar com a Apple" onPress={signIn} />
          <Button label="Continuar com o Google" tone="up" onPress={signIn} />
          <Button label="Usar meu e-mail" tone="up" onPress={signIn} />
        </View>
        <T size={14} color={colors.text3} align="center" leading={1.4}>
          Versão de teste: nada é enviado. Sua conta fica só neste aparelho.
        </T>
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  stage: { flexGrow: 1, minHeight: 150, maxHeight: 460, borderRadius: 36, backgroundColor: colors.red, overflow: "hidden", alignItems: "center" },
  // Preso no pé: quando o teclado abre, some a cabeça e ficam o nome e o número.
  art: { position: "absolute", bottom: -2 },
  star: { position: "absolute", top: "50%", marginTop: -200 },
  form: { backgroundColor: colors.card, borderRadius: 30, padding: 18, gap: 16 },
  field: { gap: 9 },
  label: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  input: {
    height: 54,
    borderRadius: 20,
    backgroundColor: colors.up,
    borderWidth: 2,
    borderColor: "transparent",
    paddingHorizontal: 16,
    color: colors.white,
    fontFamily: inter[600],
    fontSize: 18,
    outlineWidth: 0,
  },
  focused: { borderColor: colors.hot },
  numberRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  numberLabel: { flex: 1, gap: 1 },
  number: {
    width: 74,
    height: 54,
    borderRadius: 20,
    backgroundColor: colors.up,
    borderWidth: 2,
    borderColor: "transparent",
    padding: 0,
    color: colors.white,
    fontFamily: BEBAS,
    fontSize: 34,
    textAlign: "center",
    outlineWidth: 0,
  },
  login: { gap: 10 },
});
