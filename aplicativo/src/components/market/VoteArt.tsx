import { PlayerArt } from "@/components/brand/PlayerArt";
import type { MarketVote } from "@/lib/types";
import { colors } from "@/theme/colors";

/**
 * O jogador veste a camisa do lado em que você votou: a do Belo se ele vem (ou
 * fica), a clara se ele vai jogar em outro lugar.
 */
export function VoteArt({ vote, answer, width, onRed }: { vote: MarketVote; answer: boolean | undefined; width: number; onRed?: boolean }) {
  const inBelo = answer === undefined ? vote.way === "sai" : vote.way === "chega" ? answer : !answer;
  const belo = onRed
    ? { shirt: colors.ink, collar: colors.red, ink: "#ffffff", star: true }
    : { shirt: colors.red, collar: colors.ink, ink: "#ffffff" };
  const other = { shirt: colors.light, collar: "#c9c9ce", ink: "#17171a" };
  return <PlayerArt width={width} name={vote.last} number={vote.shirt} skin={vote.skin} hair={vote.hair} {...(inBelo ? belo : other)} />;
}
