import type { SquadPlayer } from "@/lib/football/lineup";

/**
 * O elenco de partida, passado pela redação em 31/12/2026: os mesmos nomes e
 * números que a migração 0005_squad.sql põe no banco. Daí em diante quem manda é
 * a página "Elenco" do painel. Esta cópia só vale enquanto a tabela não existe ou
 * se o banco cair antes de o servidor ter lido a lista.
 *
 * O id não muda nunca: os votos da torcida e os links ficam ligados a ele. Quem
 * está na API-Football usa o de lá. Camisa 0 é "ainda sem número": o campo mostra
 * as iniciais.
 */
export const STARTING_SQUAD: SquadPlayer[] = [
  { id: 418845, name: "Leandro", position: "GOL", number: 0 },
  { id: 800000001, name: "Rokenedy", position: "GOL", number: 0 },
  { id: 658145, name: "Edilson", position: "GOL", number: 0 },
  { id: 800000002, name: "Mateus Sales", position: "GOL", number: 0 },
  { id: 800000003, name: "Nino Paraíba", position: "LAT", number: 0 },
  { id: 353410, name: "Erick", position: "LAT", number: 0 },
  { id: 195440, name: "Léo Pereira", position: "LAT", number: 0 },
  { id: 800000004, name: "PK", position: "LAT", number: 0 },
  { id: 800000005, name: "França", position: "LAT", number: 0 },
  { id: 800000006, name: "Júnior Sergipano", position: "ZAG", number: 0 },
  { id: 654287, name: "Ítalo", position: "ZAG", number: 0 },
  { id: 800000007, name: "Breno Roma", position: "ZAG", number: 0 },
  { id: 800000008, name: "André Pereira", position: "ZAG", number: 0 },
  { id: 9574, name: "Thallyson", position: "MEI", number: 0 },
  { id: 9716, name: "Igor Maduro", position: "MEI", number: 0 },
  { id: 576756, name: "Caio Garcia", position: "MEI", number: 0 },
  { id: 635313, name: "Lucas Couto", position: "MEI", number: 0 },
  { id: 800000009, name: "Lucas Matheus", position: "MEI", number: 0 },
  { id: 800000010, name: "André Coutinho", position: "MEI", number: 0 },
  { id: 800000011, name: "Gilberto", position: "ATA", number: 0 },
  { id: 291916, name: "Dudu Hatamoto", position: "ATA", number: 0 },
];
