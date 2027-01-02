/**
 * Por onde anda quem já jogou no Belo. Tudo saiu do Jornal da Paraíba, e cada
 * cartão mostra a data da notícia: jogador muda de clube, e a data diz até quando vale.
 * Para atualizar alguém, mude o destino, a data e a fonte aqui.
 */

export type Whereabouts = "joga" | "parou";

export interface FormerPlayer {
  name: string;
  role: string;
  /** O que aparece no painel: até 16 letras. */
  place: string;
  status: Whereabouts;
  /** Nome do clube no cadastro do site, para o escudo. */
  club?: string;
  /** Quando esteve no Belo ou por que é lembrado. */
  belo: string;
  story: string;
  /** Mês da notícia. */
  when: string;
  source: string;
}

const JP = "https://jornaldaparaiba.com.br/esportes/";
const CHAMPIONS = `${JP}confira-onde-estao-ultimos-campeoes-paraibanos-botafogo-pb-sousa-2019-2025`;
const SCORERS = `${JP}campeonato-paraibano-2027-relembre-os-artilheiros-das-ultimas-dez-edicoes`;
const CAPIVARIANO = `${JP}filial-do-botafogo-pb-capivariano-reune-cinco-jogadores-que-defenderam-o-clube-em-2026`;

/** Largura do painel, em letras. */
export const BOARD = 16;

export const FORMER_PLAYERS: FormerPlayer[] = [
  { name: "Warley", role: "Atacante", place: "Prefeitura de JP", status: "parou", belo: "Capitão de 2013", story: "O W9 é diretor de Esportes de Rendimento da Prefeitura de João Pessoa.", when: "abril de 2025", source: `${JP}warley-assume-diretoria-esportes-rendimento-prefeitura-joao-pessoa` },
  { name: "Octávio", role: "Zagueiro", place: "Capivariano", status: "joga", club: "Capivariano", belo: "Elenco de 2026", story: "Ficou no Belo até o fim do quadrangular da Série C. Vai jogar a elite do Paulistão de 2027.", when: "dezembro de 2026", source: CAPIVARIANO },
  { name: "Saulo", role: "Goleiro", place: "Inter de Limeira", status: "joga", club: "Inter de Limeira", belo: "Campeão em 2019", story: "Voltou ao Belo em 2025 e, aos 40 anos, seguia debaixo das traves no interior paulista.", when: "março de 2026", source: CHAMPIONS },
  { name: "Clayton", role: "Meia", place: "Passo Fundo", status: "joga", belo: "Artilheiro do Paraibano de 2019", story: "Foi vendido ao São Caetano depois do tri. O último clube dele, o Passo Fundo, subiu para a elite gaúcha.", when: "dezembro de 2026", source: SCORERS },
  { name: "Nando", role: "Atacante", place: "Parou de jogar", status: "parou", belo: "Artilheiro do Paraibano de 2018", story: "Fez dez gols na campanha do bi. O último clube foi o Laguna, em 2022.", when: "dezembro de 2026", source: SCORERS },
  { name: "Diogo Mateus", role: "Lateral-direito", place: "Capivariano", status: "joga", club: "Capivariano", belo: "Elenco de 2026", story: "Também ficou até o fim da Série C. A estreia no Paulistão é contra o Palmeiras.", when: "dezembro de 2026", source: CAPIVARIANO },
  { name: "Romarinho", role: "Atacante", place: "Capivariano", status: "joga", club: "Capivariano", belo: "Elenco de 2026", story: "É um dos cinco ex-Belo que o Capivariano levou de uma vez para 2027.", when: "dezembro de 2026", source: CAPIVARIANO },
  { name: "Felipe Azevedo", role: "Atacante", place: "Capivariano", status: "joga", club: "Capivariano", belo: "Elenco de 2026", story: "Deixou o Belo em julho de 2026 e acertou com o clube paulista para a temporada nova.", when: "dezembro de 2026", source: CAPIVARIANO },
  { name: "Anderson Paraíba", role: "Meia", place: "Auto Esporte-PB", status: "joga", club: "Auto Esporte", belo: "Destaque em 2022", story: "Nasceu em João Pessoa e torcia pelo Belo desde criança. Saiu para o Remo no mesmo ano e voltou à cidade em 2026.", when: "agosto de 2026", source: `${JP}ex-botafogo-pb-e-bicampeao-da-serie-c-anderson-paraiba-retorna-ao-futebol-paraibano` },
  { name: "Lula", role: "Zagueiro", place: "Brasil-RS", status: "joga", belo: "Campeão em 2019", story: "Defendia o Brasil de Pelotas. Um ano antes, tinha reencontrado Donato na Anapolina.", when: "março de 2026", source: CHAMPIONS },
  { name: "Donato", role: "Zagueiro", place: "Tombense", status: "joga", club: "Tombense", belo: "Campeão em 2019", story: "O companheiro de zaga do Lula acertou com o time mineiro em 2026.", when: "março de 2026", source: CHAMPIONS },
  { name: "Israel", role: "Lateral-direito", place: "Santa Cruz", status: "joga", club: "Santa Cruz", belo: "Campeão em 2019", story: "O lateral do tri defendia o Santa Cruz do Recife.", when: "março de 2026", source: CHAMPIONS },
  { name: "Wellington Cézar", role: "Meio-campo", place: "Portuguesa-RJ", status: "joga", belo: "Campeão em 2019", story: "Passou pelo rival Treze em 2025 antes de ir para o Rio.", when: "março de 2026", source: CHAMPIONS },
  { name: "Rogério", role: "Meio-campo", place: "Icasa", status: "joga", belo: "Campeão em 2019", story: "Aos 39 anos, seguia em atividade no Ceará.", when: "março de 2026", source: CHAMPIONS },
  { name: "Dico", role: "Atacante", place: "Parou de jogar", status: "parou", belo: "De 2017 a 2020", story: "Foram 116 jogos e 21 gols pelo Belo. Encerrou a carreira depois de voltar ao Quixadá, onde começou.", when: "abril de 2025", source: `${JP}ex--sousa-treze-botafogo-pb-dico-anuncia-aposentadoria` },
  { name: "Marcos Aurélio", role: "Meia", place: "Parou de jogar", status: "parou", belo: "Campeão em 2018 e 2019", story: "O camisa 10 do tri, com 25 gols pelo Belo até abril de 2021.", when: "março de 2026", source: CHAMPIONS },
  { name: "Fábio Alves", role: "Lateral-esquerdo", place: "Parou de jogar", status: "parou", belo: "Campeão em 2019", story: "Pendurou as chuteiras em 2022, no Floresta.", when: "março de 2026", source: CHAMPIONS },
  { name: "Genivaldo", role: "Goleiro", place: "Ferroviário", status: "parou", club: "Ferroviário", belo: "208 jogos, de 2010 a 2015", story: "O Paredão ia se aposentar no Ferroviário, do Ceará, e cuidar da base do clube.", when: "agosto de 2021", source: `${JP}genivaldo-ex-botafogo-pb-aposentadoria` },
];
