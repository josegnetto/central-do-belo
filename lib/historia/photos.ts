/**
 * As fotos de verdade da história, já no mesmo padrão (public/historia): mesma
 * altura, mesmo peso de luz e preto e branco. As que têm `color` existem também
 * na cor original. Legenda e autor são os da publicação de onde a foto veio.
 */
export interface Photo {
  /** Largura quando a altura é 960. */
  w: number;
  note: string;
  by: string;
  color?: boolean;
  /** Que altura da foto o corte guarda numa caixa baixa, em %. Sem ela, o meio. */
  y?: number;
}

const JN = "João Neto/Botafogo-PB";

const ALL = {
  "torcida-2026": { w: 1365, note: "O Almeidão na final de 2026, com 21 mil pessoas.", by: JN, color: true },
  "torcida-serie-c": { w: 1150, note: "A torcida de hoje no Almeidão.", by: JN },
  "trio-anos-30": { w: 762, note: "Américo, Ronal e Hélio, o trio de ataque dos anos 30.", by: "reprodução/Jornal O Norte", y: 0 },
  "time-1944": { w: 1751, note: "O time campeão de 1944, de branco e com a estrela preta.", by: "arquivo Botafogo-PB" },
  "goleiro-page": { w: 1335, note: "Pagé, goleiro campeão em 1944, no meio da defesa.", by: "acervo Raimundo Nóbrega" },
  "tri-1970": { w: 1658, y: 20, note: "Fernando, de preto, com o time da época do tri.", by: "arquivo pessoal" },
  fernando: { w: 960, y: 14, note: "Fernando foi dono do gol por mais de dez anos.", by: "arquivo pessoal" },
  chico: { w: 1280, y: 12, note: "Chico Matemático, o maior artilheiro do clube.", by: "Cisco Nobre/ge", color: true },
  "almeidao-1975": { w: 1742, note: "O primeiro Botauto do Almeidão, em 1975. Deu Belo, de goleada.", by: "acervo Jornal A União" },
  "placa-satyrao": { w: 1280, note: "A placa da inauguração guarda o primeiro nome.", by: "Paulo Lira", color: true },
  almeidao: { w: 1590, note: "O Almeidão hoje.", by: JN, color: true },
  "placar-1980": { w: 1278, y: 22, note: "O pôster que a revista Placar fez daquele time.", by: "arquivo Placar", color: true },
  "a-uniao-1980": { w: 1212, note: "A capa do Jornal A União, em 7 de março de 1980.", by: "acervo Jornal A União", color: true },
  "time-1998": { w: 1507, note: "O time bicampeão de 1998 e 1999.", by: "arquivo Baú do Belo", color: true },
  "time-2003": { w: 1751, y: 70, note: "O elenco campeão paraibano de 2003.", by: "reprodução/Jornal da Paraíba", color: true },
  "time-2004": { w: 1414, note: "Um ano depois, o time de 2004.", by: "reprodução/Jornal da Paraíba", color: true },
  "taca-2013": { w: 1440, y: 8, note: "A taça da Série D, no Almeidão.", by: "Kleide Teixeira/Jornal da Paraíba", color: true },
  "beijo-2013": { w: 1440, y: 20, note: "Um beijo na taça que a Paraíba nunca tinha visto.", by: "Rizemberg Felipe/Jornal da Paraíba", color: true },
  "festa-2013": { w: 1343, note: "Os campeões do Brasil.", by: "arquivo pessoal", color: true },
  "graca-2013": { w: 1800, note: "O time de 2013 no Estádio da Graça.", by: "divulgação/Botafogo-PB" },
  "rafael-2017": { w: 1438, y: 8, note: "2017: Rafael Oliveira, 17 gols e craque do campeonato.", by: "Francisco França/Jornal da Paraíba", color: true },
  "nando-2018": { w: 1107, y: 12, note: "2018: Nando, o artilheiro do bi.", by: "Nadya Araújo/Botafogo-PB", color: true },
  "taca-2019": { w: 1280, note: "2019: a taça do tri no meio da torcida.", by: "Raniery Soares/CBN", color: true },
  "taca-2026": { w: 1440, y: 34, note: "A taça de 2026, sete anos depois.", by: JN, color: true },
  "nene-10": { w: 1345, y: 10, note: "Nenê, o camisa 10.", by: JN, color: true },
  "anos-70": { w: 1877, note: "O time de Salvino, goleiro campeão de 1975 a 1978.", by: "divulgação" },
  "time-1988": { w: 1682, note: "O time campeão de 1988.", by: "reprodução/Jornal da Paraíba" },
  "taca-2014": { w: 1445, note: "A taça do bi, em 2014.", by: "João Brandão Neto/ge" },
  "taca-2017": { w: 1440, note: "A taça de 2017.", by: "Raniery Soares/Paraíba Press/FPF" },
  estrela: { w: 1243, note: "O escudo numa camisa de verdade.", by: "Cristiano Santos/Botafogo-PB", color: true },
} satisfies Record<string, Photo>;

export type PhotoId = keyof typeof ALL;
export const PHOTOS: Record<PhotoId, Photo> = ALL;

/** Os rostos do álbum (rosto-*.webp) e quem fez cada foto. */
export const FACES: Record<string, string> = {
  americo: "reprodução/Jornal O Norte",
  fernando: "arquivo pessoal",
  chico: "Cisco Nobre/ge",
  helio: "arquivo pessoal",
  genivaldo: "Caio Lorena/ge",
  warley: "Vitor Oliveira/ge",
  rafael: "Francisco França/Jornal da Paraíba",
  nene: "divulgação/Botafogo-PB",
};

/** Todos os autores, uma vez cada, para o pé da página. */
export const AUTHORS = [...new Set([...Object.values(PHOTOS).map((photo) => photo.by), ...Object.values(FACES)])].sort((a, b) => a.localeCompare(b, "pt-BR"));

/** Os endereços de uma foto: a grande e a de celular. */
export function photoSrc(id: PhotoId, color = false) {
  const base = `/historia/${id}${color ? "" : "-pb"}`;
  const { w } = PHOTOS[id];
  return { src: `${base}-m.webp`, srcSet: `${base}-m.webp ${Math.round(w * 0.625)}w, ${base}.webp ${w}w`, width: w, height: 960 };
}

/** A foto de cada título na parede. */
export const TITLE_PHOTOS: Record<number, PhotoId> = {
  1936: "trio-anos-30", 1937: "trio-anos-30", 1938: "trio-anos-30", 1944: "time-1944", 1945: "goleiro-page",
  1968: "tri-1970", 1969: "fernando", 1970: "tri-1970", 1975: "almeidao-1975", 1976: "anos-70", 1977: "anos-70", 1978: "anos-70",
  1988: "time-1988", 1998: "time-1998", 1999: "time-1998", 2003: "time-2003", 2013: "graca-2013", 2014: "taca-2014",
  2017: "taca-2017", 2018: "nando-2018", 2019: "taca-2019", 2026: "taca-2026",
};
