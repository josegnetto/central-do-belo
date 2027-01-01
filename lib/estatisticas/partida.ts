import { sheetId, type SheetRow } from "@/lib/estatisticas/shared";

/**
 * Os números da primeira fase da Série C de 2026, passados pela redação em
 * 01/01/2027: os mesmos que a migração 0007_player_stats.sql põe no banco. Esta
 * cópia só vale enquanto a tabela não existe.
 *
 * Ordem: jogos, minutos, gols, assistências, amarelos, vermelhos.
 */
const SERIE_C_2026: [string, number, number, number, number, number, number][] = [
  ["Rodolfo", 17, 1430, 6, 5, 4, 0],
  ["Yan Souto", 15, 1296, 1, 1, 3, 0],
  ["Nenê", 14, 1203, 7, 5, 4, 0],
  ["Igor Maduro", 15, 1180, 1, 3, 1, 0],
  ["Igor Morais", 14, 1179, 0, 0, 4, 0],
  ["Luiz Daniel", 12, 1080, 0, 0, 0, 0],
  ["Jhonata Varela", 15, 1051, 0, 0, 2, 0],
  ["PK", 12, 880, 0, 0, 3, 0],
  ["Diogo Mateus", 14, 838, 0, 1, 3, 0],
  ["Dudu Nardini", 9, 799, 0, 0, 0, 0],
  ["Henrique Dourado", 15, 773, 0, 1, 1, 0],
  ["Dudu Hatamoto", 13, 770, 2, 0, 1, 0],
  ["Erick", 9, 597, 0, 0, 1, 0],
  ["Bull", 10, 578, 0, 1, 3, 1],
  ["Max Walef", 6, 540, 0, 0, 0, 0],
  ["Gustavo Silva", 14, 511, 1, 0, 2, 0],
  ["Felipe Azevedo", 7, 506, 1, 0, 0, 0],
  ["Kayon", 12, 497, 3, 0, 0, 0],
  ["Saimon", 7, 481, 1, 0, 2, 0],
  ["Octávio", 7, 419, 0, 0, 3, 0],
  ["Thallyson", 12, 417, 0, 0, 4, 1],
  ["Gabriel Tota", 9, 353, 0, 1, 1, 0],
  ["Giovanni", 11, 318, 2, 0, 1, 0],
  ["Lucas Cândido", 6, 286, 2, 0, 2, 0],
  ["Léo Pereira", 4, 193, 0, 0, 1, 0],
  ["Diego Tavares", 4, 142, 0, 1, 1, 0],
  ["Jonas Toró", 4, 133, 0, 0, 0, 0],
  ["Júlio Vaz", 6, 118, 0, 0, 0, 0],
  ["Leandro", 1, 90, 0, 0, 1, 0],
  ["Caio Garcia", 3, 85, 0, 0, 0, 0],
  ["Anderson Chaves", 4, 56, 0, 0, 0, 0],
  ["Gustavo Balotelli", 1, 10, 0, 0, 0, 0],
  ["Lucas Matheus", 1, 1, 0, 0, 0, 0],
];

export const STARTING_SHEETS: SheetRow[] = [
  {
    id: sheetId(2026, "serie-c", null),
    season: 2026,
    competition: "serie-c",
    competition_name: "Série C",
    fixture_id: null,
    title: "Série C 2026",
    happened_on: "2026-08-29",
    lines: SERIE_C_2026.map(([name, games, minutes, goals, assists, yellow, red]) => ({
      name, games, minutes, goals, assists, yellow, red,
    })),
    created_at: "2027-01-01T00:00:00Z",
    updated_at: "2027-01-01T00:00:00Z",
  },
];
