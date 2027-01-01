# Checklist de lançamento — Central do Belo

Troca da `repaginacao` para o `main` (produção). Marque cada item quando estiver
feito. **Quem**: *você* = quem administra o projeto; *cliente* = quem decide e
paga; *código* = precisa de uma mudança no repositório.

Última verificação técnica: 31/12/2026, na revisão geral antes de receber a chave da API-Football.

---

## 0. O que as checagens técnicas já confirmaram

| Verificação | Resultado |
|---|---|
| Lighthouse (celular), 6 páginas, com a API de teste e **com a abertura animada** | Acessibilidade **100**, Boas práticas **100**, SEO **100**; desempenho **83 a 94** (a página de jogo fica fora do Google enquanto os dados forem de exemplo, de propósito) |
| axe-core (WCAG 2.1 AA), todas as páginas públicas e o painel, computador e celular, com dados de exemplo e com a API de teste | **0 violações** |
| Links internos, percorrendo o site inteiro | **0 quebrados** |
| Erros de console | Nenhum, com e sem jogo ao vivo |
| Estouro de largura | Nenhum, de **320 px** a 1920 px (320, 360, 390, 768, 820, 1024, 1366, 1440, 1920) |
| SEO: título, descrição, canonical, Open Graph, `lang`, um único `h1` | Ok em todas as páginas indexáveis, e igual para o leitor, o Google, o WhatsApp e o AdSense |
| Dados estruturados | `WebSite`, `NewsMediaOrganization`, `NewsArticle` e `BreadcrumbList` válidos |
| `robots.txt`, `sitemap.xml`, `ads.txt` | Ok (o sitemap inclui `/mercado`, `/calendario`, `/tabela`, `/escalacao`) |
| Cabeçalhos de segurança | `nosniff`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` em todas as respostas |
| Integração com a API-Football | Testada contra uma API falsa no mesmo formato, em 10 situações: jogo rolando (gol e apito final), 40 minutos antes com a escalação divulgada, virada do ano sem jogos novos, dados incompletos, chave errada, conta suspensa, plano gratuito, limite do dia estourado, API com erro e API fora do ar. Nenhuma página quebra, e em nenhuma delas volta jogo inventado |
| Banco fora do ar | O jogo ao vivo, o calendário e a escalação seguem funcionando, com o último elenco e as fotos; as páginas de notícias abertas na última hora continuam no ar |
| Pedidos ao servidor | **1 por visita** (eram umas 50) e 1 por clique; com jogo rolando, mais 1 a cada 45 segundos |
| Processamento por visita | De 20 a 45 ms para montar uma página, e de 2 a 7 ms para entregar a que já está pronta (medido neste computador; o plano gratuito garante 10 ms). Na prévia da Cloudflare, depois das primeiras visitas, 20 de 20 vieram prontas, em 0,17 s |
| Build do Cloudflare (`opennextjs-cloudflare build`) | Passa. Worker com **11,8 MiB** (o limite é 64 MiB, nos dois planos) |

O desempenho de 83 a 94 vem da simulação de rede lenta do Lighthouse, e uma
parte dele é a abertura animada.

---

## 1. Bloqueios (sem isso não vai para o `main`)

- [ ] **Cliente aprova o preview** inteiro (home, mercado, calendário, tabela, escalação, painel). *cliente*
- [x] **API-Football contratada** (plano Pro, 7.500 consultas por dia), paga até 31/01/2027. *cliente*
- [ ] **Renovação da API:** conferir em dashboard.api-football.com se o plano renova sozinho. Vencido, jogos, tabelas e placar ao vivo param no meio do Paraibano. *cliente*
- [x] **Integração com a API feita** (`lib/football/api/`): jogos, tabelas, escalação do técnico e jogo ao vivo; Paraibano, Série C, Copa do Brasil e Copa do Nordeste. Testada contra uma API falsa com o mesmo formato de resposta e, em 31/12/2026, com a chave de verdade. *código*
- [x] **Ligar a API** (`docs/ligar-a-api.md`): a chave é um segredo só no servidor, em produção e nas prévias. Relatório da página **Dados da API** (`/admin/dados`) sem erro em 31/12/2026. *você*
- [x] **Ajustes finos com o relatório dessa página:** campeões de 2026 e datas de 2027 (`lib/football/api/ajustes.ts`). Nomes, posições e camisas passaram para a página **Elenco** do painel. *código*
- [x] **Dados de exemplo desligados de vez** (`SAMPLE_DATA_ALLOWED`, em `lib/football/mode.ts`): sem a chave, as telas ficam vazias em vez de mostrar jogos inventados. *código*
- [ ] **Primeiro jogo real:** conferir a lista no fim de `docs/ligar-a-api.md` (laterais do lado certo, placar andando, resultado guardado). *você*
- [ ] **Plano pago dos Workers** (US$ 5 por mês) antes do primeiro jogo grande: o gratuito atende 100 mil acessos por dia, o que dá umas 600 pessoas acompanhando uma partida inteira; acima disso o site sai do ar até as 21h. Ele também garante só 10 ms de processamento por visita. *cliente*
- [x] **Decisão, se a API atrasar:** não foi preciso, ela entrou antes. *você + cliente*

## 2. Banco de dados (Supabase)

- [x] **Banco da repaginação:** no SQL Editor do Supabase, colar e rodar **`supabase/repaginacao.sql`** (0003 e 0004 juntos, numa transação só). *você*
  O `0001` e o `0002` já rodaram (o site no ar usa os dois); só rode-os de novo num projeto Supabase novo.
  Todos os arquivos podem rodar mais de uma vez, inclusive por cima da primeira versão do 0003 (antes, o 0003 atual falhava nesse caso com `column "captain" does not exist`). Testado em Postgres 16 nos três cenários.
- [x] **Conferir:** rodar `supabase/conferir-repaginacao.sql` no SQL Editor; todas as linhas devem vir com `ok = true`. *você* Feito em 23/12/2026: tudo `ok`.
- [x] **Elenco do Belo:** `supabase/migrations/0005_squad.sql` cria a tabela da página **Elenco** do painel, já com os 21 nomes de 31/12/2026. Feito em 31/12/2026: 21 jogadores, e o site já lê dela. *você*
- [ ] **Elenco completo:** na página **Elenco** (`/admin/elenco`), pôr as fotos e as camisas, separar os volantes dos meias e adicionar quem falta. Ninguém dali aparece como contratação; quem chegar ou sair depois entra pelo Mercado da Bola. *cliente*
- [x] RLS ligada nas quatro tabelas: `posts`, `fan_lineups` e `transfers` conferidas em 23/12/2026, e `squad_players` pelo próprio `0005`. Em 31/12/2026, lendo o banco como visitante: nenhum rascunho aparece, e a tabela de votos vem vazia. *você*
- [x] **Segurança dos votos e das capas:** `supabase/conferir-seguranca.sql` rodado em 31/12/2026, todas as linhas com `ok = true`: nenhuma regra deixa visitante ler ou gravar a tabela de votos, a soma pública não mostra aparelho nem IP, e o bucket `covers` existe, é público para leitura e só o painel envia arquivos. *você*
- [x] **Cadastro de contas desligado** (*Authentication → Sign In / Providers → Allow new users to sign up* desmarcado), conferido em 31/12/2026. Para o banco toda conta é administradora: com o cadastro aberto, qualquer pessoa cria uma e mexe nas matérias. *você*
- [ ] **Contas do painel:** em *Authentication → Users*, só as de quem publica. *você*
- [ ] **Backups:** o plano gratuito do Supabase não tem (conferido em 23/12/2026). Cópia diária criptografada pelo GitHub Actions: seguir **`docs/backup-do-banco.md`** (dois segredos no GitHub e o workflow no `main`) e conferir a primeira execução. *você*

## 3. Variáveis de ambiente (Cloudflare → Workers & Pages → este projeto → Settings)

São dois lugares diferentes:

- as `NEXT_PUBLIC_*` entram **no build**: **Build → Build variables and secrets**. Depois de mudar qualquer uma, faça um novo deploy;
- `API_FOOTBALL_KEY` e `VOTE_SALT` são lidas pelo servidor a cada visita: **Variables and Secrets**, com o tipo **Secret**.

| Variável | Obrigatória | Para quê |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | **sim** | Endereço final (`https://...`, sem barra no fim). Sem ela, sitemap, `robots.txt`, dados estruturados e imagem de compartilhamento saem com `localhost:3000` |
| `NEXT_PUBLIC_SUPABASE_URL` | **sim** | Sem ela e a chave abaixo, em produção o site mostra "Nenhuma publicação ainda" |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **sim** | Chave pública do Supabase |
| `NEXT_PUBLIC_CONTACT_EMAIL` | não | Só para trocar o e-mail de contato, que já está no código (`CONTACT_EMAIL`, em `lib/constants.ts`) |
| `NEXT_PUBLIC_GSC_VERIFICATION` | para o Search Console | Código de verificação da propriedade |
| `NEXT_PUBLIC_GA_ID` (ou `NEXT_PUBLIC_GA_MEASUREMENT_ID`) | para medir audiência | O código aceita os dois nomes: use só um |
| `NEXT_PUBLIC_ADSENSE_CLIENT_ID` | para anúncios | `ca-pub-...` |
| `NEXT_PUBLIC_ADSENSE_SLOT_HOME_TOP`, `..._ARTICLE_BOTTOM`, `..._CATEGORY_BOTTOM`, `..._PUBLICACOES_BOTTOM` | para anúncios | Um bloco de anúncio por posição |
| `VOTE_SALT` (Secret) | recomendada | Texto aleatório; sem ele vale um valor padrão público |
| `API_FOOTBALL_KEY` (Secret) | **sim**, quando a API entrar | Chave da API-Football. Sozinha, liga os dados reais; sem ela, o site usa os de exemplo |

- [x] Todas as obrigatórias preenchidas, conferidas no site no ar em 31/12/2026. O deploy da fusão já usa todas.
- [ ] **`VOTE_SALT`** criado como *Secret* antes de a torcida começar a votar: trocar depois deixa o mesmo aparelho votar duas vezes no jogo. *você*

## 4. Fusão no Git

- [ ] O último commit da `repaginacao` é exatamente o que o cliente aprovou no preview. *você*
- [ ] **Marca de segurança** do estado atual da produção: `git tag antes-da-repaginacao main && git push origin antes-da-repaginacao`. *você*
- [ ] Fusão: `git checkout main && git merge --no-ff repaginacao && git push origin main`. *você*
- [ ] Build do Cloudflare acompanhado até o fim. *você*
- [ ] **Plano de volta:** no painel da Cloudflare, versão anterior do Worker em *Deployments* → *Rollback* (imediato, sem mexer no Git). *você*

## 5. Teste de fumaça no ar (uns 15 minutos)

No **computador** e no **celular**:

- [ ] Home: as três partes da abertura aparecem, o campo aceita os 11 jogadores, fotos nítidas, nenhum texto de teste ("Espaço reservado", "exemplo"), e **sem** o botão "Simular jogo ao vivo".
- [ ] Abrir uma matéria, rolar até o fim, compartilhar.
- [ ] `/noticias`, `/raio-x-pre-jogo`, `/analise-pos-jogo`, `/publicacoes` e a busca.
- [ ] `/calendario`, `/tabela` e `/tabela/serie-c` com dados reais, sem aviso de exemplo. Até a primeira rodada de 2027, as tabelas dizem **Temporada encerrada**, o campeão e o dia em que a próxima começa.
- [ ] `/mercado`: filtros, etiquetas CHEGA e SAI.
- [ ] **Escalação:** montar o time, marcar capitão, **Enviar para o CDB** (deve gravar), compartilhar.
- [ ] **Adesivo no story do Instagram**, no iPhone e no Android (copiar e colar; se falhar, salvar e usar o adesivo de Foto). *só dá para testar no aparelho*
- [ ] Colar um link `/e/...` no WhatsApp: a prévia mostra a arte "Monte o seu Botafogo-PB" e, no texto, o esquema, o capitão e os 11 do torcedor.
- [ ] `/contratacoes` redireciona para `/publicacoes`; um endereço inexistente (`/noticias/teste`, `/a/b/c`) mostra o 404 do site.
- [ ] Publicar uma alteração pequena numa matéria: quem está no painel vê na hora, e uma janela anônima vê em até um minuto.
- [ ] `/robots.txt`, `/sitemap.xml` e `/ads.txt` com o domínio certo.
- [ ] Cabeçalhos: `curl -sI https://SEU-DOMINIO/ | grep -iE "x-content|x-frame|referrer|permissions"` mostra os quatro.

**Painel (`/admin`):**

- [ ] Login e sair.
- [ ] Criar uma matéria de teste (rascunho → agendada → publicada), com capa; depois apagar.
- [ ] **Elenco:** pôr uma foto e uma camisa, adicionar um jogador de teste, tirá-lo do elenco e apagá-lo. As mudanças aparecem no "Monte sua escalação" em até um minuto.
- [ ] Cadastrar uma **chegada confirmada** no Mercado: o jogador aparece em `/mercado` **e** no "Monte sua escalação". Mudar para "Em negociação": some do montador. Apagar o teste.
- [ ] `/admin/escalacao` mostra a escalação da torcida depois de um voto de teste.
- [ ] `/admin/dados` sem nenhum item em erro.

## 6. Google (depois de no ar)

- [ ] **Search Console:** verificar a propriedade, enviar `https://SEU-DOMINIO/sitemap.xml`, pedir indexação de `/mercado`, `/calendario`, `/tabela` e `/escalacao`. *você*
- [ ] Acompanhar `/contratacoes` (antiga editoria Scout) no Search Console: deve aparecer como redirecionamento, sem erro 404. *você*
- [ ] **AdSense / Google Ads:** e-mail de contato visível, Política de Privacidade e Política Editorial no ar, `ads.txt` correto, banner de cookies funcionando; pedir a revisão do site. *você*
  Não existe número oficial de matérias exigido, mas o site deve ter **conteúdo original suficiente** publicado antes do pedido (matérias com texto próprio, imagens com crédito).
- [ ] **Analytics:** a visita de teste aparece em tempo real. *você*

## 7. Primeira semana

- [ ] **HSTS** ligado na Cloudflare (SSL/TLS → Edge Certificates) e *Always Use HTTPS*. *você*
- [ ] **Cota de imagens:** o redimensionamento das capas e das fotos do elenco usa a cota de transformações da Cloudflare (5.000 por mês no plano gratuito). Olhar o consumo depois de uma semana. *você*
- [ ] **Consumo da API-Football** contra o limite de 7.500 por dia: aparece em `/admin/dados`. *você*
- [ ] **Acessos ao Worker** contra os 100 mil por dia do plano gratuito, e o **tempo de CPU** contra os 10 ms por visita (Workers & Pages → este projeto → Metrics). Visitas recusadas por excesso de processamento aparecem como *Exceeded resources*. *você*
- [ ] **Imagem personalizada na prévia dos links de escalação** (com o time desenhado, no lugar da arte fixa): só com o plano pago dos Workers. O gratuito dá 10 ms de processamento por visita, e desenhar a imagem leva bem mais que isso. *código, se o cliente quiser*
- [ ] **CSP (política de segurança de conteúdo):** de propósito ficou de fora, porque AdSense e Analytics carregam scripts de vários domínios. Fazer numa etapa própria, primeiro em modo de relatório. *código*

---

## Pendências conhecidas (não bloqueiam)

- O teste de **colar o adesivo no Instagram** e o **salvamento no banco** de votos e mercado não foram feitos por falta de acesso a aparelho e ao Supabase real; entram no teste de fumaça.
- Títulos de matérias com mais de ~60 caracteres aparecem cortados no Google. O painel agora avisa enquanto o administrador digita (contador `n/60`), sem bloquear a publicação.
- A **escalação da torcida** soma até mil votos por jogo, o limite padrão de uma consulta no Supabase. Quando um jogo chegar perto disso, a soma passa a ser feita dentro do banco (mais uma função para rodar no SQL Editor). *código*
- **Reações nas notícias** e **card de compartilhar do mercado** seguem como próximos recursos.
