import { FRIENDS, NEAR_AFTER, NEAR_BEFORE, NEAR_NEWCOMER, PODIUM_BEFORE, SAMPLE_FAN } from "@/lib/data";

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 15;
export const NAME_MAX = 24;

/** Minúsculas, números, ponto e sublinhado. Acento vira a letra sem acento. */
export const cleanUsername = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, "")
    .replace(/^[._]+/, "")
    .slice(0, USERNAME_MAX);

/** Letras de qualquer idioma, espaço, ponto, hífen e apóstrofo. */
export const cleanName = (text: string) =>
  text
    .replace(/[^\p{L}\p{M} .'’-]/gu, "")
    .replace(/\s+/g, " ")
    .trimStart()
    .slice(0, NAME_MAX);

/** Nomes que já são de alguém na torcida de exemplo. Com o servidor, a resposta vem dele. */
const TAKEN = new Set([...FRIENDS, ...NEAR_BEFORE, ...NEAR_AFTER, ...NEAR_NEWCOMER, ...PODIUM_BEFORE, SAMPLE_FAN].map((fan) => cleanUsername(fan.name)));

export type UsernameState = "vazio" | "curto" | "ocupado" | "livre" | "seu";
/** `mine` é o nome que a pessoa já usa: continua valendo para ela. */
export function checkUsername(username: string, mine?: string): UsernameState {
  if (!username) return "vazio";
  if (username === mine) return "seu";
  if (username.length < USERNAME_MIN) return "curto";
  if (TAKEN.has(username)) return "ocupado";
  return "livre";
}

/** Ideias livres a partir do nome, da mais simples para a mais enfeitada. */
export function suggestUsernames(name: string, mine?: string): string[] {
  const [first = "", ...rest] = name.trim().split(/\s+/).map(cleanUsername).filter(Boolean);
  const last = rest.at(-1) ?? "";
  const base = first || "torcida";
  const ideas = [last && first + last, last && `${first}.${last}`, first, `${base}.belo`, `${base}1931`, `${base}_bfc`];
  const free = ideas.map((idea) => cleanUsername(idea || "")).filter((idea) => checkUsername(idea, mine) === "livre");
  return [...new Set(free)].slice(0, 3);
}
