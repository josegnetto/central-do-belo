import type { MarketVote, Movement } from "@/lib/types";

export const MARKET_VOTES: MarketVote[] = [
  {
    id: "leal", way: "chega", first: "Rodrigo", last: "Leal", shirt: 25, detail: "Volante do Sampaio Corrêa",
    question: "vem?", yes: "Vem", no: "Não vem", crowdYes: 64, skin: "#8a5a3c", hair: "#1c1411",
  },
  {
    id: "italo", way: "sai", first: "Ítalo", last: "Dias", shirt: 16, detail: "Lateral, na mira do Sousa",
    question: "sai?", yes: "Sai", no: "Fica", crowdYes: 38, skin: "#c98f68", hair: "#3a2418",
  },
  {
    id: "neto", way: "chega", first: "Neto", last: "Barbosa", shirt: 29, detail: "Atacante do Bahia",
    question: "vem?", yes: "Vem", no: "Não vem", crowdYes: 51, skin: "#6b4430", hair: "#0f0b09",
  },
];

export const NEW_SIGNING = { first: "Leandro", last: "Viana", shirt: 22, detail: "Atacante, vem do Náutico" };

export const MOVEMENTS: Movement[] = [
  { id: "viana", way: "chega", name: "Leandro Viana", detail: "Atacante, do Náutico", status: "Oficial" },
  { id: "leal", way: "chega", name: "Rodrigo Leal", detail: "Volante, do Sampaio Corrêa", status: "Negociando" },
  { id: "italo", way: "sai", name: "Ítalo Dias", detail: "Lateral, para o Sousa", status: "Negociando" },
  { id: "neto", way: "chega", name: "Neto Barbosa", detail: "Atacante, do Bahia", status: "Negociando" },
  { id: "kaua", way: "sai", name: "Kauã", detail: "Atacante, para o Campinense", status: "Oficial" },
];
