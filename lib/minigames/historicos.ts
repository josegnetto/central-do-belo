/**
 * Jogos da "Escalação histórica". Só entra jogo com a escalação completa conferida.
 * Fontes: 1980, Baú do Belo e Ogol (iguais); 2013, Plugados na Notícia e Esporte do
 * Vale (iguais); 2019 e 2025, fichas da Gazeta Esportiva; 2026, Jornal da Paraíba.
 *
 * `lineup` segue a ordem das vagas da formação: goleiro, defesa da esquerda para a
 * direita, meio e ataque. `bench` é quem entrou: nunca aparece como opção errada.
 */
export interface HistoricMatch {
  id: string;
  year: number;
  title: string;
  competition: string;
  date: string;
  place: string;
  home: { name: string; crest: string; goals: number };
  away: { name: string; crest: string; goals: number };
  formation: "4-3-3" | "4-4-2";
  coach: string;
  lineup: string[];
  bench: string[];
  /** Conta-se no fim, com o time completo. */
  story: string;
}

const BELO = { name: "Botafogo-PB", crest: "/escudos/botafogo-pb.png" };

export const HISTORIC_MATCHES: HistoricMatch[] = [
  {
    id: "1980-flamengo",
    year: 1980,
    title: "O dia em que o Maracanã se calou",
    competition: "Campeonato Brasileiro",
    date: "6 de março de 1980",
    place: "Maracanã",
    home: { name: "Flamengo", crest: "/escudos/flamengo.png", goals: 1 },
    away: { ...BELO, goals: 2 },
    formation: "4-3-3",
    coach: "Caiçara",
    lineup: ["Hélio Show", "Marquinhos", "Deca", "Geraílton", "Nonato Aires", "Nicácio", "Magno", "Zé Eduardo", "Evilásio", "Getúlio", "Soares"],
    bench: ["Cláudio", "Dão"],
    story: "Soares abriu o placar, Tita empatou e Zé Eduardo, de fora da área, derrubou o Flamengo de Zico. É a única vitória do Belo sobre eles.",
  },
  {
    id: "2013-juventude",
    year: 2013,
    title: "Campeão brasileiro da Série D",
    competition: "Final da Série D",
    date: "3 de novembro de 2013",
    place: "Almeidão",
    home: { ...BELO, goals: 2 },
    away: { name: "Juventude", crest: "/escudos/juventude.png", goals: 0 },
    formation: "4-4-2",
    coach: "Marcelo Vilar",
    lineup: ["Remerson", "Celico", "André Lima", "Mario Larramendi", "Ferreira", "Lenílson", "Zaquel", "Pio", "Doda", "Fausto", "Rafael Aidar"],
    bench: ["Hércules", "Izaías", "Warley", "Marcel"],
    story: "O Belo tinha perdido a ida por 2 a 1. Mario Larramendi abriu o caminho e Rafael Aidar fez o do título já nos acréscimos, com 19.619 pessoas no Almeidão.",
  },
  {
    id: "2019-fortaleza",
    year: 2019,
    title: "A final do Nordestão",
    competition: "Final da Copa do Nordeste",
    date: "29 de maio de 2019",
    place: "Almeidão",
    home: { ...BELO, goals: 0 },
    away: { name: "Fortaleza", crest: "/escudos/fortaleza.png", goals: 1 },
    formation: "4-3-3",
    coach: "Evaristo Piza",
    lineup: ["Saulo", "Fábio Alves", "Lula", "Donato", "Israel", "Marcos Vinícius", "Rogério", "Wellington Cézar", "Clayton", "Nando", "Marcos Aurélio"],
    bench: ["Dico", "Paulo Renê", "Enercino"],
    story: "O Belo chegou à decisão do Nordeste e parou no Fortaleza de Rogério Ceni. O título não veio, mas a campanha entrou para a história do clube.",
  },
  {
    id: "2025-flamengo",
    year: 2025,
    title: "Dois gols no Maracanã",
    competition: "Terceira fase da Copa do Brasil",
    date: "21 de maio de 2025",
    place: "Maracanã",
    home: { name: "Flamengo", crest: "/escudos/flamengo.png", goals: 4 },
    away: { ...BELO, goals: 2 },
    formation: "4-4-2",
    coach: "Márcio Fernandes",
    lineup: ["Michael Fracaro", "Evandro", "Reniê", "Wendel", "Erick", "Guilherme Santos", "Gama", "Igor Maduro", "Thallyson", "Gabriel Honório", "Henrique Dourado"],
    bench: ["Silvinho", "JP Iseppe", "Lucas Balardin", "Camilo", "Rodrigo Alves"],
    story: "Quarenta e cinco anos depois da vitória de 1980, o Belo perdeu, mas fez dois gols no Flamengo no mesmo Maracanã: Henrique Dourado e Rodrigo Alves.",
  },
  {
    id: "2026-sousa",
    year: 2026,
    title: "O 31º título paraibano",
    competition: "Final do Paraibano",
    date: "21 de março de 2026",
    place: "Almeidão",
    home: { ...BELO, goals: 0 },
    away: { name: "Sousa", crest: "/escudos/sousa.png", goals: 0 },
    formation: "4-4-2",
    coach: "Lisca",
    lineup: ["Luiz Daniel", "Bull", "Igor Morais", "Yan Souto", "Erick", "Nenê", "Jhonata Varela", "Igor Maduro", "Dudu Nardini", "Felipe Azevedo", "Rodolfo"],
    bench: ["PK", "Kayon", "Thallyson", "Júlio Vaz", "Anderson"],
    story: "Depois de vencer a ida por 2 a 1, o Belo segurou o empate no Almeidão mesmo com um a menos e soltou o grito de campeão.",
  },
];

/** Quantos nomes a pessoa completa em cada jogo, e quantas vezes ela pode errar. */
export const MISSING = 6;
export const MISTAKES = 3;
