import { screen, waitFor } from "expo-router/testing-library";
import type { AppState } from "@/state/app";
import { guess, open } from "@/testing/open";

// O que tem que estar escrito em cada aba, para quem já joga e para quem acabou de chegar.
test.each<[string, Partial<AppState>, RegExp]>([
  ["/inicio", {}, /Dar palpite/],
  ["/inicio", { fan: "novo", lineup: null }, /Dar palpite/],
  ["/inicio", { moment: "semjogo", guess }, /Campinense/],
  ["/jogos", {}, /Palpitar, vale 26/],
  ["/jogos?aba=tabelas", {}, /E se hoje o Belo/],
  ["/jogos?aba=resultados", {}, /Campanha no Paraibano/],
  ["/mercado", {}, /Vale 5 pontos/],
  ["/mercado?aba=elenco", {}, /Leandro Viana/],
  ["/torcida", {}, /Quem está liderando/],
  ["/torcida", { fan: "novo", lineup: null }, /Quem está liderando/],
  ["/torcida?aba=rodada", {}, /Rodada/],
  ["/torcida?aba=amigos", {}, /Amigos/],
  ["/perfil", {}, /Conquistas/],
  ["/regras", {}, /Faça o teste/],
])("abre %s", async (url, state, text) => {
  await open(url, state);
  await waitFor(() => expect(screen.queryAllByText(text).length).toBeGreaterThan(0));
});

test("a simulação da tabela só existe no dia do jogo", async () => {
  await open("/jogos?aba=tabelas", { moment: "semjogo", guess });
  await waitFor(() => expect(screen.queryAllByText(/Os quatro primeiros/).length).toBeGreaterThan(0));
  expect(screen.queryByText(/E se hoje o Belo/)).toBeNull();
});
