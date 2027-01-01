import { Fragment } from "react";

/**
 * Cada palavra inteira numa linha: "Botafogo-PB" não pode quebrar no hífen. O
 * espaço fica fora do trecho sem quebra, senão "Nacional de Patos" não quebraria
 * em lugar nenhum e passaria por cima do placar.
 */
export function WholeWords({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 ? " " : null}
      <span className="whitespace-nowrap">{word}</span>
    </Fragment>
  ));
}
