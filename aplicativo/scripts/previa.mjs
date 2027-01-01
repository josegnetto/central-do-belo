/**
 * Monta a versão que abre no navegador por um link só: funciona em qualquer
 * pasta, sem servidor próprio e sem mexer no endereço da página.
 *
 * Uso: npm run previa    O resultado fica em dist/previa.
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = "dist/previa";
rmSync(OUT, { recursive: true, force: true });
execFileSync("npx", ["expo", "export", "--platform", "web", "--output-dir", OUT], { stdio: "inherit" });

const dir = join(OUT, "js");
renameSync(join(OUT, "_expo/static/js/web"), dir);
rmSync(join(OUT, "_expo"), { recursive: true });
// Nome começando com sublinhado ou sinal de mais não passa em toda hospedagem.
const safe = (name) => name.replace(/^[_+]+/, "");
const script = (_, name) => `./js/${safe(name)}`;
/**
 * Os dois lugares em que o Expo Router lê o endereço da página: ao abrir e ao
 * voltar. Aqui eles leem o caminho guardado pelo app (ver `__caminho` no index).
 */
const ROUTER = [
  { from: /(\{pathname:\w+,search:\w+,hash:\w+\}=)window\.location(;return\{id:)/g, to: "$1window.__caminho$2", found: 0 },
  { from: /new URL\(window\.location\.href\)(:void 0)/g, to: "new URL(window.__caminho.href)$1", found: 0 },
];
for (const name of readdirSync(dir)) {
  let code = readFileSync(join(dir, name), "utf8")
    .replace(/(?<=")\/_expo\/static\/js\/web\/([^"]+)(?=")/g, script)
    .replaceAll('"/assets/', '"./assets/');
  for (const place of ROUTER) {
    place.found += code.match(place.from)?.length ?? 0;
    code = code.replace(place.from, place.to);
  }
  writeFileSync(join(dir, name), code);
  if (safe(name) !== name) renameSync(join(dir, name), join(dir, safe(name)));
}
if (ROUTER.some((place) => place.found !== 1)) {
  throw new Error("O Expo Router mudou o jeito de ler o endereço. Ajuste a lista ROUTER deste arquivo.");
}
const exported = readFileSync(join(OUT, "index.html"), "utf8");
const scripts = [...exported.matchAll(/<script src="\/_expo\/static\/js\/web\/([^"]+)"/g)].map((m) => script(...m));
if (scripts.length === 0) throw new Error("Não achei os scripts no index.html exportado.");
rmSync(join(OUT, "metadata.json"), { force: true });
rmSync(join(OUT, "favicon.ico"), { force: true });
// Desenhos das telas prontas do Expo Router, que este app não usa.
rmSync(join(OUT, "assets/node_modules"), { recursive: true, force: true });

const FACETS = ["M50,55 L39,39 L50,5 L61,39 Z", "M50,55 L61,39 L98,39 L68,60 Z", "M50,55 L68,60 L79,95 L50,74 Z", "M50,55 L50,74 L21,95 L32,60 Z", "M50,55 L32,60 L2,39 L39,39 Z"];
const DARK = ["#2c2c30", "#262629", "#1e1e21", "#18181a", "#1b1b1e"];

writeFileSync(
  join(OUT, "index.html"),
  `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Central do Belo, o app</title>
<meta name="claude:search" content="Versão de teste do aplicativo Central do Belo, para torcedores do Botafogo-PB. A pessoa joga um aquecimento de um minuto, dá palpites, monta o time, acompanha um jogo ao vivo simulado e vê o seu lugar no ranking da torcida. Tem fundo preto, cartões vermelhos e letras grandes e estreitas. Outros nomes: app de palpites, bolão, fantasy de futebol.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#000000">
${scripts.map((src) => `<link rel="preload" as="script" href="${src}">`).join("\n")}
<style>
html, body { height: 100%; margin: 0; background: #000; }
body { overflow: hidden; }
#root { display: flex; height: 100%; position: relative; z-index: 1; }
#abrindo { position: fixed; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
#abrindo svg { width: min(150px, 20vh); height: min(150px, 20vh); animation: respira 1.6s ease-in-out infinite alternate; }
#abrindo p { position: absolute; bottom: 48px; margin: 0; padding: 0 24px; text-align: center; color: #a0a0a7; font: 500 15px/1.4 Inter, -apple-system, system-ui, sans-serif; }
@keyframes respira { to { opacity: 0.55; } }
@media (prefers-reduced-motion: reduce) { #abrindo svg { animation: none; } }
</style>
</head>
<body>
<div id="abrindo" role="status">
<svg viewBox="0 0 100 100" aria-hidden="true">${FACETS.map((d, i) => `<path d="${d}" fill="${DARK[i]}"/>`).join("")}</svg>
<p>Abrindo o app…</p>
</div>
<div id="root"></div>
<noscript>Ligue o JavaScript para abrir o app.</noscript>
<script>
{
  const KEY = "cdb:v1";
  const root = document.getElementById("root");
  const waiting = document.getElementById("abrindo");

  // A memória do navegador pode estar bloqueada: aí ela vive só enquanto a página está aberta.
  let blocked = false;
  try { window.localStorage.getItem(KEY); } catch { blocked = true; }
  if (blocked) {
    const kept = new Map();
    Object.defineProperty(window, "localStorage", { configurable: true, value: {
      getItem: (k) => kept.get(String(k)) ?? null, setItem: (k, v) => { kept.set(String(k), String(v)); }, removeItem: (k) => { kept.delete(String(k)); },
      clear: () => kept.clear(), key: (i) => [...kept.keys()][i] ?? null, get length() { return kept.size; },
    } });
  }

  // O endereço da página fica como está. O caminho de cada tela fica guardado aqui,
  // para o gesto de voltar do celular achar a tela anterior.
  const paths = new Map();
  const path = () => new URL(paths.get(history.state?.id) ?? "/", "https://app.local");
  window.__caminho = { get pathname() { return path().pathname; }, get search() { return path().search; }, get hash() { return path().hash; }, get href() { return path().href; } };
  for (const name of ["pushState", "replaceState"]) {
    const original = history[name].bind(history);
    history[name] = (state, _, url) => {
      if (state?.id && url != null) paths.set(state.id, String(url));
      try { original(state, ""); } catch { /* sem histórico, o app segue */ }
    };
  }

  new MutationObserver((_, watcher) => {
    if (!root.querySelector("svg, img")) return;
    waiting.remove();
    watcher.disconnect();
  }).observe(root, { childList: true, subtree: true });

  let started = false;
  const start = (kept) => {
    if (started) return;
    started = true;
    if (kept && kept.saved) try { localStorage.setItem(KEY, kept.saved); } catch { /* segue sem */ }
    for (const src of ${JSON.stringify(scripts)}) {
      const tag = document.createElement("script");
      tag.src = src;
      tag.async = false;
      tag.onerror = () => { waiting.querySelector("p").textContent = "Não deu para abrir. Confira a internet e recarregue a página."; };
      document.body.append(tag);
    }
  };
  const hot = window.claude?.hot;
  hot?.snapshot(() => ({ saved: localStorage.getItem(KEY) }));
  if (hot?.ready) { hot.ready(start); setTimeout(start, 1500); } else start(hot?.data);
}
</script>
</body>
</html>
`,
);
console.log(`\nPronto: ${OUT}/index.html`);
