/** Os efeitos que respondem ao toque. São desenhados por cima da página e somem sozinhos. */

/** Certo é verde em todos os jogos: o vermelho do Belo, aqui, parecia erro. */
export const RIGHT = "#2fb866";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface Spot {
  x: number;
  y: number;
}

export const centerOf = (el: Element): Spot => {
  const box = el.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};

/** Estoura papel picado a partir de um ponto da tela. */
export function burst({ x, y }: Spot, amount = 36, colors = [RIGHT, "#f4f2ef", "#e8352b"]) {
  if (calm()) return;
  const canvas = document.createElement("canvas");
  const dpr = Math.min(2, window.devicePixelRatio);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:70";
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  document.body.append(canvas);
  ctx.scale(dpr, dpr);
  const bits = Array.from({ length: amount }, (_, i) => {
    const angle = (i / amount) * Math.PI * 2 + Math.random() * 0.5;
    const speed = 160 + Math.random() * 420;
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 160,
      size: 5 + Math.random() * 7,
      spin: Math.random() * 6,
      turn: (Math.random() - 0.5) * 16,
      color: colors[i % colors.length],
      life: 0.55 + Math.random() * 0.45,
    };
  });
  const start = performance.now();
  let last = start;
  const step = (now: number) => {
    const dt = Math.min(0.04, (now - last) / 1000);
    const age = (now - start) / 1000;
    last = now;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const bit of bits) {
      if (age > bit.life) continue;
      bit.vy += 900 * dt;
      bit.vx *= 0.985;
      bit.x += bit.vx * dt;
      bit.y += bit.vy * dt;
      bit.spin += bit.turn * dt;
      const size = bit.size * Math.min(1, (bit.life - age) * 5);
      ctx.save();
      ctx.translate(bit.x, bit.y);
      ctx.rotate(bit.spin);
      ctx.fillStyle = bit.color;
      ctx.fillRect(-size / 2, -size / 2, size, size * 0.65);
      ctx.restore();
    }
    if (age < 1) requestAnimationFrame(step);
    else canvas.remove();
  };
  requestAnimationFrame(step);
}

/** "+30" que salta do ponto tocado e sobe. */
export function flyText({ x, y }: Spot, text: string, color = RIGHT) {
  const el = document.createElement("span");
  el.textContent = text;
  el.className = "display-title";
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = `position:fixed;top:${Math.max(150, y)}px;z-index:71;pointer-events:none;white-space:nowrap;font-size:2.25rem;color:${color};text-shadow:0 0 0.12em #000,0 0 0.12em #000`;
  document.body.append(el);
  // Cresce um quarto na entrada: a folga evita cortar na borda da tela.
  const room = el.offsetWidth * 0.63 + 8;
  el.style.left = `${Math.min(innerWidth - room, Math.max(room, x))}px`;
  const still = calm();
  el.animate(
    [
      { transform: `translate(-50%,-50%) scale(${still ? 1 : 0.3})`, opacity: 0 },
      { transform: `translate(-50%,-90%) scale(${still ? 1 : 1.25})`, opacity: 1, offset: 0.2 },
      { transform: "translate(-50%,-110%) scale(1)", opacity: 1, offset: 0.65 },
      { transform: `translate(-50%,${still ? "-110%" : "-230%"}) scale(1)`, opacity: 0 },
    ],
    { duration: 1100, easing: "ease-out" },
  ).onfinish = () => el.remove();
}

/** Leva a página até `el` logo abaixo do cabeçalho, se `until` não couber inteiro na tela. */
export function bringIntoView(el: Element | null, until: Element | null = el) {
  if (!el || !until) return;
  const top = el.getBoundingClientRect().top;
  if (top >= 70 && until.getBoundingClientRect().bottom <= innerHeight) return;
  window.scrollBy({ top: top - 82, behavior: calm() ? "auto" : "smooth" });
}

export function shake(el: Element | null, strength = 9) {
  if (!el || calm()) return;
  el.animate(
    [0, -1, 0.9, -0.7, 0.5, -0.25, 0].map((k) => ({ transform: `translateX(${k * strength}px)` })),
    { duration: 380 },
  );
}
