import { normalize } from "@/lib/football/text";

/**
 * Fotos de quem saiu antes de o painel ter fotos (fichas do Soccerway/Flashscore,
 * padronizadas: fundo branco, cabeça do mesmo tamanho). A foto enviada no painel,
 * em "Elenco", vale mais que esta.
 */
const FOTOS: Record<string, string> = Object.fromEntries(
  [
    ["Breyner Camilo", "breiner-camilo"],
    ["Diogo Mateus", "diogo-mateus"],
    ["Gabriel Tota", "gabriel-tota"],
    ["Luiz Daniel", "luiz-daniel"],
    ["Nenê", "nene"],
    ["Octávio", "octavio"],
    ["Rodolfo", "rodolfo"],
    ["Saimon", "saimon"],
    ["Yan Souto", "yan-souto"],
  ].map(([name, file]) => [normalize(name), `/jogadores/${file}.jpg`]),
);

export const builtInPhoto = (name: string): string | undefined => FOTOS[normalize(name)];
