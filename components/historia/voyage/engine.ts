/** Move a torcida. WebGL puro: a placa de vídeo faz a conta de cada pessoa, 60 vezes por segundo. */
import { PEOPLE, type Cloud } from "./shapes";

/** Distância da câmera. */
const EYE = 4;
const MORPH = 1500;

const VERTEX = `
precision highp float;
attribute vec3 aFrom, aTo, aFromColor, aToColor;
attribute vec4 aLuck;
uniform mat3 uTurnFrom, uTurnTo;
uniform vec4 uPutFrom, uPutTo; // x, y, escala, tamanho do ponto
uniform vec3 uMouse; // x, y, força
uniform vec3 uWave; // x, y, idade
uniform vec2 uJump; // quanto pula: na cena de onde sai e na cena aonde vai
uniform float uMix, uTime, uAspect, uTall, uShake;
varying vec3 vColor;
varying float vFan;

void main() {
  float late = aLuck.x * 0.45;
  float t = clamp((uMix - late) / 0.55, 0.0, 1.0);
  t = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
  vec3 a = uTurnFrom * aFrom * uPutFrom.z + vec3(uPutFrom.xy, 0.0);
  vec3 b = uTurnTo * aTo * uPutTo.z + vec3(uPutTo.xy, 0.0);
  vec3 p = mix(a, b, t);

  // No caminho, cada um corre por uma curva sua.
  float run = sin(t * 3.14159) * 0.42 + uShake * 0.05;
  p += run * vec3(
    sin(aLuck.y * 6.283 + p.y * 2.4 + uTime * 0.7),
    cos(aLuck.z * 6.283 + p.x * 2.1 - uTime * 0.6),
    sin(aLuck.w * 6.283 + p.x * 1.7)) * (0.35 + aLuck.x);
  p += 0.0035 * vec3(sin(uTime * 1.3 + aLuck.y * 40.0), cos(uTime * 1.1 + aLuck.z * 40.0), 0.0);

  float near = EYE / (EYE - p.z);
  vec2 seen = p.xy * near;

  // O mouse abre caminho.
  vec2 away = seen - uMouse.xy;
  float close = exp(-dot(away, away) / 0.035) * uMouse.z;
  float jump = mix(uJump.x, uJump.y, t);
  p.xy += normalize(away + 0.0001) * close * 0.11 * (1.0 - jump);
  p.z += close * (0.22 + aLuck.w * 0.3) * (1.0 - jump);

  // Quem está na arquibancada pula; perto do mouse, pula mais alto.
  p.y += jump * abs(sin(uTime * (3.4 + aLuck.w) + aLuck.y * 6.283)) * (0.012 + close * 0.12);

  // A ola sai de onde a pessoa clicou.
  float ring = distance(seen, uWave.xy) - uWave.z * 2.3;
  float wave = exp(-ring * ring / 0.02) * max(0.0, 1.0 - uWave.z / 1.5);
  p.z += wave * 0.45;
  p.y += wave * 0.09;

  float w = EYE - p.z;
  vColor = mix(aFromColor, aToColor, t) * (0.9 + 0.16 * clamp(p.z, -1.0, 1.0)) + wave * 0.25;
  vFan = jump;
  float size = mix(uPutFrom.w, uPutTo.w, t) * (0.75 + aLuck.w * 0.5);
  gl_Position = vec4(p.x * EYE / uAspect, p.y * EYE, (w * 1.0303 - 0.203), w);
  gl_PointSize = max(1.0, size * uTall * 0.5 * EYE / w);
}`.replaceAll("EYE", EYE.toFixed(1));

const PIXEL = `
precision mediump float;
varying vec3 vColor;
varying float vFan;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  // Na arquibancada o ponto vira gente: cabeça e ombros.
  float fan = min(length(c - vec2(0.0, -0.24)) - 0.2, length((c - vec2(0.0, 0.5)) * vec2(1.0, 0.86)) - 0.42);
  float dot = length(c) - 0.5;
  if (mix(dot, fan, step(0.5, vFan)) > 0.0) discard;
  gl_FragColor = vec4(vColor, 1.0);
}`;

export interface Pose {
  /** Em que parte da tela fica o desenho: -1 esquerda, 0 meio, 1 direita. */
  side: number;
  y?: number;
  scale: number;
  dot: number;
  tilt?: number;
  /** Voltas por segundo; sem isso, só balança. */
  spin?: number;
  sway?: number;
  jump?: number;
  /** A pessoa pode girar. */
  still?: boolean;
}

interface Scene {
  cloud: Cloud;
  pose: Pose;
  at: WebGLBuffer;
  color: WebGLBuffer;
  yaw: number;
}

type Mat = Float32Array;
function turn(yaw: number, pitch: number): Mat {
  const [cy, sy, cx, sx] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  // Por coluna: primeiro gira no eixo de pé, depois inclina.
  return new Float32Array([cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]);
}
const STILL: Mat = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);

export class Engine {
  private gl: WebGLRenderingContext;
  private spots: Record<string, WebGLUniformLocation | null> = {};
  private attrs: Record<string, number> = {};
  private from: Scene;
  private to: Scene;
  private baked = true;
  private luck = new Float32Array(PEOPLE * 4);
  private scratch: Scene;
  private startedAt = -1e9;
  private mouse = { x: 9, y: 9, toX: 9, toY: 9, force: 0, toForce: 0 };
  private wave = { x: 0, y: 0, at: -1e9 };
  private drag = { yaw: 0, pitch: 0, vYaw: 0, held: false };
  private shake = 0;
  private frame = 0;
  private last = 0;
  private clock = 0;
  private aspect = 1;
  private tall = 1;
  private running = false;
  private matrix: Mat = STILL;
  private watch: ResizeObserver;

  constructor(
    private canvas: HTMLCanvasElement,
    private calm: boolean,
  ) {
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("Sem WebGL");
    this.gl = gl;
    const program = gl.createProgram()!;
    for (const [kind, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, PIXEL]] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "Falha no desenho");
    gl.useProgram(program);
    for (const name of ["uTurnFrom", "uTurnTo", "uPutFrom", "uPutTo", "uMouse", "uWave", "uJump", "uMix", "uTime", "uAspect", "uTall", "uShake"])
      this.spots[name] = gl.getUniformLocation(program, name);
    for (const name of ["aFrom", "aTo", "aFromColor", "aToColor", "aLuck"]) {
      this.attrs[name] = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(this.attrs[name]);
    }
    for (let i = 0; i < this.luck.length; i++) this.luck[i] = Math.random();
    const luck = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, luck);
    gl.bufferData(gl.ARRAY_BUFFER, this.luck, gl.STATIC_DRAW);
    gl.vertexAttribPointer(this.attrs.aLuck, 4, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST);

    // No começo a torcida está espalhada, e corre para formar o primeiro desenho.
    const start: Cloud = { at: new Float32Array(PEOPLE * 3), color: new Uint8Array(PEOPLE * 3) };
    for (let i = 0; i < PEOPLE; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.2 + Math.random() * 2.4;
      start.at.set([Math.cos(a) * r, Math.sin(a) * r, -3 + Math.random() * 5], i * 3);
      start.color.set(i % 3 ? [244, 242, 239] : [232, 53, 43], i * 3);
    }
    this.scratch = this.scene(start, { side: 0, scale: 1, dot: 0.008 });
    this.from = this.to = this.scratch;
    this.bind();
    this.watch = new ResizeObserver(() => this.resize());
    this.watch.observe(canvas);
    this.resize();
  }

  /** Guarda um desenho na placa de vídeo. */
  scene(cloud: Cloud, pose: Pose): Scene {
    const { gl } = this;
    const [at, color] = [gl.createBuffer()!, gl.createBuffer()!];
    gl.bindBuffer(gl.ARRAY_BUFFER, at);
    gl.bufferData(gl.ARRAY_BUFFER, cloud.at, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, color);
    gl.bufferData(gl.ARRAY_BUFFER, cloud.color, gl.DYNAMIC_DRAW);
    return { cloud, pose, at, color, yaw: 0 };
  }

  private bind() {
    const { gl, attrs, from, to } = this;
    const read = (buffer: WebGLBuffer, attr: number, type: number, normal: boolean) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.vertexAttribPointer(attr, 3, type, normal, 0, 0);
    };
    read(from.at, attrs.aFrom, gl.FLOAT, false);
    read(to.at, attrs.aTo, gl.FLOAT, false);
    read(from.color, attrs.aFromColor, gl.UNSIGNED_BYTE, true);
    read(to.color, attrs.aToColor, gl.UNSIGNED_BYTE, true);
  }

  private mixAt = (now: number) => (this.calm ? 1 : Math.min(1, (now - this.startedAt) / MORPH));
  private put = ({ pose }: Scene): [number, number, number, number] => {
    const fit = Math.min(1, this.aspect / 1.75);
    return [pose.side * this.aspect * 0.42, pose.y ?? 0.1, pose.scale * fit, pose.dot];
  };

  /** Manda a torcida formar outro desenho, de onde quer que ela esteja. */
  show(next: Scene) {
    if (next === this.to) return;
    const now = performance.now();
    const mix = this.mixAt(now);
    if (mix < 1) this.bake(mix);
    else {
      this.from = this.to;
      this.baked = false;
      this.from.yaw += this.drag.yaw;
    }
    this.to = next;
    next.yaw = 0;
    this.drag = { yaw: 0, pitch: 0, vYaw: 0, held: false };
    this.startedAt = now;
    this.bind();
  }

  /** No meio de uma corrida: fotografa onde cada um está, e a próxima corrida sai daí. */
  private bake(mix: number) {
    const { from, to, scratch, luck, gl } = this;
    const a = this.place(from, this.baked && from === scratch);
    const b = this.place(to, false);
    const at = new Float32Array(PEOPLE * 3);
    const color = new Uint8Array(PEOPLE * 3);
    for (let i = 0; i < PEOPLE; i++) {
      const l = i * 4;
      let t = Math.min(1, Math.max(0, (mix - luck[l] * 0.45) / 0.55));
      t = t * t * t * (t * (t * 6 - 15) + 10);
      const q = b(i);
      const p = a(i).map((v, k) => v + (q[k] - v) * t);
      const run = Math.sin(t * Math.PI) * 0.42 * (0.35 + luck[l]);
      const [x, y] = p;
      at[i * 3] = x + run * Math.sin(luck[l + 1] * 6.283 + y * 2.4 + this.clock * 0.7);
      at[i * 3 + 1] = y + run * Math.cos(luck[l + 2] * 6.283 + x * 2.1 - this.clock * 0.6);
      at[i * 3 + 2] = p[2] + run * Math.sin(luck[l + 3] * 6.283 + x * 1.7);
      for (let k = i * 3; k < i * 3 + 3; k++) color[k] = from.cloud.color[k] + (to.cloud.color[k] - from.cloud.color[k]) * t;
    }
    scratch.cloud = { at, color };
    scratch.pose = { ...to.pose, side: 0, y: 0, scale: 1 };
    gl.bindBuffer(gl.ARRAY_BUFFER, scratch.at);
    gl.bufferData(gl.ARRAY_BUFFER, at, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, scratch.color);
    gl.bufferData(gl.ARRAY_BUFFER, color, gl.DYNAMIC_DRAW);
    this.from = scratch;
    this.baked = true;
  }

  private place(scene: Scene, raw: boolean) {
    const { at } = scene.cloud;
    if (raw) return (i: number) => [at[i * 3], at[i * 3 + 1], at[i * 3 + 2]];
    const m = this.rotation(scene);
    const [x, y, s] = this.put(scene);
    return (i: number) => {
      const [a, b, c] = [at[i * 3] * s, at[i * 3 + 1] * s, at[i * 3 + 2] * s];
      return [m[0] * a + m[3] * b + m[6] * c + x, m[1] * a + m[4] * b + m[7] * c + y, m[2] * a + m[5] * b + m[8] * c];
    };
  }

  private rotation(scene: Scene): Mat {
    const { pose } = scene;
    const live = scene === this.to;
    const look = pose.still ? 0.35 : 1;
    const held = this.mouse.force;
    const yaw = scene.yaw + (live ? this.drag.yaw : 0) + Math.sin(this.clock * 0.55) * (pose.sway ?? 0) + this.mouse.x * 0.12 * held * look;
    return turn(yaw, (pose.tilt ?? 0) + (live ? this.drag.pitch : 0) - this.mouse.y * 0.1 * held * look);
  }

  /* ----------------------------------- a mão da pessoa ----------------------------------- */

  /** Da tela para o espaço da torcida. */
  private spot(x: number, y: number) {
    const box = this.canvas.getBoundingClientRect();
    return { x: (((x - box.left) / box.width) * 2 - 1) * this.aspect, y: 1 - ((y - box.top) / box.height) * 2 };
  }

  point(x: number, y: number) {
    const at = this.spot(x, y);
    if (this.mouse.toForce === 0) Object.assign(this.mouse, { x: at.x, y: at.y });
    Object.assign(this.mouse, { toX: at.x, toY: at.y, toForce: 1 });
  }
  leave() {
    this.mouse.toForce = 0;
    this.drag.held = false;
  }
  hold(held: boolean) {
    this.drag.held = held;
  }
  spin(dx: number, dy: number) {
    if (this.to.pose.jump || this.to.pose.still) return;
    this.drag.yaw += dx * 0.007;
    this.drag.vYaw = dx * 0.007;
    this.drag.pitch = Math.max(-0.7, Math.min(0.9, this.drag.pitch + dy * 0.004));
  }
  ola(x: number, y: number) {
    this.wave = { ...this.spot(x, y), at: performance.now() };
  }
  /** A rolagem da página sacode a torcida. */
  rush(amount: number) {
    if (!this.calm) this.shake = Math.min(1, this.shake + amount);
  }

  /** Pinta de vermelho quem está perto do mouse. Devolve quanto da estrela já foi pintado. */
  brush(x: number, y: number, size: number): number {
    const { cloud, color } = this.to;
    if (!cloud.paint) return 0;
    const at = this.spot(x, y);
    const where = this.place(this.to, false);
    let [done, all, changed] = [0, 0, false];
    for (let i = 0; i < PEOPLE; i++) {
      if (!cloud.paint[i]) continue;
      all++;
      if (cloud.paint[i] === 1) {
        const [px, py, pz] = where(i);
        const near = EYE / (EYE - pz);
        if (Math.hypot(px * near - at.x, py * near - at.y) > size) continue;
        cloud.paint[i] = 2;
        changed = true;
        const light = cloud.color[i * 3] / 244;
        cloud.color.set([232 * light, 53 * light, 43 * light], i * 3);
      }
      done++;
    }
    if (changed) {
      const { gl } = this;
      gl.bindBuffer(gl.ARRAY_BUFFER, color);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, cloud.color);
    }
    return all ? done / all : 0;
  }

  /* --------------------------------------- o filme --------------------------------------- */

  private resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.aspect = w / h;
    this.tall = this.canvas.height;
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    if (!this.running) this.draw(performance.now());
  }

  play(on: boolean) {
    if (on === this.running) return;
    this.running = on;
    cancelAnimationFrame(this.frame);
    if (on) {
      this.last = performance.now();
      const step = (now: number) => {
        this.draw(now);
        this.frame = requestAnimationFrame(step);
      };
      this.frame = requestAnimationFrame(step);
    }
  }

  private draw(now: number) {
    const { gl, spots, mouse, drag } = this;
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    if (!this.calm) this.clock += dt;
    const ease = 1 - Math.exp(-dt * 11);
    mouse.x += (mouse.toX - mouse.x) * ease;
    mouse.y += (mouse.toY - mouse.y) * ease;
    mouse.force += (mouse.toForce - mouse.force) * ease * 0.6;
    this.shake *= Math.exp(-dt * 3.5);
    if (!drag.held) {
      drag.yaw += drag.vYaw;
      drag.vYaw *= Math.exp(-dt * 2.6);
      // Peça que só balança volta a olhar para a frente.
      if (!this.to.pose.spin) drag.yaw *= Math.exp(-dt * 0.9);
      drag.pitch *= Math.exp(-dt * 1.1);
    }
    const mix = this.mixAt(now);
    if (!this.calm) for (const scene of new Set([this.from, this.to])) if (scene.pose.spin && !(scene === this.to && drag.held)) scene.yaw += scene.pose.spin * dt * Math.PI * 2;

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const raw = this.baked && this.from === this.scratch;
    this.matrix = this.rotation(this.to);
    gl.uniformMatrix3fv(spots.uTurnFrom, false, raw ? STILL : this.rotation(this.from));
    gl.uniformMatrix3fv(spots.uTurnTo, false, this.matrix);
    gl.uniform4fv(spots.uPutFrom, raw ? [0, 0, 1, this.from.pose.dot] : this.put(this.from));
    gl.uniform4fv(spots.uPutTo, this.put(this.to));
    gl.uniform3f(spots.uMouse, mouse.x, mouse.y, this.calm ? 0 : mouse.force);
    gl.uniform3f(spots.uWave, this.wave.x, this.wave.y, this.calm ? 9 : Math.min(9, (now - this.wave.at) / 1000));
    gl.uniform2f(spots.uJump, this.from.pose.jump ?? 0, this.to.pose.jump ?? 0);
    gl.uniform1f(spots.uMix, mix);
    gl.uniform1f(spots.uTime, this.clock);
    gl.uniform1f(spots.uAspect, this.aspect);
    gl.uniform1f(spots.uTall, this.tall);
    gl.uniform1f(spots.uShake, this.shake);
    gl.drawArrays(gl.POINTS, 0, PEOPLE);
  }

  end() {
    this.play(false);
    this.watch.disconnect();
  }
}

export type { Scene };
