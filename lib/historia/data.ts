/**
 * A história do Belo. Nada aqui é de memória: cada fato veio de uma fonte.
 *
 * Fontes: Jornal da Paraíba ("História do Botafogo-PB", "Botafogo-PB: títulos",
 * "Artilheiros do Paraibano", "Almeidão 50 anos", "10 anos de Warley na Paraíba",
 * "Dia do Goleiro"); as do jogo de 1980 e da final de 2013 estão em
 * lib/minigames/historicos.ts. Onde as fontes discordam, o texto diz ou evita o número:
 * - 2002: o clube conta o título; a federação dá a edição ao Atlético de Cajazeiras.
 * - Chico Matemático: 107 ou 117 gols. Fica "mais de cem".
 * - Copa Paraíba: as listas de anos não batem. Ficou de fora.
 */

export const FIRST_YEAR = 1931;
export const LAST_YEAR = 2026;

export type ShirtId = "1931" | "1937" | "1944" | "1950" | "1970";

export interface ShirtEra {
  id: ShirtId;
  label: string;
  title: string;
  text: string;
}

export const SHIRTS: ShirtEra[] = [
  { id: "1931", label: "1931", title: "Preta e branca", text: "A primeira foi comprada com as economias de Dona Sebastiana, mãe de Beraldo, o presidente de 18 anos." },
  { id: "1937", label: "1937", title: "O vermelho entra", text: "Antônio Tourinho torcia pelo Santa Cruz do Recife e quis o Belo com as três cores: preto, branco e vermelho." },
  { id: "1944", label: "1944", title: "A estrela aparece", text: "Depois de dois anos fora do estadual, o time voltou de branco, com uma estrela preta no peito." },
  { id: "1950", label: "Anos 50", title: "Igual à do Rio", text: "Américo Filho trouxe do Rio os uniformes do Botafogo de lá. Por mais de vinte anos, até o escudo foi o mesmo." },
  { id: "1970", label: "Anos 70", title: "A estrela vermelha", text: "Ivan Thomaz propôs pintar a estrela com o vermelho da bandeira da Paraíba. É a marca do clube até hoje." },
];

interface Side {
  name: string;
  short: string;
  crest?: string;
  goals: number;
}

export type MomentArt =
  | { kind: "shirt"; shirt: ShirtId }
  | { kind: "cup"; label: string; total: string }
  | { kind: "score"; games: { place: string; home: Side; away: Side }[] }
  | { kind: "crowd"; people: number }
  | { kind: "shout" }
  | { kind: "star" }
  | { kind: "stadium" };

export interface Moment {
  year: number;
  /** Quando a fonte só diz a década, o último número do ano vira estrela. */
  decade?: boolean;
  title: string;
  text: string;
  art: MomentArt;
  tone: "paper" | "red" | "black";
  link?: { href: string; label: string };
}

const BELO = { name: "Botafogo-PB", short: "BOT", crest: "/escudos/botafogo-pb.png" };

export const MOMENTS: Moment[] = [
  {
    year: 1931,
    title: "Tudo começou numa casa",
    text: "Em 28 de setembro, um grupo de estudantes se reuniu na casa de Beraldo de Oliveira, de 18 anos, em João Pessoa. Saiu de lá com um time e um presidente: ele mesmo. O primeiro jogo foi 1 a 0 no Triunpho.",
    art: { kind: "shirt", shirt: "1931" },
    tone: "red",
  },
  {
    year: 1932,
    title: "A primeira taça",
    text: "O time de amigos entrou na Liga Suburbana, com equipes de João Pessoa, Santa Rita e Barreiras, hoje Bayeux. Na primeira tentativa, foi campeão.",
    art: { kind: "cup", label: "Campeonato Suburbano", total: "1ª taça" },
    tone: "paper",
  },
  {
    year: 1936,
    title: "O dono da Paraíba",
    text: "O empresário Antônio Tourinho assumiu o futebol e montou o primeiro time campeão paraibano do clube. Vieram logo três seguidos: 1936, 1937 e 1938.",
    art: { kind: "cup", label: "Campeonato Paraibano", total: "1º título" },
    tone: "red",
  },
  {
    year: 1937,
    title: "O vermelho chega para ficar",
    text: "Tourinho queria o Belo parecido com o Santa Cruz do Recife. Beraldo, o fundador, era contra e já tinha deixado o clube. As três cores viraram oficiais.",
    art: { kind: "shirt", shirt: "1937" },
    tone: "paper",
  },
  {
    year: 1944,
    title: "A volta, de estrela no peito",
    text: "Brigado com a liga, o clube ficou fora dos estaduais de 1942 e 1943. Voltou de branco, com uma estrela preta. E voltou campeão.",
    art: { kind: "shirt", shirt: "1944" },
    tone: "red",
  },
  {
    year: 1951,
    title: "Um argentino em João Pessoa",
    text: "Em 13 de dezembro, o Vélez Sarsfield veio ao Estádio 1º de Maio para o primeiro jogo internacional do Belo. Perdeu-se por pouco, e a cidade viu futebol de fora.",
    art: {
      kind: "score",
      games: [{ place: "Estádio 1º de Maio, João Pessoa", home: { ...BELO, goals: 2 }, away: { name: "Vélez Sarsfield", short: "VEL", goals: 3 } }],
    },
    tone: "black",
  },
  {
    year: 1955,
    decade: true,
    title: "Por que “Belo”?",
    text: "Conta o clube que, nos anos 50, o ex-jogador e ex-presidente Tonico gritou tanto que um gol tinha sido lindo e belo que o estádio começou a repetir. O apelido nunca mais saiu.",
    art: { kind: "shout" },
    tone: "red",
  },
  {
    year: 1970,
    title: "Tricampeão e maior do estado",
    text: "Com o tri de 1968, 1969 e 1970, o Belo chegou a 15 estaduais e passou o Cabo Branco como maior campeão da Paraíba. É o time de Chico Matemático e do goleiro Fernando.",
    art: { kind: "cup", label: "Campeonato Paraibano", total: "15 títulos" },
    tone: "paper",
  },
  {
    year: 1973,
    decade: true,
    title: "Pinte a estrela",
    text: "O clube usava o mesmo escudo do Botafogo do Rio. Nos anos 70, Ivan Thomaz propôs uma mudança simples: pintar a estrela de vermelho, a cor da bandeira da Paraíba.",
    art: { kind: "star" },
    tone: "paper",
  },
  {
    year: 1975,
    title: "Nasce o Almeidão",
    text: "Abriu em 9 de março com outro nome, Satyrão, num jogo contra o Botafogo do Rio. Em junho, virou José Américo de Almeida Filho: o Américo Filho, campeão paraibano pelo Belo em 1938 e depois presidente.",
    art: { kind: "stadium" },
    tone: "black",
    link: { href: "/calendario", label: "Próximos jogos" },
  },
  {
    year: 1980,
    title: "O matador de tricampeões",
    text: "No mesmo Brasileirão, o Belo venceu o Flamengo de Zico no Maracanã e o Inter de Falcão no Almeidão. Os dois eram tricampeões do Brasil, e a revista Placar deu o apelido. Foi a melhor campanha do clube na elite: 20º entre 44.",
    art: {
      kind: "score",
      games: [
        { place: "Maracanã", home: { name: "Flamengo", short: "FLA", crest: "/escudos/flamengo.png", goals: 1 }, away: { ...BELO, goals: 2 } },
        { place: "Almeidão", home: { ...BELO, goals: 2 }, away: { name: "Internacional", short: "INT", crest: "/escudos/internacional.png", goals: 1 } },
      ],
    },
    tone: "red",
    link: { href: "/minigames/escalacao-historica", label: "Monte o time de 1980" },
  },
  {
    year: 1998,
    title: "O maior público da Paraíba",
    text: "Fazia dez anos que o Belo não era campeão. Contra o Campinense, 44.268 pessoas foram ao Almeidão. Ninguém no estado juntou tanta gente num estádio.",
    art: { kind: "crowd", people: 44268 },
    tone: "black",
  },
  {
    year: 2003,
    title: "Por um lugar",
    text: "Campeão paraibano, o Belo foi longe também na Série C: terminou em terceiro. Só dois subiam. Depois vieram as dívidas e, entre 2007 e 2012, nenhum campeonato nacional.",
    art: { kind: "cup", label: "Série C do Brasileiro", total: "3º lugar" },
    tone: "paper",
  },
  {
    year: 2013,
    title: "Campeão do Brasil",
    text: "Dez anos depois, tudo de uma vez: o estadual, com 3 a 1 no Treze na casa dele, e a Série D, com 2 a 0 no Juventude no Almeidão. É o primeiro título nacional de um clube da Paraíba.",
    art: {
      kind: "score",
      games: [{ place: "Almeidão, final da Série D", home: { ...BELO, goals: 2 }, away: { name: "Juventude", short: "JUV", crest: "/escudos/juventude.png", goals: 0 } }],
    },
    tone: "red",
    link: { href: "/minigames/escalacao-historica", label: "Monte o time de 2013" },
  },
  {
    year: 2019,
    title: "Tri de novo, e quase o Nordeste",
    text: "Campeão paraibano em 2017, 2018 e 2019, o Belo ainda chegou à final da Copa do Nordeste. Parou no Fortaleza, com o Almeidão cheio.",
    art: { kind: "cup", label: "Campeonato Paraibano", total: "Tricampeão" },
    tone: "paper",
  },
  {
    year: 2026,
    title: "O grito que faltava",
    text: "Foram sete anos de espera. Com Nenê em campo e Lisca no banco, o Belo fez 2 a 1 no Sousa fora, segurou o empate no Almeidão e levantou o 31º.",
    art: { kind: "cup", label: "Campeonato Paraibano", total: "31º título" },
    tone: "red",
    link: { href: "/estatisticas", label: "Os números desse time" },
  },
];

/** Os títulos paraibanos, pela conta da federação. */
export const STATE_TITLES = [
  1936, 1937, 1938, 1944, 1945, 1947, 1948, 1949, 1953, 1954, 1955, 1957, 1968, 1969, 1970, 1975, 1976, 1977, 1978, 1984, 1986, 1988,
  1998, 1999, 2003, 2013, 2014, 2017, 2018, 2019, 2026,
];

/** O que se sabe de cada título, além do ano. */
export const TITLE_NOTES: Record<number, string> = {
  1936: "O primeiro de todos, com o time montado por Antônio Tourinho.",
  1937: "Já com o vermelho na camisa. No mesmo ano veio também o Torneio Início.",
  1938: "Américo Filho estava no time. Hoje ele dá nome ao Almeidão.",
  1944: "Na volta ao campeonato, depois de dois anos fora.",
  1949: "Três seguidos: 1947, 1948 e 1949.",
  1970: "Fechou o tri. Dissor foi o artilheiro do campeonato, com 14 gols.",
  1975: "No ano em que o Almeidão abriu as portas.",
  1977: "Jorge Demolidor foi o artilheiro do campeonato, com 15 gols.",
  1978: "O quarto seguido. Magno foi o artilheiro, com 19 gols.",
  1984: "Carlinhos Mocotó foi o artilheiro do campeonato, com 19 gols.",
  1988: "Ney foi o artilheiro do campeonato, com 14 gols.",
  1998: "Com o maior público da história da Paraíba: 44.268 pessoas. Marcelo Santos fez 24 gols.",
  2003: "No ano em que o time quase subiu para a Série B.",
  2013: "Final na casa do Treze: 3 a 1. Warley foi o artilheiro, com 14 gols.",
  2014: "O bi, com Warley no ataque e Genivaldo no gol.",
  2017: "Em cima do Treze. Rafael Oliveira fez 17 gols e foi o craque do campeonato.",
  2018: "Em cima do Campinense. Nando foi o artilheiro, com dez gols.",
  2019: "O tri, outra vez em cima do Campinense. Clayton foi o artilheiro, com sete gols.",
  2026: "Em cima do Sousa: 2 a 1 fora e 0 a 0 no Almeidão.",
};

export const DISPUTED_TITLE = {
  year: 2002,
  note: "O clube conta este título. A federação dá a edição ao Atlético de Cajazeiras, que usou um jogador irregular. A Justiça mandou repetir jogos, e eles nunca aconteceram.",
};

export interface Idol {
  id: string;
  name: string;
  role: string;
  /** O número ou a palavra que resume a pessoa. */
  big: string;
  bigLabel: string;
  story: string;
  tone: "paper" | "red" | "black";
  shirt: ShirtId;
}

export const IDOLS: Idol[] = [
  { id: "beraldo", name: "Beraldo de Oliveira", role: "Fundador", big: "18", bigLabel: "anos de idade", story: "Fundou o clube em casa e foi o primeiro presidente, ainda adolescente.", tone: "red", shirt: "1931" },
  { id: "americo", name: "Américo Filho", role: "Jogador e presidente", big: "1938", bigLabel: "campeão em campo", story: "Ganhou o estadual jogando, virou presidente e hoje é o nome do Almeidão.", tone: "paper", shirt: "1937" },
  { id: "tonico", name: "Tonico", role: "Jogador e presidente", big: "Belo", bigLabel: "o grito que pegou", story: "Antônio de Abreu e Lima gritou que o gol foi belo. O clube ganhou um apelido.", tone: "black", shirt: "1950" },
  { id: "fernando", name: "Fernando", role: "Goleiro", big: "Tri", bigLabel: "1968, 1969 e 1970", story: "Nascido em João Pessoa, foi o titular do gol por mais de dez anos.", tone: "paper", shirt: "1950" },
  { id: "chico", name: "Chico Matemático", role: "Maior artilheiro", big: "100+", bigLabel: "gols pelo Belo", story: "Ninguém fez mais gols pelo clube. O apelido veio do curso de engenharia.", tone: "red", shirt: "1950" },
  { id: "demolidor", name: "Jorge Demolidor", role: "Atacante", big: "15", bigLabel: "gols em 1977", story: "Artilheiro do Paraibano no ano do tri. O apelido já explica o resto.", tone: "black", shirt: "1970" },
  { id: "helio", name: "Hélio Show", role: "Goleiro", big: "2×1", bigLabel: "no Maracanã", story: "Fechou o gol no dia em que o Belo venceu o Flamengo de Zico, em 1980.", tone: "red", shirt: "1970" },
  { id: "ramiro", name: "Ramiro Sousa", role: "Lateral e volante", big: "4", bigLabel: "estaduais", story: "Estreou em 1985 e foi campeão em 1986, 1988, 1998 e 1999.", tone: "paper", shirt: "1970" },
  { id: "genivaldo", name: "Genivaldo", role: "Goleiro", big: "208", bigLabel: "jogos pelo Belo", story: "O Paredão. De 2010 a 2015, segurou a fase ruim e estava no título da Série D.", tone: "black", shirt: "1970" },
  { id: "warley", name: "Warley", role: "Atacante e capitão", big: "W9", bigLabel: "capitão de 2013", story: "Saiu do banco e fez os dois gols da virada no jogo de ida que abriu caminho para a Série C.", tone: "red", shirt: "1970" },
  { id: "rafael", name: "Rafael Oliveira", role: "Atacante", big: "17", bigLabel: "gols no Paraibano 2017", story: "Campeão, artilheiro e craque do campeonato, tudo no mesmo ano.", tone: "paper", shirt: "1970" },
  { id: "nene", name: "Nenê", role: "Meia, camisa 10", big: "44", bigLabel: "anos e campeão", story: "Chegou em 2026, comandou o meio e ajudou a acabar com sete anos de espera.", tone: "black", shirt: "1970" },
];

export interface QuizQuestion {
  ask: string;
  /** A primeira é a certa; a ordem é sorteada na tela. */
  options: [string, string, string, string];
  why: string;
}

export const QUIZ: QuizQuestion[] = [
  { ask: "Onde o Belo foi fundado?", options: ["Na casa de um estudante", "Num quartel", "Numa igreja", "No Almeidão"], why: "Foi na casa de Beraldo de Oliveira, de 18 anos." },
  { ask: "De onde vem o apelido “Belo”?", options: ["De um grito depois de um gol", "Do nome do fundador", "De uma música", "Do nome do bairro"], why: "Tonico gritou que o gol tinha sido lindo e belo." },
  { ask: "Por que a estrela é vermelha?", options: ["Por causa da bandeira da Paraíba", "Por causa do Flamengo", "Por um erro na gráfica", "Por um patrocínio"], why: "É o vermelho da bandeira do estado." },
  { ask: "Quem o Belo venceu no Maracanã em 1980?", options: ["Flamengo", "Vasco", "Fluminense", "Santos"], why: "2 a 1 no Flamengo de Zico." },
  { ask: "Qual foi o maior público da Paraíba?", options: ["44.268 pessoas", "19.619 pessoas", "31.000 pessoas", "60.500 pessoas"], why: "Belo contra o Campinense, em 1998." },
  { ask: "O que o Belo ganhou em 2013 que nenhum clube da Paraíba tinha?", options: ["Um título nacional", "Uma Copa do Nordeste", "Um jogo no Maracanã", "Uma vaga na Série A"], why: "A Série D do Campeonato Brasileiro." },
  { ask: "Como o Almeidão se chamava quando abriu?", options: ["Satyrão", "Amigão", "Belão", "Estádio da Graça"], why: "Abriu como Satyrão e mudou de nome três meses depois." },
  { ask: "Quantos Paraibanos o Belo tem, pela conta da federação?", options: ["31", "15", "22", "40"], why: "São 31, com o de 2026. É o maior campeão do estado." },
  { ask: "Quem veio a João Pessoa em 1951 enfrentar o Belo?", options: ["Vélez Sarsfield", "Boca Juniors", "Peñarol", "River Plate"], why: "Foi o primeiro jogo internacional do clube." },
  { ask: "Quem é o maior artilheiro da história do Belo?", options: ["Chico Matemático", "Warley", "Nando", "Rafael Oliveira"], why: "Foram mais de cem gols." },
];

/** De onde veio o que está na página. */
export const SOURCES = [
  { label: "História do Botafogo-PB", href: "https://jornaldaparaiba.com.br/esportes/historia-do-botafogo-pb/" },
  { label: "Lista de títulos", href: "https://jornaldaparaiba.com.br/esportes/botafogo-pb-titulos/" },
  { label: "Artilheiros do Paraibano", href: "https://jornaldaparaiba.com.br/esportes/artilheiros-do-paraibano-lista" },
  { label: "50 anos do Almeidão", href: "https://jornaldaparaiba.com.br/esportes/almeidao-50-anos-inaugurado-como-satirao-estadio-muda-nome-para-jose-americo-de-almeida-filho" },
  { label: "10 anos de Warley na Paraíba", href: "https://jornaldaparaiba.com.br/esportes/10-anos-de-warley-na-paraiba-redencao-no-botafogo-pb-chuteiras-penduradas-e-novos-projetos-para-a-carreira" },
];
