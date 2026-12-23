/** Plural simples: `count(1, "ponto", "pontos")` vira "1 ponto". */
export const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
export const points = (n: number) => count(n, "ponto", "pontos");
export const places = (n: number) => count(n, "posição", "posições");
export const ordinal = (n: number) => `${n}º`;
/** Junta nomes: "Renan", "Renan e Bia", "Renan, Bia e Nando". */
export function join(list: string[]): string {
  return list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} e ${list[list.length - 1]}`;
}
/** Artigo de clube: "do Treze", "da Serra Branca". */
export const ofTeam = (name: string) => (name === "Serra Branca" ? `da ${name}` : `do ${name}`);
export const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0");
