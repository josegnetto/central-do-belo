/** O Belo de A a Z. Mesmas fontes da História (lib/historia/data.ts); K e Y ficam sem verbete. */
export interface Entry {
  letter: string;
  word: string;
  text: string;
  link?: { href: string; label: string };
}

export const ENTRIES: Entry[] = [
  { letter: "A", word: "Almeidão", text: "A casa do Belo, em João Pessoa. O nome inteiro é José Américo de Almeida Filho, que foi campeão pelo clube em 1938.", link: { href: "/historia#1975", label: "Ver a inauguração" } },
  { letter: "B", word: "Belo", text: "É assim que a torcida chama o time. Nasceu de um grito de gol do ex-presidente Tonico, nos anos 50.", link: { href: "/historia#1955", label: "Ouvir essa história" } },
  { letter: "C", word: "Clássico Emoção", text: "Belo contra Campinense, de Campina Grande. Foi num jogo desses que 44.268 pessoas lotaram o Almeidão, em 1998." },
  { letter: "D", word: "Dona Sebastiana", text: "Mãe do fundador. Foi com as economias dela que o time comprou a primeira camisa.", link: { href: "/historia#1931", label: "Voltar a 1931" } },
  { letter: "E", word: "Estrela Vermelha", text: "A marca do escudo. A cor vem da bandeira da Paraíba. Por isso o Belo é o Alvinegro da Estrela Vermelha.", link: { href: "/historia#1973", label: "Pintar a estrela" } },
  { letter: "F", word: "Fundação", text: "28 de setembro de 1931. Se alguém perguntar o aniversário do clube, é essa a data." },
  { letter: "G", word: "Genivaldo", text: "O Paredão. Goleiro de 2010 a 2015, fez 208 jogos e foi campeão da Série D." },
  { letter: "H", word: "História", text: "São mais de 95 anos. Dá para girar ano por ano, abrir a sala de troféus e completar um álbum.", link: { href: "/historia", label: "Abrir a História do Belo" } },
  { letter: "I", word: "Inter de Falcão", text: "Tricampeão do Brasil, perdeu de 2 a 1 para o Belo no Almeidão, em 1980." },
  { letter: "J", word: "João Pessoa", text: "A cidade do Belo e a capital da Paraíba. Treze e Campinense são de Campina Grande." },
  { letter: "L", word: "Lisca", text: "O técnico que acabou com a espera de sete anos e levou o Belo ao título paraibano de 2026." },
  { letter: "M", word: "Maravilha do Contorno", text: "O centro de treinamento do clube. Quando a notícia fala em “treino na Maravilha”, é lá." },
  { letter: "N", word: "Nordestão", text: "Apelido da Copa do Nordeste. O mais longe que o Belo chegou foi a final de 2019, contra o Fortaleza." },
  { letter: "O", word: "O outro Botafogo", text: "O do Rio de Janeiro inspirou o nome, e por mais de vinte anos os dois usaram o mesmo escudo. São clubes separados." },
  { letter: "P", word: "Paraibano", text: "O campeonato do estado, que abre o ano. Dez times jogam entre si, os quatro primeiros vão à semifinal. O Belo já ganhou 31.", link: { href: "/tabela", label: "Ver a tabela" } },
  { letter: "Q", word: "Quadrangular", text: "A reta final da Série C: os oito melhores se dividem em dois grupos de quatro, e é ali que se decide quem sobe." },
  { letter: "R", word: "Rivais", text: "São três: Treze, Campinense e Auto Esporte. Este último é da mesma cidade, e o jogo se chama Botauto." },
  { letter: "S", word: "Série C", text: "A terceira divisão do Brasil, onde o Belo joga. Subir para a Série B é o grande sonho da torcida.", link: { href: "/tabela/serie-c", label: "Ver a Série C" } },
  { letter: "T", word: "Treze", text: "O rival do Clássico Tradição. O nome é esse mesmo, por extenso." },
  { letter: "U", word: "Último título", text: "Campeonato Paraibano de 2026, em cima do Sousa. Foi o 31º.", link: { href: "/historia#2026", label: "Ver o título" } },
  { letter: "V", word: "Vermelho", text: "Entrou na camisa em 1937, inspirado no Santa Cruz do Recife. O fundador do clube era contra." },
  { letter: "W", word: "Warley", text: "O W9. Artilheiro e capitão de 2013, o ano em que o Belo ganhou o Paraibano e a Série D.", link: { href: "/onde-anda", label: "Saber onde ele anda" } },
  { letter: "X", word: "Xerife", text: "O mascote do Belo. Dele vem outro apelido do time: Xerifão do Nordeste." },
  { letter: "Z", word: "Zero a zero", text: "Nem todo empate é chato: foi com um desses, no Almeidão, que o Belo levantou a taça de 2026." },
];
