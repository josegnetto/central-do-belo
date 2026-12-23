import AsyncStorage from "@react-native-async-storage/async-storage";
import { checkUsername, cleanName, cleanUsername, suggestUsernames, USERNAME_MAX } from "@/lib/username";
import { app, hydrate, INITIAL } from "@/state/app";

test("o nome de usuário fica só com letras sem acento, números, ponto e sublinhado", () => {
  expect(cleanUsername("João Pereira!")).toBe("joaopereira");
  expect(cleanUsername("_.Zé_do.Belo")).toBe("ze_do.belo");
  expect(cleanUsername("⚽️🔥")).toBe("");
  expect(cleanUsername("a".repeat(40))).toHaveLength(USERNAME_MAX);
});

test("o nome aceita acento e hífen, e tira número e símbolo", () => {
  expect(cleanName("  Ana-Lúcia  D'Ávila 10 @")).toBe("Ana-Lúcia D'Ávila ");
});

test("diz se o nome está livre, curto ou já tem dono", () => {
  expect([checkUsername(""), checkUsername("an"), checkUsername("renan"), checkUsername("analima")]).toEqual(["vazio", "curto", "ocupado", "livre"]);
  // Quem edita o perfil pode continuar com o que já usa.
  expect([checkUsername("renan", "renan"), checkUsername("tainá", "renan")]).toEqual(["seu", "livre"]);
});

test("as ideias saem do nome e estão sempre livres", () => {
  expect(suggestUsernames("Ana Lima")).toEqual(["analima", "ana.lima", "ana"]);
  // Renan e João Pereira já são da torcida de exemplo.
  expect(suggestUsernames("Renan")).toEqual(["renan.belo", "renan1931", "renan_bfc"]);
  expect(suggestUsernames("João Pereira")).not.toContain("joaopereira");
  for (const name of ["", "Zé", "李小龙", "Maria Aparecida dos Santos Albuquerque"]) {
    const ideas = suggestUsernames(name);
    expect(ideas.length).toBeGreaterThan(0);
    for (const idea of ideas) expect(checkUsername(idea)).toBe("livre");
  }
});

test("conta guardada antes de existir nome de usuário ganha um", async () => {
  const old = { ...INITIAL, fan: "novo", account: { name: "Ana Lima", shirtName: "Ana", number: 12 }, moment: "aovivo" };
  await AsyncStorage.setItem("cdb:v1", JSON.stringify(old));
  await hydrate();
  expect(app.get()).toMatchObject({ fan: "novo", account: { name: "Ana Lima", username: "analima" }, moment: "antes" });
});
