// Relatório semanal do site: lê a Cloudflare e o banco e desenha uma página de gráficos (PNG).
// Uso: node scripts/relatorio-semanal.mjs [pasta de saída]   (precisa do Playwright)
// A chave da Cloudflare (somente leitura) é posta pela rede do ambiente; nada é gravado aqui.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const SITE = "https://centraldobelo.com.br";
const ZONE = "6ff824d11edaf02774cdb0f1b7f852c8";
const ACCOUNT = "012c3abfcd4fa052d88694bafbd2f349";
const OUT = resolve(process.argv[2] ?? "relatorio");

const curl = (...args) => execFileSync("curl", ["-sSm", "40", ...args], { encoding: "utf8", maxBuffer: 2e7 });

function graphql(query) {
  const auth = process.env.CLOUDFLARE_API_TOKEN ? ["-H", `Authorization: Bearer ${process.env.CLOUDFLARE_API_TOKEN}`] : [];
  const body = JSON.parse(
    curl("https://api.cloudflare.com/client/v4/graphql", ...auth, "-H", "Content-Type: application/json", "--data-binary", JSON.stringify({ query })),
  );
  if (body.errors?.length) throw new Error(`Cloudflare: ${body.errors.map((e) => e.message).join("; ")}`);
  return body.data.viewer;
}

/* ------------------------------- Período ------------------------------- */

// Sete dias fechados (até ontem, em UTC) contra os sete anteriores.
const DAY = 86_400_000;
const today = Date.parse(new Date().toISOString().slice(0, 10));
const iso = (ms) => new Date(ms).toISOString();
const week = { from: today - 7 * DAY, to: today };
const before = { from: today - 14 * DAY, to: today - 7 * DAY };
const span = (p) => `datetime_geq:"${iso(p.from)}",datetime_lt:"${iso(p.to)}"`;

/* ------------------------------ Consultas ------------------------------ */

const account = (dataset, filter, body, extra = "limit:10,orderBy:[count_DESC]") =>
  graphql(`{viewer{accounts(filter:{accountTag:"${ACCOUNT}"}){x:${dataset}(${extra},filter:{${filter}}){${body}}}}}`).accounts[0].x;

// O navegador dos nossos testes automáticos não conta como visitante.
const visitors = (p) => `${span(p)},userAgentBrowser_neq:"ChromeHeadless",requestPath_notlike:"/admin%"`;
const pageloads = (p, dimension) =>
  account("rumPageloadEventsAdaptiveGroups", visitors(p), `count sum{visits}${dimension ? ` dimensions{${dimension}}` : ""}`, dimension === "date" ? "limit:10,orderBy:[date_ASC]" : "limit:12,orderBy:[count_DESC]");

const total = (p) => {
  const [row] = pageloads(p);
  return { visits: row?.sum.visits ?? 0, views: row?.count ?? 0 };
};
const daily = (p) => {
  const rows = new Map(pageloads(p, "date").map((r) => [r.dimensions.date, r.sum.visits]));
  return Array.from({ length: 7 }, (_, i) => rows.get(iso(p.from + i * DAY).slice(0, 10)) ?? 0);
};
const top = (dimension, label) => {
  const sum = new Map();
  for (const r of pageloads(week, dimension)) {
    const name = label(r.dimensions[dimension]);
    if (name) sum.set(name, (sum.get(name) ?? 0) + r.count);
  }
  return [...sum].sort((a, b) => b[1] - a[1]).slice(0, 7);
};

const PAGES = { "/": "Início", "/mercado": "Mercado", "/calendario": "Calendário", "/tabela": "Tabela", "/escalacao": "Escalação", "/noticias": "Notícias", "/raio-x-pre-jogo": "Raio-X Pré-Jogo", "/analise-pos-jogo": "Análise Pós-Jogo", "/contratacoes": "Contratações", "/busca": "Busca", "/contato": "Contato", "/sobre": "Sobre" };
const source = (host) => {
  if (host === "centraldobelo.com.br") return null;
  if (!host) return "Direto (link ou endereço)";
  for (const [re, name] of [[/instagram/, "Instagram"], [/google/, "Google"], [/facebook/, "Facebook"], [/bing/, "Bing"], [/whatsapp|wa\.me/, "WhatsApp"], [/(^|\.)t\.co$|twitter|x\.com/, "X (Twitter)"]])
    if (re.test(host)) return name;
  return host;
};

function collect() {
  const worker = (p) =>
    account("workersInvocationsAdaptive", `${span(p)},scriptName:"central-do-belo"`, "sum{requests errors} quantiles{cpuTimeP50 cpuTimeP99} dimensions{date}", "limit:10,orderBy:[date_ASC]");
  const vitals = (p) =>
    account("rumWebVitalsEventsAdaptiveGroups", visitors(p), "count quantiles{largestContentfulPaintP75 interactionToNextPaintP75 cumulativeLayoutShiftP75}", "limit:1,orderBy:[count_DESC]")[0];
  const status = graphql(
    `{viewer{zones(filter:{zoneTag:"${ZONE}"}){x:httpRequests1dGroups(limit:10,filter:{date_geq:"${iso(week.from).slice(0, 10)}",date_lt:"${iso(week.to).slice(0, 10)}"}){sum{requests cachedRequests responseStatusMap{edgeResponseStatus requests}}}}}}`,
  ).zones[0].x;
  const codes = status.flatMap((d) => d.sum.responseStatusMap);
  const server = worker(week);
  return {
    now: total(week),
    past: total(before),
    days: daily(week),
    pastDays: daily(before),
    pages: top("requestPath", (p) => PAGES[p] ?? (p.startsWith("/noticias/") ? p.slice(10, 52) + (p.length > 52 ? "…" : "") : p)),
    sources: top("refererHost", source),
    devices: top("deviceType", (d) => ({ mobile: "Celular", desktop: "Computador", tablet: "Tablet" })[d] ?? d),
    countries: top("countryName", (c) => ({ BR: "Brasil", US: "Estados Unidos", PT: "Portugal", CA: "Canadá" })[c] ?? c),
    vitals: vitals(week),
    serverDays: server.map((r) => ({ date: r.dimensions.date, requests: r.sum.requests, errors: r.sum.errors, p50: r.quantiles.cpuTimeP50 / 1000, p99: r.quantiles.cpuTimeP99 / 1000 })),
    serverErrors: codes.filter((c) => c.edgeResponseStatus >= 500).reduce((n, c) => n + c.requests, 0),
    requests: status.reduce((n, d) => n + d.sum.requests, 0),
    cached: status.reduce((n, d) => n + d.sum.cachedRequests, 0),
  };
}

/* ------------------------------- Banco --------------------------------- */

// Endereço e chave PÚBLICA do banco: os mesmos que o navegador de qualquer visitante recebe.
function database() {
  const page = curl(`${SITE}/admin/login`);
  let url, key;
  for (const chunk of new Set(page.match(/\/_next\/static\/chunks\/[^"]+\.js/g))) {
    const js = curl(SITE + chunk);
    url ??= js.match(/https:\/\/[a-z0-9]{20}\.supabase\.co/)?.[0];
    key ??= js.match(/sb_publishable_[\w-]+|eyJhbGciOi[\w.-]{80,}/)?.[0];
    if (url && key) break;
  }
  if (!url || !key) throw new Error("não achei o endereço público do banco");
  return (path, body) => {
    const headers = ["-H", `apikey: ${key}`, "-H", `Authorization: Bearer ${key}`, "-H", "Content-Type: application/json"];
    const result = JSON.parse(curl(`${url}/rest/v1/${path}`, ...headers, ...(body ? ["--data-binary", JSON.stringify(body)] : [])));
    if (!Array.isArray(result)) throw new Error(`banco: ${result.message}`);
    return result;
  };
}

function content() {
  const db = database();
  const posts = db("posts?select=published_at&order=published_at.desc&limit=200");
  const within = (p) => posts.filter((r) => Date.parse(r.published_at) >= p.from && Date.parse(r.published_at) < p.to).length;
  const games = [...new Set(curl(`${SITE}/calendario`).match(/\/jogo\/\d+/g))].map((path) => {
    const id = Number(path.split("/")[2]);
    const title = curl(SITE + path).match(/<title>([^<|]+)/)?.[1].trim() ?? `Jogo ${id}`;
    return [title.split(/ [-–—:] /)[0].slice(0, 40), db("rpc/fan_lineup_votes", { p_fixture_id: id }).length];
  });
  const squad = db("squad_players?select=photo_url,active&active=is.true");
  return { posts: within(week), pastPosts: within(before), lastPost: posts[0]?.published_at, games: games.slice(0, 6), photos: squad.filter((p) => p.photo_url).length, squad: squad.length };
}

/* ------------------------------- Desenho ------------------------------- */

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const num = (n, digits = 0) => n.toLocaleString("pt-BR", { maximumFractionDigits: digits });
const dm = (ms) => new Date(ms).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "UTC" });
const delta = (now, past) => (past ? `${now >= past ? "▲" : "▼"} ${num(Math.abs((now / past - 1) * 100))}% vs. semana anterior (${num(past)})` : "sem semana anterior para comparar");

const bars = (rows, unit) => {
  if (!rows.length) return `<p class="muted">Sem dados nesta semana.</p>`;
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return rows.map(([name, n]) => `<div class="row"><span class="name">${esc(name)}</span><span class="track"><i style="width:${(n / max) * 100}%"></i></span><b>${num(n)}</b></div>`).join("") + `<p class="muted">${unit}</p>`;
};

function columns(now, past) {
  const max = Math.max(1, ...now, ...past);
  const H = 180;
  const cols = now.map((n, i) => {
    const x = 20 + i * 158;
    const bar = (v, dx, color) => `<rect x="${x + dx}" y="${H - (v / max) * (H - 30)}" width="52" height="${(v / max) * (H - 30)}" rx="4" fill="${color}"/><text x="${x + dx + 26}" y="${H - (v / max) * (H - 30) - 7}">${num(v)}</text>`;
    const label = new Date(week.from + i * DAY).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", timeZone: "UTC" });
    return `${bar(past[i], 12, "#5c5c58")}${bar(n, 66, "#e5352b")}<text x="${x + 65}" y="${H + 22}" class="axis">${label}</text>`;
  });
  return `<svg viewBox="0 0 1136 ${H + 30}" width="100%"><line x1="0" x2="1136" y1="${H}" y2="${H}" stroke="#333"/>${cols.join("")}</svg>
    <p class="legend"><i style="background:#e5352b"></i>Esta semana <i style="background:#5c5c58"></i>Semana anterior</p>`;
}

const LEVEL = { bom: ["#0ca30c", "✓ Bom"], atencao: ["#fab219", "! Atenção"], ruim: ["#d03b3b", "✕ Ruim"] };
const level = (v, good, bad) => (v <= good ? "bom" : v <= bad ? "atencao" : "ruim");
const gauge = (title, value, shown, good, bad, help) => {
  const [color, text] = LEVEL[level(value, good, bad)];
  const max = Math.max(bad * 1.4, value);
  return `<div class="gauge"><p>${title}</p><strong>${shown}</strong> <span style="color:${color}">${text}</span>
    <div class="track"><i style="width:${Math.max(1.5, (value / max) * 100)}%;background:${color}"></i><u style="left:${(good / max) * 100}%"></u></div><p class="muted">${help}</p></div>`;
};

function render(d, c) {
  const v = d.vitals?.quantiles;
  const errors = d.serverErrors + d.serverDays.reduce((n, r) => n + r.errors, 0);
  const peak = Math.max(0, ...d.serverDays.map((r) => r.requests));
  const calls = d.serverDays.reduce((n, r) => n + r.requests, 0);
  const cpu = (key) => (calls ? d.serverDays.reduce((n, r) => n + r[key] * r.requests, 0) / calls : 0);
  const insta = d.sources.find((s) => s[0] === "Instagram")?.[1] ?? 0;
  const outside = d.sources.reduce((n, s) => n + s[1], 0);

  const notes = [];
  if (d.past.visits) notes.push(`As visitas ${d.now.visits >= d.past.visits ? "subiram" : "caíram"}: ${num(d.past.visits)} → ${num(d.now.visits)}.`);
  if (insta && insta / outside >= 0.2) notes.push(`O Instagram trouxe ${num((insta / outside) * 100)}% das entradas: vale postar o link das matérias e dos jogos lá.`);
  if (errors) notes.push(`${num(errors)} respostas com erro no servidor. Peça para eu investigar.`);
  if (v && v.largestContentfulPaintP75 > 2.5e6) notes.push(`A página demora ${num(v.largestContentfulPaintP75 / 1e6, 1)} s para mostrar o principal (o ideal é até 2,5 s).`);
  if (cpu("p50") > 10) notes.push(`O processamento típico do servidor (${num(cpu("p50"))} ms) passa dos 10 ms do plano gratuito. A Cloudflare tolera picos, mas pode recusar visitas se o movimento crescer.`);
  if (peak > 70_000) notes.push(`O dia mais cheio usou ${num(peak)} das 100.000 chamadas gratuitas.`);
  if (!c.posts) notes.push("Nenhuma matéria publicada na semana.");
  if (c.photos < c.squad) notes.push(`Faltam fotos de ${c.squad - c.photos} dos ${c.squad} jogadores do elenco.`);

  const tile = (title, value, sub) => `<div class="tile"><p>${title}</p><strong>${value}</strong><p class="muted">${sub}</p></div>`;
  const card = (title, body, wide = "") => `<section class="${wide}"><h2>${title}<span>.</span></h2>${body}</section>`;

  return `<!doctype html><meta charset="utf-8"><style>
    *{box-sizing:border-box;margin:0}body{background:#0b0b0b;color:#f2f1ec;font:16px/1.45 system-ui,sans-serif;width:1200px;padding:40px 32px}
    h1{font-size:40px;line-height:1.1}h2{font-size:21px;margin-bottom:16px}h1 span,h2 span{color:#e5352b}
    .muted{color:#a3a29c;font-size:13px;margin-top:6px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px}.wide{grid-column:1/-1}
    section,.tile{background:#151515;border:1px solid #262626;border-radius:8px;padding:20px}
    .tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:24px}.tile strong{display:block;font-size:38px;line-height:1.2}
    .row{display:grid;grid-template-columns:210px 1fr 56px;gap:12px;align-items:center;margin:9px 0;font-size:14px}.row b{text-align:right}
    .name{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.track{position:relative;display:block;height:12px;background:#222;border-radius:4px}
    .track i{display:block;height:100%;background:#e5352b;border-radius:4px}.track u{position:absolute;top:-3px;bottom:-3px;width:2px;background:#f2f1ec}
    .gauges{display:grid;grid-template-columns:repeat(3,1fr);gap:28px}.gauge strong{font-size:30px}.gauge .track{margin-top:10px}
    svg text{fill:#f2f1ec;font:13px system-ui;text-anchor:middle}svg .axis{fill:#a3a29c}
    .legend{font-size:13px;color:#a3a29c;margin-top:8px}.legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin:0 6px 0 14px}
    li{margin:8px 0 8px 18px}
  </style>
  <h1>Relatório da semana<span>.</span></h1><p class="muted">Central do Belo · ${dm(week.from)} a ${dm(week.to - DAY)} (horário UTC)</p>
  <div class="tiles">
    ${tile("Visitas", num(d.now.visits), delta(d.now.visits, d.past.visits))}
    ${tile("Páginas vistas", num(d.now.views), delta(d.now.views, d.past.views))}
    ${tile("Matérias publicadas", num(c.posts), `${num(c.pastPosts)} na semana anterior`)}
    ${tile("Erros do servidor", num(errors), errors ? "ver pontos de atenção" : "nenhum erro na semana")}
  </div>
  <div class="grid">
    ${card("Pontos de atenção", `<ul>${notes.map((n) => `<li>${esc(n)}</li>`).join("") || "<li>Nada a destacar.</li>"}</ul>`, "wide")}
    ${card("Visitas por dia", columns(d.days, d.pastDays), "wide")}
    ${card("De onde vieram", bars(d.sources, "páginas abertas ao chegar de fora"))}
    ${card("Páginas mais abertas", bars(d.pages, "páginas vistas"))}
    ${card("Aparelhos", bars(d.devices, "páginas vistas"))}
    ${card("Países", bars(d.countries, "páginas vistas"))}
    ${card("Velocidade sentida pelo visitante", v ? `<div class="gauges">
      ${gauge("Aparecer o principal (LCP)", v.largestContentfulPaintP75 / 1e6, `${num(v.largestContentfulPaintP75 / 1e6, 1)} s`, 2.5, 4, "bom até 2,5 s · 75% das visitas")}
      ${gauge("Responder ao toque (INP)", v.interactionToNextPaintP75 / 1e3, `${num(v.interactionToNextPaintP75 / 1e3)} ms`, 200, 500, "bom até 200 ms")}
      ${gauge("Tela pulando (CLS)", v.cumulativeLayoutShiftP75, num(v.cumulativeLayoutShiftP75, 2), 0.1, 0.25, "bom até 0,1")}</div>` : `<p class="muted">Sem medições nesta semana.</p>`, "wide")}
    ${card("Limites do plano gratuito", `<div class="gauges">
      ${gauge("Chamadas no dia mais cheio", peak, num(peak), 70_000, 100_000, "limite de 100.000 por dia")}
      ${gauge("Processamento típico", cpu("p50"), `${num(cpu("p50"))} ms`, 10, 50, "limite de 10 ms por visita (inclui robôs)")}
      ${gauge("Processamento nos casos pesados", cpu("p99"), `${num(cpu("p99"))} ms`, 10, 50, "1 em cada 100 chamadas passa disto")}</div>`, "wide")}
    ${card("Votos na escalação da torcida", bars(c.games, "votos por jogo, desde a abertura"))}
    ${card("Bastidores", bars([["Jogadores com foto", c.photos], ["Jogadores no elenco", c.squad]], `Última matéria: ${c.lastPost ? new Date(c.lastPost).toLocaleDateString("pt-BR", { timeZone: "America/Fortaleza" }) : "nenhuma"} · ${num(d.requests)} pedidos à Cloudflare, ${num(d.requests ? (d.cached / d.requests) * 100 : 0)}% respondidos do cache`))}
  </div>`;
}

/* ------------------------------- Saída --------------------------------- */

const data = collect();
const extra = content();
mkdirSync(OUT, { recursive: true });
const html = join(OUT, "relatorio.html");
const name = `relatorio-${iso(week.to - DAY).slice(0, 10)}.png`;
writeFileSync(html, render(data, extra));

const require = createRequire(join(process.env.NODE_PATH ?? "/usr/lib/node_modules", "x.js"));
const { chromium } = require("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 2 });
await page.goto(`file://${html}`);
await page.screenshot({ path: join(OUT, name), fullPage: true });
await browser.close();
console.log(join(OUT, name));
console.log(JSON.stringify({ ...data, ...extra }));
