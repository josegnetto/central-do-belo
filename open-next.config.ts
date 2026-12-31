import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Configuração mínima: sem cache incremental persistente (R2). Quem guarda as
// páginas prontas é lib/page-cache.ts, na memória do Worker, por até um minuto.
// Sem o R2, os segredos lidos a cada visita (como a chave da API de futebol)
// valem na hora, sem precisar de um build novo.
export default defineCloudflareConfig();
