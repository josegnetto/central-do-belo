import { fireEvent, screen, waitFor } from "expo-router/testing-library";
import { app, type AppState } from "@/state/app";
import { guess, open } from "@/testing/open";

const OUT: Partial<AppState> = { fan: "fora", account: null, lineup: null, warmupDone: false };

// O que tem que estar escrito em cada tela da entrada e do dia de jogo.
test.each<[string, Partial<AppState>, RegExp]>([
  ["/boas-vindas", OUT, /some pontos a cada jogo/],
  ["/aquecimento", OUT, /partida de treino/],
  ["/camisa", OUT, /Nome na camisa/],
  ["/assinatura", OUT, /Começar grátis/],
  ["/palpite", {}, /Quanto vai ser/],
  ["/escalacao", {}, /Salvar meu time/],
  ["/escalacao", { lineup: null }, /Time da torcida/],
  ["/ao-vivo", { moment: "depois", guess }, /Fim de jogo/],
  ["/depois-do-jogo", { moment: "depois", guess }, /Placar exato/],
])("abre %s", async (url, state, text) => {
  await open(url, state);
  await waitFor(() => expect(screen.queryAllByText(text).length).toBeGreaterThan(0));
});

test("quem não entrou vai para as boas-vindas", async () => {
  await open("/inicio", OUT);
  await waitFor(() => expect(screen).toHavePathname("/boas-vindas"));
});

test("o jogo só abre depois que a bola rola, e o relógio anda", async () => {
  await open("/ao-vivo", { guess });
  await waitFor(() => expect(screen).toHavePathname("/inicio"));
  await fireEvent.press(await screen.findByText("Começar o jogo"));
  await waitFor(() => expect(screen).toHavePathname("/ao-vivo"));
  await waitFor(() => expect(screen.queryAllByText(/^[1-9]'$/).length).toBeGreaterThan(0), { timeout: 6000 });
});

test("da camisa à conta e ao Início", async () => {
  await open("/camisa", OUT);
  await fireEvent.changeText(await screen.findByLabelText("Nome na camisa"), "Ana @ Lu");
  await fireEvent.press(screen.getByText("Criar minha conta"));
  await fireEvent.press(await screen.findByText("Continuar com a Apple"));
  await fireEvent.press(await screen.findByText("Começar grátis"));
  await waitFor(() => expect(screen).toHavePathname("/inicio"));
  expect(app.get()).toMatchObject({ fan: "novo", account: { name: "Ana Lu", shirtName: "Ana Lu", number: 12 } });
});

test("o aquecimento guarda o time e leva à camisa", async () => {
  await open("/aquecimento", OUT);
  const press = async (name: string) => fireEvent.press(await screen.findByText(name));
  await press("Bora jogar");
  await fireEvent.press(await screen.findByLabelText("Pôr um gol para o Belo"));
  await press("Próximo");
  await fireEvent.press(await screen.findByLabelText("Pedrinho"));
  await press("Próximo");
  await fireEvent.press(await screen.findByLabelText("Pôr Felipe no time"));
  await press("Começar o jogo");
  await press("Pular para o fim");
  await press("Próximo");
  await press("Somar 26 pontos");
  await press("Próximo");
  await press("Pular");
  await waitFor(() => expect(screen).toHavePathname("/camisa"));
  // Quem pula não ganha o selo nem leva o time.
  expect(app.get()).toMatchObject({ warmupDone: false, lineup: null });
});
