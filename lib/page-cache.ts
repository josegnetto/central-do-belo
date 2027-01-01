/**
 * Página pronta, reaproveitada entre os visitantes por até um minuto.
 *
 * Montar uma página custa de 20 a 35 ms de processamento, e o plano gratuito da
 * Cloudflare garante 10 ms por visita, com tolerância só para quem passa disso
 * de vez em quando. Com movimento constante, como em dia de jogo, ela passaria a
 * recusar visitas (erro 1102). A cópia pronta custa uma fração disso.
 *
 * Fica na memória da instância: some a cada publicação do site ou troca de
 * segredo, e funciona igual na prévia e no domínio próprio.
 *
 * Por que não o cache oficial da Cloudflare (a opção "cache" do wrangler.jsonc):
 * com ele ligado, os arquivos estáticos, que são gratuitos e ilimitados, passam
 * a contar como acessos, e cada visita baixa dezenas deles.
 */

const SECOND = 1000;

/** Quanto uma cópia vale, em ms desde que começou a ser montada. */
interface Validity {
  /** Até aqui, a cópia é entregue e pronto. */
  fresh: number;
  /** Até aqui, ainda é entregue na hora, e a próxima é montada por trás. */
  usable: number;
}

const PAGE: Validity = { fresh: 20 * SECOND, usable: 60 * SECOND };
/** Placar ao vivo: a resposta da API já é dividida por 30 s, e a página pergunta a cada 45 s. */
const LIVE: Validity = { fresh: 10 * SECOND, usable: 20 * SECOND };
/** Se a montagem falhar (banco fora do ar), a última cópia boa cobre a falha por até este tempo. */
const RESCUE = 60 * 60 * SECOND;

const LIVE_ROUTE = /^\/api\/jogo\/\d+\/ao-vivo$/;
/** Painel, votos, busca e imagens: ou mudam de pessoa para pessoa, ou não compensa guardar. */
const NOT_SHARED = /^\/(?:admin|api|busca|covers|_next|cdn-cgi)(?:\/|$)/;
/** Sessão do painel (Supabase). */
const SESSION_COOKIE = /(?:^|;\s*)sb-/;

/** Os únicos parâmetros de endereço que mudam uma página pública. */
const PARAMS = ["page", "temporada", "ver", "_rsc"];
/** Os cabeçalhos com que o Next pede só o miolo da página, ao navegar dentro do site. */
const NAVIGATION_HEADERS = [
  "rsc",
  "next-router-state-tree",
  "next-router-prefetch",
  "next-router-segment-prefetch",
  "next-url",
];

const MAX_COPIES = 100;
const MAX_BYTES = 1_000_000;

interface Copy {
  body: ArrayBuffer;
  headers: [string, string][];
  /** Quando começou a ser montada. */
  at: number;
  /** Quando começou a montagem da próxima, para não montar duas ao mesmo tempo. */
  renewingSince: number;
}

interface Context {
  waitUntil(work: Promise<unknown>): void;
}

type Render<Env> = (request: Request, env: Env, ctx: Context) => Response | Promise<Response>;

const copies = new Map<string, Copy>();

interface SharedPage {
  key: string;
  validity: Validity;
  /** O pedido na forma que serve para qualquer visitante. */
  toRequest(): Request;
}

/**
 * A página pedida, ou null se ela não puder ser dividida entre visitantes.
 *
 * A montagem recebe só o endereço limpo e os cabeçalhos de navegação. Login, IP
 * e navegador ficam de fora, para nada de uma pessoa ir parar na cópia das
 * outras; e o que o Instagram e os anúncios penduram no endereço (fbclid, utm_…)
 * também, porque criaria uma cópia por visita.
 */
function sharedPage(request: Request): SharedPage | null {
  if (request.method !== "GET" || request.headers.has("authorization")) return null;
  // Quem publica está logado no painel e vê sempre a versão do momento.
  if (SESSION_COOKIE.test(request.headers.get("cookie") ?? "")) return null;

  const url = new URL(request.url);
  const live = LIVE_ROUTE.test(url.pathname);
  if (!live && NOT_SHARED.test(url.pathname)) return null;

  if (url.search) {
    const asked = url.searchParams;
    const kept = new URLSearchParams();
    for (const name of PARAMS) if (asked.has(name)) kept.set(name, asked.get(name)!);
    url.search = kept.toString();
  }
  const navigation = NAVIGATION_HEADERS.map((name) => request.headers.get(name));

  return {
    key: JSON.stringify([url.href, ...navigation]),
    validity: live ? LIVE : PAGE,
    toRequest() {
      const headers = new Headers({ host: url.host, "user-agent": "central-do-belo" });
      NAVIGATION_HEADERS.forEach((name, i) => navigation[i] !== null && headers.set(name, navigation[i]));
      return new Request(url, { headers });
    },
  };
}

/**
 * O navegador pergunta pela página a cada visita. O cabeçalho que o Next escreve
 * no calendário e na tabela é para servidores ("mostre a antiga por até um ano
 * enquanto busca a nova"), mas o Chrome também obedece: quem voltasse ao site
 * semanas depois veria a tabela da visita passada.
 */
function askEveryTime(response: Response): Response {
  const type = response.headers.get("content-type") ?? "";
  if (response.status !== 200 || !/^text\/(?:html|x-component)/.test(type)) return response;
  const page = new Response(response.body, response);
  page.headers.set("cache-control", "public, max-age=0, must-revalidate");
  return page;
}

function deliver(key: string, copy: Copy, now: number): Response {
  // Volta para o fim da fila: quando faltar espaço, sai a menos visitada.
  copies.delete(key);
  copies.set(key, copy);
  const age = Math.max(0, Math.floor((now - copy.at) / SECOND));
  return new Response(copy.body, { headers: [...copy.headers, ["age", String(age)]] });
}

const canKeep = (response: Response) =>
  response.status === 200 && response.body !== null && !response.headers.has("set-cookie");

/**
 * Quando um pedaço da página falha (banco fora do ar), o Next responde 200 assim
 * mesmo e deixa uma marca no lugar dele. A mesma marca serve para a página que
 * não existe mais (matéria apagada), com o código 404. "BAILOUT" não é falha: é o
 * pedaço que só existe no navegador, como o campo da escalação.
 */
function condition(body: ArrayBuffer): "whole" | "broken" | "gone" {
  const text = new TextDecoder().decode(body);
  if (text.includes("NEXT_HTTP_ERROR_FALLBACK;404")) return "gone";
  return /data-dgst="(?!BAILOUT)|:E\{\\?"digest/.test(text) ? "broken" : "whole";
}

async function keep(key: string, response: Response, at: number): Promise<void> {
  const body = await response.arrayBuffer();
  const state = condition(body);
  if (state === "gone") copies.delete(key);
  if (state !== "whole" || body.byteLength > MAX_BYTES) return;
  copies.delete(key);
  if (copies.size >= MAX_COPIES) copies.delete(copies.keys().next().value!);
  copies.set(key, { body, headers: [...response.headers], at, renewingSince: 0 });
}

/** Põe as cópias prontas na frente de quem monta as páginas (ver worker.mjs). */
export function withPageCache<Env>(render: Render<Env>): Render<Env> {
  return async (request, env, ctx) => {
    const page = sharedPage(request);
    if (!page) {
      const response = await render(request, env, ctx);
      // Página de uma pessoa só (painel, busca) já vem marcada como particular.
      return response.headers.get("cache-control")?.includes("s-maxage") ? askEveryTime(response) : response;
    }

    const { key, validity } = page;
    const build = async () => askEveryTime(await render(page.toRequest(), env, ctx));
    const now = Date.now();
    const copy = copies.get(key);
    const age = copy ? now - copy.at : Infinity;

    async function renew(old: Copy) {
      old.renewingSince = now;
      // Primeiro a visita é atendida; a montagem começa logo em seguida.
      await new Promise((resolve) => setTimeout(resolve, 0));
      const response = await build();
      if (canKeep(response)) return keep(key, response, now);
      // Página que saiu do ar (matéria apagada): a cópia sai junto. Erro do servidor não conta.
      if (response.status < 500) copies.delete(key);
      await response.body?.cancel();
    }

    if (copy && age < validity.usable) {
      if (age >= validity.fresh && now - copy.renewingSince > 10 * SECOND) ctx.waitUntil(renew(copy).catch(() => {}));
      return deliver(key, copy, now);
    }

    const response = await build();
    if (copy && age < RESCUE) {
      const failed =
        response.status >= 500 ||
        (canKeep(response) && condition(await response.clone().arrayBuffer()) === "broken");
      if (failed) {
        ctx.waitUntil(Promise.resolve(response.body?.cancel()).catch(() => {}));
        return deliver(key, copy, now);
      }
    }
    if (!canKeep(response)) {
      if (response.status < 500) copies.delete(key);
      return response;
    }
    // Uma via vai direto para o leitor, sem esperar a outra ser guardada.
    const [forReader, forCopy] = response.body!.tee();
    ctx.waitUntil(keep(key, new Response(forCopy, response), now).catch(() => {}));
    return new Response(forReader, response);
  };
}
