# Central do Belo

Portal de notícias dedicado ao Botafogo-PB, com painel administrativo próprio — sem WordPress,
sem construtor de sites, sem dependência de terceiros para publicar. O site é só em modo escuro.

**No ar:** [centraldobelo.com.br](https://centraldobelo.com.br)

## Editorias

| Editoria | Rota | O que é |
| --- | --- | --- |
| Notícias | `/noticias` | Relato factual e verificável |
| Raio-X Pré-Jogo | `/raio-x-pre-jogo` | Leitura tática antes da partida |
| Análise Pós-Jogo | `/analise-pos-jogo` | O que ficou de cada jogo |

## Stack

- **Next.js 16** (App Router) + React 19 + TypeScript
- **Tailwind CSS v4**
- **Supabase** — Postgres, Auth e Storage
- **Tiptap** — editor de texto rico do painel
- **Cloudflare Workers** — hospedagem, via adaptador [OpenNext](https://opennext.js.org/cloudflare)

## Rodando localmente

```bash
npm install
npm run dev
```

Funciona sem nenhuma variável de ambiente: o site aparece com dados de exemplo
(`lib/mock-data.ts`) e o `/admin` abre sem login, também com dados falsos. Serve para ver o
design e o fluxo.

Esses dados de exemplo **só existem em desenvolvimento**. Em produção, sem Supabase
configurado, o site mostra "nenhuma publicação" e o painel é bloqueado — conteúdo fictício é
motivo comum de reprovação no AdSense, e painel aberto sem autenticação é falha de segurança.

## Configuração

### 1. Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **SQL Editor**, rode as migrações **na ordem**:
   - [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) — tabela `posts`,
     enums de categoria/status, políticas de segurança (RLS) e o bucket `covers` das imagens.
   - [`supabase/migrations/0002_author_name.sql`](supabase/migrations/0002_author_name.sql) —
     coluna de assinatura, usada quando a publicação é de um jornalista convidado.
   - [`supabase/repaginacao.sql`](supabase/repaginacao.sql) — votos da escalação da torcida e
     Mercado da Bola (as migrações 0003 e 0004 juntas). Depois, confira com
     [`conferir-repaginacao.sql`](supabase/conferir-repaginacao.sql) e
     [`conferir-seguranca.sql`](supabase/conferir-seguranca.sql).
   - [`supabase/migrations/0005_squad.sql`](supabase/migrations/0005_squad.sql) — elenco do
     Belo, cadastrado na página **Elenco** do painel (nome, posição, camisa e foto).
3. Em **Project Settings → API**, copie a **Project URL** e a **anon public key**.

### 2. Usuário administrador

Não há cadastro público — só quem publica tem conta. **Deixe desligado** *Authentication →
Sign In / Providers → Allow new users to sign up*: para o banco, quem entra é administrador.
Crie cada pessoa manualmente:

1. **Authentication → Users → Add user**.
2. Informe e-mail e uma senha forte, marcando **Auto Confirm User**.
3. É com esse login que se entra em `/admin/login`.

Repita para cada pessoa da redação.

### 3. Variáveis de ambiente

Crie um `.env.local` na raiz do projeto com as variáveis abaixo.

**Obrigatórias:**

| Variável | Para que serve |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL do Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave pública (anon) do Supabase |
| `NEXT_PUBLIC_SITE_URL` | Domínio do site, sem barra no fim. Define URLs canônicas, `sitemap.xml` e metadados de compartilhamento. Em desenvolvimento, `http://localhost:3000` |

**Opcionais:**

| Variável | Para que serve |
| --- | --- |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Troca o e-mail de contato do site sem mexer no código. O atual está em `CONTACT_EMAIL`, em [`lib/constants.ts`](lib/constants.ts) |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Verificação do Google Search Console |
| `NEXT_PUBLIC_GA_ID` | Google Analytics via `@next/third-parties` |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Google Analytics via script `gtag.js` no `<head>`. Use **uma** das duas variáveis de GA, não as duas — senão cada visita é contada em dobro |
| `NEXT_PUBLIC_ADSENSE_CLIENT_ID` | Publisher ID (`ca-pub-…`). Ativa o script de anúncios, a meta tag de verificação e o `/ads.txt` |
| `NEXT_PUBLIC_ADSENSE_SLOT_*` | IDs numéricos das unidades de anúncio (veja a tabela em AdSense) |

Em produção essas variáveis **não** ficam no repositório: são definidas no painel da Cloudflare
(veja a seção de deploy). São embutidas durante o build — mudar uma variável exige um novo
deploy para ter efeito.

**Segredos do servidor** (lidos a cada visita, nunca com o prefixo `NEXT_PUBLIC_`):

| Segredo | Para que serve |
| --- | --- |
| `API_FOOTBALL_KEY` | Chave da API-Football: liga jogos, tabelas, escalação do técnico e placar ao vivo. Sem ela, essas telas ficam vazias no site publicado. Passo a passo em [`docs/ligar-a-api.md`](docs/ligar-a-api.md) |
| `VOTE_SALT` | Texto aleatório que protege a identificação de quem vota na escalação da torcida |

## Deploy

O site roda em **Cloudflare Workers**, com o adaptador OpenNext. O deploy é automático: todo
push na branch **`main`** dispara um build.

**Configuração em produção:** painel da Cloudflare → **Workers & Pages** → `central-do-belo` →
**Settings**. As variáveis `NEXT_PUBLIC_*` ficam em **Build → Build variables and secrets**; os
segredos do servidor, em **Variables and Secrets**, com o tipo *Secret*. O arquivo
[`wrangler.jsonc`](wrangler.jsonc) tem só a configuração do Worker; segredos nunca entram nele.

**Deploy manual**, quando necessário:

```bash
npm run preview   # build + servidor local no runtime do Workers
npm run deploy    # build + publica
```

O `npm run preview` é o teste que mais se aproxima da produção: roda no mesmo runtime do
Cloudflare, onde algumas APIs do Node não existem. Vale usar antes de subir mudanças que mexam
com renderização no servidor.

**Páginas prontas.** Montar uma página custa mais processamento do que o plano gratuito garante
por visita. Por isso o Worker guarda cada página montada e entrega a mesma cópia a todos ([`lib/page-cache.ts`](lib/page-cache.ts), ligado em
[`worker.mjs`](worker.mjs)). A cópia fica na memória e no cache do centro de dados, que
todas as instâncias do Worker dividem (na prévia, só na memória). Na prática:

- o que se publica, edita ou apaga no painel aparece na hora para quem está logado nele, e em
  cerca de um minuto para os leitores. Se ninguém estava no site, o primeiro a chegar pode ver a
  página de até dez minutos atrás;
- se o Supabase sair do ar, a última cópia boa continua valendo por até uma hora;
- painel, busca, votos e qualquer visita com login nunca usam cópia.

Não troque isso pela opção `cache` do `wrangler.jsonc`: com ela, os arquivos estáticos, que são
de graça, passam a contar no limite de acessos do dia.

## Painel administrativo

Entre em `/admin/login`. De lá é possível:

- Criar, editar e excluir publicações
- Subir a imagem de capa (vai para o bucket `covers`) e escolher o ponto focal do enquadramento
- Escrever em editor de texto rico (Tiptap)
- Assinar como redação ou com o nome de um jornalista convidado
- Salvar rascunho, agendar para uma data futura ou publicar na hora
- Pré-visualizar antes de tornar pública
- Cadastrar chegadas e saídas no Mercado da Bola
- Ver a escalação da torcida de cada jogo
- Conferir o que a API-Football está mandando para o site (**Dados da API**)

Publicação agendada entra no ar sozinha na data marcada — não existe cron nem job para isso: a
consulta simplesmente passa a incluí-la quando o horário chega.

## SEO, Analytics e AdSense

- **Search Console** — adicione a propriedade em
  [search.google.com/search-console](https://search.google.com/search-console), escolha
  verificação por "Tag HTML", copie o valor de `content` para `NEXT_PUBLIC_GSC_VERIFICATION` e,
  depois de publicar, envie o `sitemap.xml`.
- **Analytics** — crie uma propriedade GA4 e use o ID de medição (`G-…`).
- **AdSense** — copie o Publisher ID (`ca-pub-…`) para `NEXT_PUBLIC_ADSENSE_CLIENT_ID`. Essa
  única variável liga o script de anúncios no `<head>`, a meta tag `google-adsense-account` (é
  por ela que o Google confirma que o site é seu) e o `/ads.txt`.

### Unidades de anúncio

Depois de aprovado, crie as unidades em *AdSense → Anúncios → Por unidade de anúncio* e copie o
**ID numérico** de cada uma:

| Posição no site | Variável |
| --- | --- |
| Home, abaixo do destaque | `NEXT_PUBLIC_ADSENSE_SLOT_HOME_TOP` |
| Fim das publicações | `NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE_BOTTOM` |
| Fim das páginas de editoria | `NEXT_PUBLIC_ADSENSE_SLOT_CATEGORY_BOTTOM` |
| Fim de "Todas as publicações" | `NEXT_PUBLIC_ADSENSE_SLOT_PUBLICACOES_BOTTOM` |

O `data-ad-slot` precisa ser esse número. Enquanto a variável não existir, o bloco não é
renderizado — melhor nenhum anúncio do que um anúncio quebrado durante a análise.

### Checklist antes de se candidatar

A parte técnica já está pronta. O que depende de você:

- [ ] **Supabase configurado em produção** — sem isso o site fica sem publicação nenhuma
- [ ] **20 a 30 publicações originais** no ar, com texto próprio e de bom tamanho
- [ ] **Domínio próprio apontado** e `NEXT_PUBLIC_SITE_URL` atualizado
- [x] **E-mail de contato** nas páginas de Contato, Privacidade e Política Editorial. Precisa ser
      uma caixa que alguém leia: o Google pede contato direto e funcional, perfil de rede social
      costuma não bastar, e a LGPD também exige um canal para o titular exercer seus direitos
- [ ] **Site verificado no Search Console** e `sitemap.xml` enviado
- [ ] **Imagens com direito de uso** — material próprio, de divulgação ou de banco licenciado,
      sempre com crédito

### Páginas institucionais

O site já traz o que a análise do Google procura, tudo linkado no rodapé, no menu e no
`sitemap.xml`: `/sobre`, `/contato`, `/politica-editorial` (autoria, apuração, correções e
separação entre editorial e publicidade), `/politica-de-privacidade` e `/termos-de-uso`.

## Imagens e consumo do Supabase

As capas ficam no Supabase Storage, mas o navegador **não** as busca de lá: elas passam pela
rota `/covers/[...path]`, que baixa do Supabase uma vez e guarda o resultado no cache da borda
da Cloudflare. Da segunda visita em diante, a imagem é servida pela Cloudflare sem tocar no
Supabase.

Isso não é detalhe de performance: o plano gratuito do Supabase tem cota de tráfego, e servir
imagem direto de lá para cada visitante já derrubou o site uma vez. Se for mexer em como as
capas são renderizadas, use `proxiedCoverPath()` de [`lib/image-proxy.ts`](lib/image-proxy.ts)
em vez da URL do Supabase.

## Estrutura do projeto

```
app/(public)/         páginas públicas (home, editorias, publicação, busca, institucionais)
app/admin/            painel administrativo (protegido por login)
app/covers/           proxy cacheado das imagens de capa
components/public/    componentes do site
components/admin/     componentes do painel
components/ui/        componentes compartilhados
lib/                  dados, SEO, autenticação, formatação e utilitários
lib/football/         jogos, tabelas, escalação e placar ao vivo (a API-Football fica em lib/football/api/)
lib/elenco/           elenco cadastrado no painel e as fotos dos jogadores
lib/page-cache.ts     páginas prontas, divididas entre os visitantes
worker.mjs            entrada do Worker: põe as páginas prontas na frente do OpenNext
docs/                 passo a passo: lançamento, API de futebol e backup do banco
supabase/migrations/  schema do banco
```

## Scripts

```bash
npm run dev        # desenvolvimento
npm run build      # build de produção
npm run start      # servidor de produção (Node)
npm run lint       # eslint
npm run preview    # build + preview no runtime do Cloudflare Workers
npm run deploy     # build + publica na Cloudflare
npm run cf-typegen # regenera os tipos dos bindings do Worker
```
