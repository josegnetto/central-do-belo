import { router } from "expo-router";
import { useRef, useState } from "react";
import { Platform, StyleSheet, TextInput, View, type TextInputInstance } from "react-native";
import { Avatar } from "@/components/ui/Avatar";
import { Button, Chip } from "@/components/ui/Button";
import { Headline } from "@/components/ui/Headline";
import { Icon } from "@/components/ui/Icon";
import { goBack, PushScreen } from "@/components/ui/Screen";
import { Sheet } from "@/components/ui/Sheet";
import { inter, T } from "@/components/ui/Text";
import { useColumn } from "@/hooks/useColumn";
import { useRoom } from "@/hooks/useRoom";
import { checkUsername, cleanName, cleanUsername, NAME_MAX, suggestUsernames, USERNAME_MAX, USERNAME_MIN, type UsernameState } from "@/lib/username";
import { app } from "@/state/app";
import { useStore } from "@/state/createStore";
import { showToast } from "@/state/toast";
import { colors } from "@/theme/colors";

/** Nome e nome de usuário. Na primeira entrada cria a conta. Depois, edita. */
export default function AccountScreen() {
  const { free } = useRoom();
  const isNew = useStore(app, (s) => s.fan === "fora");
  const account = useStore(app, (s) => s.account);
  const mine = account?.username;
  const [name, setName] = useState(account?.name ?? "");
  const [username, setUsername] = useState(mine ?? "");
  /** Enquanto a pessoa não mexe no nome de usuário, ele acompanha o nome. */
  const [own, setOwn] = useState(!!mine);
  const [login, setLogin] = useState(false);
  const second = useRef<TextInputInstance>(null);

  const state = checkUsername(username, mine);
  const named = name.trim().length >= 2;
  const ok = state === "livre" || state === "seu";
  const ready = named && ok;
  const ideas = suggestUsernames(name, mine).filter((idea) => idea !== username);

  const rename = (text: string) => {
    const next = cleanName(text);
    setName(next);
    if (!own) setUsername(next.trim().length >= 2 ? (suggestUsernames(next)[0] ?? "") : "");
  };
  const choose = (text: string) => {
    setUsername(cleanUsername(text));
    setOwn(true);
  };
  const next = () => {
    app.set({ account: { name: name.trim(), username } });
    if (isNew) return setLogin(true);
    showToast({ icon: "check", title: "Perfil salvo", text: "É assim que a torcida vê você agora." });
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
        title={isNew ? "Crie sua conta" : "Editar perfil"}
        footer={<Button label={!named ? "Escreva seu nome" : !ok ? "Escolha um nome de usuário" : isNew ? "Criar conta" : "Salvar"} disabled={!ready} onPress={next} />}
      >
        <FanPass name={name.trim()} username={username} min={free < 700 ? 150 : 230} />
        <View style={styles.form}>
          <Field
            label="Nome"
            aside="Como a torcida te vê"
            value={name}
            onChange={rename}
            placeholder="Seu nome"
            maxLength={NAME_MAX}
            capitalize="words"
            onSubmit={() => second.current?.focus()}
          />
          <View style={styles.block}>
            <Field
              inputRef={second}
              label="Nome de usuário"
              aside={<Status state={state} />}
              value={username}
              onChange={choose}
              placeholder="seunome"
              prefix="@"
              maxLength={USERNAME_MAX}
              capitalize="none"
              bad={state === "ocupado"}
            />
            <View style={styles.ideas}>
              {ideas.slice(0, 2).map((idea) => (
                <Chip key={idea} label={`@${idea}`} idle={colors.up} onPress={() => choose(idea)} />
              ))}
            </View>
          </View>
        </View>
      </PushScreen>
      <Sheet open={login} onClose={() => setLogin(false)} title="Guarde seus pontos">
        <T size={16} color={colors.text2} leading={1.4}>
          Com uma conta, seus pontos e seu nome de usuário continuam com você mesmo se trocar de celular.
        </T>
        <View style={styles.login}>
          <Button label="Continuar com a Apple" onPress={signIn} />
          <Button label="Continuar com o Google" tone="glass" onPress={signIn} />
          <Button label="Usar meu e-mail" tone="glass" onPress={signIn} />
        </View>
        <T size={14} color={colors.text3} align="center" leading={1.4}>
          Versão de teste: nada é enviado. Sua conta fica só neste aparelho.
        </T>
      </Sheet>
    </>
  );
}

/** A carteirinha da torcida: o nome cresce em letra de placar enquanto a pessoa escreve. */
function FanPass({ name, username, min }: { name: string; username: string; min: number }) {
  const { inner } = useColumn();
  const { free } = useRoom();
  const words = (name || "Seu nome").split(/\s+/);
  const lines = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  // Em celular alto o nome cresce até encher o cartão.
  const max = Math.max(50, Math.min(126, (free - 570) * 0.45));
  return (
    <View style={[styles.pass, { minHeight: min }]} accessible accessibilityLabel={`Sua carteirinha: ${name || "sem nome"}, ${username || "sem nome de usuário"}`}>
      <View style={styles.passTop}>
        <Avatar name={name || "?"} size={60} tone="white">
          {!name && <Icon name="user" size={28} color={colors.ink} filled />}
        </Avatar>
        <View style={styles.passTag}>
          <T size={14} weight={600} maxFontSizeMultiplier={1.1}>
            Torcida do Belo
          </T>
        </View>
      </View>
      <View style={{ gap: 14 }}>
        <Headline lines={lines} width={inner - 44} max={max} color={name ? colors.white : "rgba(255,255,255,0.72)"} />
        <T size={18} weight={600} numberOfLines={1} maxFontSizeMultiplier={1.1}>
          {`@${username || "seunome"}`}
        </T>
      </View>
    </View>
  );
}

function Status({ state }: { state: UsernameState }) {
  if (state === "vazio") return <Note>De 3 a 15 letras</Note>;
  if (state === "curto") return <Note>{`Pelo menos ${USERNAME_MIN} letras`}</Note>;
  if (state === "seu") return <Note>É o que você usa</Note>;
  const free = state === "livre";
  return (
    <View style={styles.status} accessibilityLiveRegion="polite">
      <Icon name={free ? "check" : "close"} size={16} stroke={2.8} color={free ? colors.white : colors.hot} />
      <T size={14} weight={600} color={free ? colors.white : colors.hot} maxFontSizeMultiplier={1.15}>
        {free ? "Livre" : "Já tem dono"}
      </T>
    </View>
  );
}

const Note = ({ children }: { children: string }) => (
  <T size={14} color={colors.text3} numberOfLines={1} maxFontSizeMultiplier={1.1} style={styles.note}>
    {children}
  </T>
);

interface FieldProps {
  label: string;
  aside: React.ReactNode;
  value: string;
  onChange: (text: string) => void;
  placeholder: string;
  prefix?: string;
  maxLength: number;
  capitalize: "words" | "none";
  bad?: boolean;
  onSubmit?: () => void;
  inputRef?: React.Ref<TextInputInstance>;
}

function Field({ label, aside, value, onChange, placeholder, prefix, maxLength, capitalize, bad, onSubmit, inputRef }: FieldProps) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={styles.field}>
      <View style={styles.label}>
        <T size={15} weight={600}>
          {label}
        </T>
        {typeof aside === "string" ? <Note>{aside}</Note> : aside}
      </View>
      <View style={[styles.box, focus && styles.boxFocus, bad && styles.boxBad]}>
        {prefix && (
          <T size={18} weight={600} color={colors.text3} style={styles.prefix}>
            {prefix}
          </T>
        )}
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChange}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          onSubmitEditing={onSubmit}
          placeholder={placeholder}
          placeholderTextColor={colors.text3}
          accessibilityLabel={label}
          autoCapitalize={capitalize}
          autoCorrect={false}
          spellCheck={false}
          autoComplete="off"
          maxLength={maxLength}
          returnKeyType={onSubmit ? "next" : "done"}
          submitBehavior={onSubmit ? "submit" : "blurAndSubmit"}
          selectionColor={colors.hot}
          style={styles.input}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pass: { flexGrow: 1, maxHeight: 420, borderRadius: 36, backgroundColor: colors.red, padding: 22, justifyContent: "space-between", gap: 22 },
  passTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  passTag: { backgroundColor: colors.redDeep, height: 36, borderRadius: 18, paddingHorizontal: 15, justifyContent: "center" },
  form: { backgroundColor: colors.card, borderRadius: 32, padding: 18, gap: 18 },
  block: { gap: 11 },
  ideas: { flexDirection: "row", flexWrap: "wrap", gap: 8, minHeight: 44 },
  field: { gap: 9 },
  label: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12, minHeight: 20 },
  note: { flexShrink: 1 },
  status: { flexDirection: "row", alignItems: "center", gap: 5 },
  box: { height: 56, borderRadius: 22, backgroundColor: colors.up, borderWidth: 2, borderColor: "transparent", flexDirection: "row", alignItems: "center", paddingHorizontal: 16 },
  boxFocus: { borderColor: colors.white },
  boxBad: { borderColor: colors.hot },
  prefix: { paddingRight: 2 },
  input: { flex: 1, height: "100%", color: colors.white, fontFamily: inter[600], fontSize: 18, padding: 0, ...Platform.select({ web: { outlineStyle: "none" } as object }) },
  login: { gap: 10 },
});
