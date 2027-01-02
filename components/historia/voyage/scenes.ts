/** O que a torcida desenha em cada parada. Fica separado da tela para só baixar no computador. */
import { MOMENTS } from "@/lib/historia/data";
import { Engine, type Scene } from "./engine";
import { STOPS } from "./plan";
import { INK, crest, crowd, cups, letters, podium, score, shield, shirt, stadium, type Cloud } from "./shapes";

const { WHITE, RED, COAL } = INK;
const SHOUTS = [["GOL!"], ["FOI", "LINDO!"], ["FOI", "BELO!"], ["BELO!", "BELO!", "BELO!"]];

async function draw(year: number | null, step: number, aspect: number): Promise<Cloud> {
  const games = MOMENTS.flatMap((m) => (m.year === year && m.art.kind === "score" ? m.art.games : []));
  if (games.length) {
    const game = games[step % games.length];
    return score(game.home, game.away, year === 2013);
  }
  switch (year) {
    case null:
      return crest("/escudo-600.png");
    case 1931:
      return shirt("1931", true);
    case 1932:
      return cups([{ x: 0, y: 0, z: 0, size: 1.08 }], [WHITE, RED]);
    case 1936:
      // Três seguidos: o primeiro na frente.
      return cups([{ x: 0, y: -0.08, z: 0.35, size: 0.86, color: RED }, { x: -0.72, y: 0.06, z: -0.25, size: 0.66 }, { x: 0.72, y: 0.06, z: -0.25, size: 0.66 }], [WHITE, RED]);
    case 1937:
      return shirt("1937", false);
    case 1944:
      return shirt("1944", true);
    case 1955:
      return letters(SHOUTS[step % SHOUTS.length].map((text, i) => ({ text, color: i % 2 || step % SHOUTS.length === 3 ? COAL : WHITE })), [WHITE, COAL]);
    case 1970:
      // Quinze taças, em três degraus. As três da frente são as do tri.
      return cups(
        Array.from({ length: 15 }, (_, i) => {
          const row = Math.floor(i / 5);
          return { x: ((i % 5) - 2) * 0.43, y: -0.52 + row * 0.5, z: 0.5 - row * 0.45, size: 0.25, color: i > 0 && i < 4 ? RED : undefined };
        }),
        [WHITE, RED],
      );
    case 1973:
      return shield();
    case 1975:
      return stadium();
    case 1998:
      return crowd(aspect);
    case 2003:
      return podium();
    case 2019:
      return letters([{ text: "2017", color: WHITE }, { text: "2018", color: WHITE }, { text: "2019", color: RED }], [WHITE, RED], 1.9, 0.16);
    default:
      return cups([{ x: 0, y: 0, z: 0, size: 1.08, color: WHITE }], [WHITE, COAL]);
  }
}

/** Abre o palco: devolve quem manda a torcida formar cada desenho. */
export function openStage(canvas: HTMLCanvasElement, calm: boolean) {
  const engine = new Engine(canvas, calm);
  const ready = new Map<string, Promise<Scene>>();
  let wanted = "";

  function scene(stop: number, asked: number): Promise<Scene> {
    // A estrela pintada é o mesmo desenho: trocar por outro apagaria a pintura.
    const step = STOPS[stop].verb === "pintar" ? 0 : asked;
    const key = `${stop}:${step}`;
    const made = ready.get(key);
    if (made) return made;
    const { moment, pose } = STOPS[stop];
    const next = draw(moment?.year ?? null, step, canvas.clientWidth / canvas.clientHeight).then((cloud) => engine.scene(cloud, pose));
    ready.set(key, next);
    return next;
  }

  const later = window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 300));
  return {
    engine,
    async go(stop: number, step: number) {
      const key = (wanted = `${stop}:${step}`);
      if (document.fonts) await document.fonts.load(`900 100px ${getComputedStyle(document.documentElement).getPropertyValue("--font-archivo")}`).catch(() => null);
      const next = await scene(stop, step).catch(() => null);
      // Se a pessoa já passou para outra parada, esta não entra.
      if (!next || wanted !== key) return;
      engine.show(next);
      later(() => {
        if (STOPS[stop + 1]) void scene(stop + 1, 0);
        if (STOPS[stop].action && STOPS[stop].verb !== "pintar") void scene(stop, step + 1);
      });
    },
  };
}

export type Stage = ReturnType<typeof openStage>;
