/** Sem acento e minúsculo, letra por letra: o texto continua do mesmo tamanho, e a posição de cada trecho também. */
const fold = (text: string) =>
  text
    .split("")
    .map((letter) => letter.normalize("NFD")[0].toLowerCase()[0])
    .join("");

/** A busca do banco acha a palavra flexionada ("jogador" para "jogadores"): nas longas, o fim não conta. */
const stem = (word: string) => (word.length >= 7 ? word.slice(0, -2) : word);

/** Marca no texto as palavras procuradas, com ou sem acento. */
export function Highlight({ text, query }: { text: string; query: string }) {
  const words = fold(query).match(/[a-z0-9]{2,}/g);
  if (!words) return text;

  const found = [...fold(text).matchAll(new RegExp(`\\b(?:${words.map(stem).join("|")})[a-z0-9]*`, "g"))];
  if (found.length === 0) return text;

  let from = 0;
  const pieces: React.ReactNode[] = [];
  for (const { index, 0: hit } of found) {
    pieces.push(text.slice(from, index));
    from = index + hit.length;
    pieces.push(
      <mark key={index} className="bg-accent-soft px-0.5 text-inherit">
        {text.slice(index, from)}
      </mark>,
    );
  }
  pieces.push(text.slice(from));
  return pieces;
}
