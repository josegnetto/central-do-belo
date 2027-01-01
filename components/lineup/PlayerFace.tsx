import { FallbackImage } from "@/components/ui/FallbackImage";
import { shirtText } from "@/lib/football/lineup";

/**
 * O que vai dentro do círculo do jogador: a foto ou, sem ela, a camisa (ou as
 * iniciais). O círculo é de quem usa.
 */
export function PlayerFace({ player, px }: { player: { name: string; number: number; photo?: string }; px: number }) {
  const text = shirtText(player);
  if (!player.photo) return text;
  return <FallbackImage src={player.photo} px={px} className="h-full w-full rounded-full object-cover" fallback={text} />;
}
