import { normalize, withAccents } from "./text";

/**
 * Os clubes que o site conhece: nome como o torcedor escreve, sigla, cor e
 * escudo (ver clubCrest).
 *
 * A mesma lista serve a três lugares: os times que vêm da API-Football (que
 * manda o nome sem acento e não manda sigla nem cor), os dados de exemplo e o
 * Mercado da Bola. Quando falta o escudo, a sigla e a cor fazem as vezes dele
 * (ver TeamCrest).
 */
export interface Club {
  name: string;
  short: string;
  color: string;
  /** Outros jeitos de escrever o mesmo clube, inclusive o da API-Football. */
  aliases?: string[];
  /** Falta um arquivo de escudo confiável: o site mostra a sigla na cor do clube. */
  noCrest?: boolean;
}

export const NEUTRAL_COLOR = "#3f3f46";

export const CLUBS: Club[] = [
  // Paraíba (os nove primeiros disputam o Paraibano de 2027 com o Belo)
  { name: "Treze", short: "TRE", color: "#2b2b2b", aliases: ["Treze PB"] },
  { name: "Campinense", short: "CAM", color: "#c8102e", aliases: ["Campinense PB"] },
  { name: "Sousa", short: "SOU", color: "#15803d", aliases: ["Sousa PB", "Sousa EC"] },
  { name: "Serra Branca", short: "SBR", color: "#2563eb", aliases: ["Serra Branca PB"] },
  { name: "Nacional de Patos", short: "NAC", color: "#15803d", aliases: ["Nacional PB", "Nacional Patos"] },
  {
    name: "Atlético-PB",
    short: "ATL",
    color: "#4338ca",
    aliases: ["Atlético Cajazeirense", "Atlético Cajazeiras", "Atlético de Cajazeiras", "Atlético Paraibano"],
  },
  { name: "Atlético Santa Rita", short: "ASR", color: "#ea580c", aliases: ["Santa Rita PB"] },
  { name: "Cruzeiro-PB", short: "CRU", color: "#1d4ed8", aliases: ["Cruzeiro de Itaporanga", "Cruzeiro Itaporanga"] },
  { name: "Esporte de Patos", short: "ESP", color: "#b91c1c", aliases: ["Esporte Patos", "Esporte PB", "EC de Patos"] },
  { name: "CSP", short: "CSP", color: "#0284c7", aliases: ["CSP PB"], noCrest: true },
  { name: "São Paulo Crystal", short: "SPC", color: "#b91c1c" },
  { name: "Sport Lagoa Seca", short: "SLS", color: "#15803d" },
  { name: "Auto Esporte", short: "AUT", color: "#dc2626", aliases: ["Auto Esporte PB"] },
  { name: "Pombal", short: "POM", color: "#1e40af", aliases: ["Pombal EC"] },
  { name: "Confiança-PB", short: "CFP", color: "#dc2626" },
  // O Atlético Santa Rita de cara nova: em 2027 ainda joga com o nome e o escudo antigos.
  { name: "Itapororoca", short: "ITP", color: "#15803d", aliases: ["Itapororoca FC", "Itapororoca PB"] },
  { name: "Desportiva Guarabira", short: "ADG", color: "#3b3a6e", aliases: ["Guarabira", "Desportiva Guarabira PB"] },
  // Nordeste
  { name: "Náutico", short: "NAU", color: "#b91c1c", aliases: ["Náutico Recife", "Náutico PE"] },
  { name: "Santa Cruz", short: "SCZ", color: "#dc2626", aliases: ["Santa Cruz PE", "Santa Cruz Recife"] },
  { name: "Sport", short: "SPT", color: "#b91c1c", aliases: ["Sport Recife"] },
  { name: "ABC", short: "ABC", color: "#111111", aliases: ["ABC RN", "ABC Natal"] },
  { name: "América-RN", short: "AME", color: "#b91c1c", aliases: ["América de Natal", "América Natal"] },
  { name: "ASA", short: "ASA", color: "#111111", aliases: ["ASA AL", "ASA Arapiraca", "ASA de Arapiraca"] },
  { name: "CSA", short: "CSA", color: "#1d4ed8", aliases: ["CSA AL"] },
  { name: "CRB", short: "CRB", color: "#dc2626", aliases: ["CRB AL"] },
  { name: "Confiança", short: "CON", color: "#1d4ed8", aliases: ["Confiança SE"] },
  { name: "Sergipe", short: "SER", color: "#b91c1c" },
  { name: "Itabaiana", short: "ITA", color: "#b91c1c", aliases: ["AO Itabaiana"] },
  { name: "Fluminense-PI", short: "FPI", color: "#7f1d1d" },
  { name: "Ferroviário", short: "FER", color: "#111111", aliases: ["Ferroviário CE"] },
  { name: "Floresta", short: "FLO", color: "#15803d", aliases: ["Floresta CE", "Floresta EC"] },
  { name: "Fortaleza", short: "FOR", color: "#1d4ed8", aliases: ["Fortaleza EC"] },
  { name: "Ceará", short: "CEA", color: "#111111" },
  { name: "Bahia", short: "BAH", color: "#1d4ed8" },
  { name: "Vitória", short: "VIT", color: "#dc2626" },
  { name: "Altos", short: "ALT", color: "#15803d", aliases: ["Altos PI"] },
  { name: "Maranhão", short: "MAR", color: "#1d4ed8", aliases: ["Maranhão AC", "Maranhão Atlético"] },
  { name: "Sampaio Corrêa", short: "SAM", color: "#ca8a04" },
  { name: "Jacuipense", short: "JAC", color: "#7f1d1d", aliases: ["Jacuipense BA", "EC Jacuipense"] },
  { name: "Juazeirense", short: "JUA", color: "#b91c1c", aliases: ["Juazeirense BA", "SD Juazeirense"] },
  { name: "IAPE", short: "IAP", color: "#1d4ed8", aliases: ["IAPE MA", "IAPE FC"] },
  { name: "Piauí", short: "PIA", color: "#1d4ed8", aliases: ["Piauí EC", "Piauí PI"] },
  { name: "Atlético-PI", short: "API", color: "#15803d", aliases: ["Atlético Piauiense"] },
  // Outras regiões (a Série C de 2027 inteira está nesta lista)
  { name: "Amazonas", short: "AMA", color: "#ca8a04", aliases: ["Amazonas AM", "Amazonas FC"] },
  { name: "América-MG", short: "AMG", color: "#15803d", aliases: ["América Mineiro"] },
  { name: "Anápolis", short: "ANA", color: "#b91c1c", aliases: ["Anápolis GO", "Anápolis FC"] },
  { name: "Avaí", short: "AVA", color: "#1d4ed8" },
  { name: "Barra-SC", short: "BAR", color: "#1d4ed8", aliases: ["Barra", "Barra FC"] },
  { name: "Brusque", short: "BRU", color: "#15803d" },
  { name: "Caxias", short: "CAX", color: "#991b1b", aliases: ["Caxias RS", "Caxias do Sul"] },
  { name: "Ferroviária", short: "AFE", color: "#7f1d1d" },
  { name: "Figueirense", short: "FIG", color: "#111111" },
  { name: "Inter de Limeira", short: "LIM", color: "#111111" },
  { name: "Maringá", short: "MGA", color: "#111111" },
  { name: "Mixto", short: "MIX", color: "#111111" },
  { name: "Gama", short: "GAM", color: "#15803d", aliases: ["Gama DF"] },
  { name: "Goiatuba", short: "GTB", color: "#1d4ed8", aliases: ["Goiatuba EC", "Goiatuba GO"] },
  { name: "Guarani", short: "GUA", color: "#15803d", aliases: ["Guarani Campinas", "Guarani SP"] },
  { name: "Ituano", short: "ITU", color: "#b91c1c" },
  { name: "Londrina", short: "LON", color: "#0284c7" },
  { name: "Nacional-AM", short: "NAM", color: "#1d4ed8", aliases: ["Nacional Manaus"] },
  { name: "Paysandu", short: "PAY", color: "#0284c7" },
  { name: "Ponte Preta", short: "PON", color: "#111111" },
  { name: "Remo", short: "REM", color: "#1e3a8a" },
  { name: "São Bernardo", short: "SBE", color: "#ca8a04" },
  { name: "Uberlândia", short: "UBE", color: "#15803d", aliases: ["Uberlândia EC"] },
  { name: "Volta Redonda", short: "VRE", color: "#ca8a04" },
  { name: "Ypiranga-RS", short: "YPI", color: "#facc15", aliases: ["Ypiranga Erechim", "Ypiranga FC"] },
  // Clubes de onde vieram ou para onde foram jogadores do Belo (Mercado da Bola)
  { name: "Água Santa", short: "AGS", color: "#1e2a5a", aliases: ["Água Santa SP", "EC Água Santa"] },
  { name: "Blumenau", short: "BEC", color: "#6b0f24", aliases: ["Blumenau EC", "Blumenau SC"] },
  { name: "Bom Jesus-GO", short: "BJE", color: "#14532d", aliases: ["Bom Jesus", "Bom Jesus EC"] },
  { name: "Capital-DF", short: "CAP", color: "#0284c7", aliases: ["Capital CF", "Capital Brasília"] },
  { name: "Capivariano", short: "CAP", color: "#dc2626", aliases: ["Capivariano SP", "Capivariano FC"] },
  { name: "Grêmio Prudente", short: "GPR", color: "#1e2a5a", aliases: ["Grêmio Desportivo Prudente", "Prudente"] },
  { name: "Paraná", short: "PAR", color: "#1d4ed8", aliases: ["Paraná Clube"] },
  { name: "Porto Vitória", short: "PVI", color: "#15803d", aliases: ["Porto Vitória ES", "Porto Vitória FC"] },
  { name: "Progreso", short: "PRO", color: "#ca8a04", aliases: ["CA Progreso", "Progreso URU"] },
  { name: "Sol de América", short: "SOL", color: "#0284c7", aliases: ["Club Sol de América"] },
  { name: "Tirol", short: "TIR", color: "#1d4ed8", aliases: ["Tirol CE", "CEFAT Tirol", "CEFAT"] },
  { name: "Tombense", short: "TOM", color: "#dc2626", aliases: ["Tombense MG", "Tombense FC"] },
  // Séries A e B: adversários possíveis na Copa do Brasil e clubes do Mercado da Bola
  { name: "Athletico-PR", short: "CAP", color: "#b91c1c", aliases: ["Athletico Paranaense", "Atlético Paranaense"] },
  { name: "Atlético-GO", short: "ACG", color: "#b91c1c", aliases: ["Atlético Goianiense"] },
  { name: "Atlético-MG", short: "CAM", color: "#111111", aliases: ["Atlético Mineiro"] },
  { name: "Botafogo", short: "BFR", color: "#111111", aliases: ["Botafogo RJ"] },
  { name: "Botafogo-SP", short: "BSP", color: "#dc2626", aliases: ["Botafogo Ribeirão Preto"] },
  { name: "Bragantino", short: "RBB", color: "#dc2626", aliases: ["RB Bragantino", "Red Bull Bragantino"] },
  { name: "Chapecoense", short: "CHA", color: "#15803d", aliases: ["Chapecoense SC"] },
  { name: "Corinthians", short: "COR", color: "#111111" },
  { name: "Coritiba", short: "CFC", color: "#15803d" },
  { name: "Criciúma", short: "CRI", color: "#ca8a04" },
  { name: "Cruzeiro", short: "CRU", color: "#1d4ed8", aliases: ["Cruzeiro MG"] },
  { name: "Cuiabá", short: "CUI", color: "#15803d" },
  { name: "Flamengo", short: "FLA", color: "#b91c1c", aliases: ["Flamengo RJ"] },
  { name: "Fluminense", short: "FLU", color: "#7f1d1d", aliases: ["Fluminense RJ"] },
  { name: "Goiás", short: "GOI", color: "#15803d" },
  { name: "Grêmio", short: "GRE", color: "#0284c7" },
  { name: "Internacional", short: "INT", color: "#dc2626", aliases: ["Internacional RS"] },
  { name: "Juventude", short: "JUV", color: "#15803d" },
  { name: "Mirassol", short: "MIR", color: "#ca8a04" },
  { name: "Novorizontino", short: "NOV", color: "#ca8a04", aliases: ["Grêmio Novorizontino", "Furia Novorizontino"] },
  { name: "Operário-PR", short: "OPE", color: "#111111", aliases: ["Operário Ferroviário"] },
  { name: "Palmeiras", short: "PAL", color: "#15803d" },
  { name: "Santos", short: "SAN", color: "#111111" },
  { name: "São Paulo", short: "SAO", color: "#dc2626" },
  { name: "Vasco", short: "VAS", color: "#111111", aliases: ["Vasco da Gama"] },
  { name: "Vila Nova", short: "VNO", color: "#b91c1c", aliases: ["Vila Nova GO"] },
];

const BY_NAME = new Map<string, Club>();
for (const club of CLUBS) {
  for (const name of [club.name, ...(club.aliases ?? [])]) BY_NAME.set(normalize(name), club);
}

/** O clube do cadastro, com ou sem acento e hífen ("Atletico PB" acha o Atlético-PB). */
export function findClub(name: string): Club | undefined {
  return BY_NAME.get(normalize(name));
}

/**
 * Escudo do clube: o arquivo com o nome dele em public/escudos ("Atlético-PB" é
 * atletico-pb.png). De onde veio cada um e como trocar: docs/escudos.md.
 */
export function clubCrest(club: Club): string | undefined {
  if (club.noCrest) return undefined;
  return `/escudos/${normalize(club.name).replaceAll(" ", "-")}.png`;
}

const STATES = "AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO".split(" ");

/** Nome de um clube fora do cadastro: põe os acentos e o hífen do estado ("America RN" vira "América-RN"). */
export function prettyClubName(name: string): string {
  const [, base, state] = name.trim().match(/^(.+?)[\s-]+([A-Z]{2})$/) ?? [];
  return state && STATES.includes(state) ? `${withAccents(base)}-${state}` : withAccents(name.trim());
}

/** Sigla para um clube fora do cadastro: as três primeiras letras. */
export function shortFor(name: string): string {
  return (
    normalize(name)
      .replace(/[^a-z]/g, "")
      .slice(0, 3)
      .toUpperCase() || "?"
  );
}
