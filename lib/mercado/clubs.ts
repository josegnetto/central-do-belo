import type { Team } from "@/lib/football";
import { BELO, NO_CLUB } from "@/lib/mercado/shared";

/**
 * Clubes sugeridos no painel do Mercado da Bola: os do Paraibano, os
 * nordestinos mais frequentes e alguns da Série C. A lista só sugere: o painel
 * aceita qualquer nome. A cor e a sigla servem para o círculo que faz as vezes
 * de escudo (ver TeamCrest).
 */
export const KNOWN_CLUBS: { name: string; short: string; color: string }[] = [
  // Paraíba
  { name: "Treze", short: "TRE", color: "#2b2b2b" },
  { name: "Campinense", short: "CAM", color: "#c8102e" },
  { name: "Sousa", short: "SOU", color: "#d4a106" },
  { name: "CSP", short: "CSP", color: "#1d4ed8" },
  { name: "Serra Branca", short: "SBR", color: "#2563eb" },
  { name: "Nacional de Patos", short: "NAC", color: "#15803d" },
  { name: "São Paulo Crystal", short: "SPC", color: "#b91c1c" },
  { name: "Atlético-PB", short: "ATL", color: "#991b1b" },
  { name: "Sport Lagoa Seca", short: "SLS", color: "#dc2626" },
  { name: "Auto Esporte", short: "AUT", color: "#1e3a8a" },
  // Nordeste
  { name: "Náutico", short: "NAU", color: "#b91c1c" },
  { name: "Santa Cruz", short: "SCZ", color: "#dc2626" },
  { name: "Sport", short: "SPT", color: "#b91c1c" },
  { name: "ABC", short: "ABC", color: "#111111" },
  { name: "América-RN", short: "AME", color: "#b91c1c" },
  { name: "CSA", short: "CSA", color: "#1d4ed8" },
  { name: "CRB", short: "CRB", color: "#dc2626" },
  { name: "Confiança", short: "CON", color: "#1d4ed8" },
  { name: "Sergipe", short: "SER", color: "#b91c1c" },
  { name: "Ferroviário", short: "FER", color: "#111111" },
  { name: "Floresta", short: "FLO", color: "#15803d" },
  { name: "Fortaleza", short: "FOR", color: "#1d4ed8" },
  { name: "Ceará", short: "CEA", color: "#111111" },
  { name: "Bahia", short: "BAH", color: "#1d4ed8" },
  { name: "Vitória", short: "VIT", color: "#dc2626" },
  { name: "Altos", short: "ALT", color: "#15803d" },
  { name: "Maranhão", short: "MAR", color: "#1d4ed8" },
  { name: "Sampaio Corrêa", short: "SAM", color: "#ca8a04" },
  // Outras regiões
  { name: "Remo", short: "REM", color: "#1e3a8a" },
  { name: "Paysandu", short: "PAY", color: "#0284c7" },
  { name: "Ypiranga-RS", short: "YPI", color: "#facc15" },
  { name: "Figueirense", short: "FIG", color: "#111111" },
  { name: "Volta Redonda", short: "VRE", color: "#ca8a04" },
  { name: "Londrina", short: "LON", color: "#0284c7" },
  { name: "São Bernardo", short: "SBE", color: "#ca8a04" },
  { name: "Caxias", short: "CAX", color: "#991b1b" },
  { name: "Brusque", short: "BRU", color: "#15803d" },
];

const BY_NAME = new Map(KNOWN_CLUBS.map((club) => [club.name.toLowerCase(), club]));

/** Sigla para um clube fora da lista: as três primeiras letras. */
function shortFor(name: string): string {
  const letters = name
    .normalize("NFD")
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase();
  return letters.slice(0, 3) || "?";
}

/** O clube no formato que o TeamCrest desenha. */
export function clubTeam(name: string): Team {
  if (name === BELO) {
    return { id: -1, name: BELO, short: "BOT", color: "#111111", crest: "/escudo-600.png" };
  }
  if (name === NO_CLUB) {
    return { id: -2, name, short: "—", color: "#3f3f46" };
  }
  const known = BY_NAME.get(name.toLowerCase());
  return { id: -3, name, short: known?.short ?? shortFor(name), color: known?.color ?? "#52525b" };
}
