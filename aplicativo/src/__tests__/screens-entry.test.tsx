import { fireEvent, screen, waitFor } from "expo-router/testing-library";
import { app, type AppState } from "@/state/app";
import { guess, open } from "@/testing/open";

const OUT: Partial<AppState> = { fan: "fora", account: null, lineup: null, warmupDone: false };

// O que tem que estar escrito em cada tela da entrada e do dia de jogo.
test.each<[string, Partial<AppState>, RegExp]>([
  ["/boas-vindas", OUT, /some pontos a cada jogo/],
  ["/aquecimento", OUT, /palpitar e a ganhar pontos/],
  ["/conta", OUT, /Crie sua conta/],
  ["/conta", {}, /Editar perfil/],
  ["/assinatura", OUT, /Começar grátis/],
  ["/palpite", {}, /Quanto vai ser/],
  ["/palpite", { guess }, /Próximo/],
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

const press = async (name: string) => fireEvent.press(await screen.findByText(name));
const tap = async (label: string) => fireEvent.press(await screen.findByLabelText(label));

test("da conta ao Início", async () => {
  await open("/conta", OUT);
  await fireEvent.changeText(await screen.findByLabelText("Nome"), "Ana Lu 10");
  // O nome de usuário acompanha o nome até a pessoa escrever o dela.
  expect(screen.getByLabelText("Nome de usuário").props.value).toBe("analu");
  await fireEvent.changeText(screen.getByLabelText("Nome de usuário"), "Renan");
  expect(await screen.findByText("Já tem dono")).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText("Nome de usuário"), "Ana.Lu");
  await press("Criar conta");
  await press("Continuar com a Apple");
  await press("Começar grátis");
  await waitFor(() => expect(screen).toHavePathname("/inicio"));
  expect(app.get()).toMatchObject({ fan: "novo", account: { name: "Ana Lu", username: "ana.lu" } });
});

test("quem edita o perfil volta com o nome novo", async () => {
  await open("/conta");
  await fireEvent.changeText(await screen.findByLabelText("Nome"), "João P.");
  await press("Salvar");
  await waitFor(() => expect(screen).toHavePathname("/inicio"));
  expect(app.get().account).toEqual({ name: "João P.", username: "joaopereira" });
});

/** As três perguntas do aquecimento, até a bola rolar. */
async function answerWarmup() {
  await open("/aquecimento", OUT);
  await tap("Passar");
  await tap("Pôr um gol para o Belo");
  await press("Próximo");
  await tap("Pedrinho");
  await tap("Pôr Felipe no time");
  await screen.findByText(/Saiu a escalação/, {}, { timeout: 5000 });
}

test("o aquecimento passa como stories, guarda o time e leva à conta", async () => {
  await answerWarmup();
  // Passar pula de lance em lance e depois de página em página.
  for (let i = 0; i < 24 && !screen.queryByText("Criar minha conta"); i++) {
    await tap("Passar");
    await waitFor(() => true);
  }
  await press("Criar minha conta");
  await waitFor(() => expect(screen).toHavePathname("/conta"));
  const { warmupDone, lineup } = app.get();
  expect(warmupDone).toBe(true);
  expect(lineup?.picks).not.toContain(null);
});

test("quem pula o aquecimento não ganha o selo nem leva o time", async () => {
  await answerWarmup();
  await tap("Pular o aquecimento");
  await waitFor(() => expect(screen).toHavePathname("/conta"));
  expect(app.get()).toMatchObject({ warmupDone: false, lineup: null });
});

test("o palpite só é lacrado na última pergunta", async () => {
  await open("/palpite");
  await tap("Pôr um gol para o Belo");
  await press("Próximo");
  expect(app.get().guess).toBeNull();
  await tap("Pedrinho");
  await press("Lacrar meu palpite");
  await screen.findByText("Lacrado", {}, { timeout: 5000 });
  expect(app.get().guess).toEqual({ belo: 1, rival: 0, first: 11 });
});

test("quem diz que o Belo não marca já respondeu quem abre o placar", async () => {
  await open("/palpite");
  await tap("Pôr um gol para o Treze");
  await press("Próximo");
  await press("Lacrar meu palpite");
  await waitFor(() => expect(app.get().guess).toEqual({ belo: 0, rival: 1, first: "ninguem" }));
});
