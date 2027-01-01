import { fireEvent, screen, waitFor, within } from "expo-router/testing-library";
import { app, type AppState } from "@/state/app";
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

test("cada negociação do Mercado se responde e passa para a próxima", async () => {
  await open("/mercado");
  await fireEvent.press((await screen.findAllByText("Vem"))[0]);
  expect(app.get().votes).toEqual({ leal: true });
  await screen.findByLabelText("Rodrigo Leal, já respondido");
  await fireEvent.press(await screen.findByText("Próximo"));
  await waitFor(() => expect(screen.getByLabelText("Ítalo Dias")).toBeSelected());
  // As que estão fora da vista não aparecem para o leitor de tela.
  expect(screen.queryByText("Próximo")).toBeNull();
});

test("a contagem dos pontos passa como stories e termina no resultado", async () => {
  await open("/depois-do-jogo", { moment: "depois", guess });
  const { getByLabelText } = within(screen.root!);
  for (let i = 0; i < 12 && !screen.queryByText("Ver onde eu fiquei"); i++) {
    await fireEvent.press(getByLabelText("Passar"));
    await screen.findAllByLabelText(/^Página \d+ de \d+$/);
    // A página nova só vale depois que a anterior termina de sair.
    await waitFor(() => expect(screen.queryByLabelText("Passar") ?? screen.queryByText("Ver onde eu fiquei")).toBeTruthy());
  }
  await fireEvent.press(await screen.findByText("Ver onde eu fiquei"));
  await waitFor(() => expect(app.get().resultSeen).toBe(true));
  expect(screen.queryAllByText(/Mostrar para Renan/).length).toBeGreaterThan(0);
});
