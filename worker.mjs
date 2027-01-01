// Entrada do Worker ("main" no wrangler.jsonc): as páginas prontas na frente do
// site que o OpenNext gera no build. As regras estão em lib/page-cache.ts.
import openNext from "./.open-next/worker.js";
import { withPageCache } from "./lib/page-cache";

const worker = { fetch: withPageCache(openNext.fetch) };

export default worker;
