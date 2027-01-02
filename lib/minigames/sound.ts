import { load } from "@/lib/minigames/store";

/**
 * Os sons dos minigames, feitos na hora pelo navegador: nenhum arquivo para baixar.
 * Só tocam depois de um toque da pessoa, e o botão de som desliga todos.
 */

let context: AudioContext | null = null;

function audio(): AudioContext | null {
  if (load("som")?.off) return null;
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume();
    return context;
  } catch {
    return null;
  }
}

function note(ctx: AudioContext, from: number, at: number, length: number, options: { to?: number; type?: OscillatorType; volume?: number } = {}) {
  const { to = from, type = "triangle", volume = 0.14 } = options;
  const start = ctx.currentTime + at;
  const wave = ctx.createOscillator();
  const gain = ctx.createGain();
  wave.type = type;
  wave.frequency.setValueAtTime(from, start);
  wave.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  wave.connect(gain).connect(ctx.destination);
  wave.start(start);
  wave.stop(start + length);
}

/** A torcida: chiado filtrado que cresce e some. */
function crowd(ctx: AudioContext, length: number, volume: number) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 900;
  filter.Q.value = 0.6;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 0.12);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + length);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
}

/** Escala que só sobe: cada acerto seguido soa mais alto que o anterior. */
const STEPS = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const pitch = (step: number) => 440 * 2 ** (STEPS[Math.min(step, STEPS.length - 1)] / 12);

export const sound = {
  /** `streak`: quantos acertos seguidos já vieram antes deste. */
  right(streak = 0) {
    const ctx = audio();
    if (!ctx) return;
    note(ctx, pitch(streak), 0, 0.16);
    note(ctx, pitch(streak + 2), 0.09, 0.3);
  },
  wrong() {
    const ctx = audio();
    if (!ctx) return;
    note(ctx, 220, 0, 0.18, { to: 150, type: "sawtooth", volume: 0.07 });
    note(ctx, 160, 0.14, 0.32, { to: 80, type: "sawtooth", volume: 0.07 });
  },
  /** O número subindo; `level` vai de 0 a 1. */
  tick(level: number) {
    const ctx = audio();
    if (ctx) note(ctx, 300 + level * 500, 0, 0.05, { type: "square", volume: 0.025 });
  },
  kick() {
    const ctx = audio();
    if (ctx) note(ctx, 190, 0, 0.16, { to: 45, type: "sine", volume: 0.5 });
  },
  goal(streak = 0) {
    const ctx = audio();
    if (!ctx) return;
    crowd(ctx, 1.5, 0.3);
    note(ctx, pitch(streak + 1), 0.05, 0.2, { volume: 0.1 });
    note(ctx, pitch(streak + 3), 0.16, 0.35, { volume: 0.1 });
  },
  win() {
    const ctx = audio();
    if (!ctx) return;
    crowd(ctx, 2, 0.22);
    [0, 2, 4, 5].forEach((step, i) => note(ctx, pitch(step), i * 0.11, i === 3 ? 0.6 : 0.2));
  },
};
