# Checklist de lançamento — Central do Belo

Troca da `repaginacao` para o `main` (produção). Marque cada item quando estiver
feito. **Quem**: *você* = quem administra o projeto; *cliente* = quem decide e
paga; *código* = precisa de uma mudança no repositório.

Última verificação técnica: 23/12/2026, depois da integração com a API, do jogo ao vivo, do aviso de escalação e da abertura animada.

---

## 0. O que as checagens técnicas já confirmaram

| Verificação | Resultado |
|---|---|
| Lighthouse (celular), 7 páginas, **com a abertura animada** | Acessibilidade **100**, Boas práticas **100**, SEO **100** (a página de jogo fica fora do Google enquanto os dados forem de exemplo, de propósito); desempenho **83 a 95** |
| axe-core (WCAG 2.1 AA), 20 páginas, computador e celular, mais o jogo ao vivo | **0 violações** |
| Links internos | **0 quebrados** |
| Erros de console | Nenhum, com e sem jogo ao vivo |
| Estouro de largura | Nenhum, de **320 px** a 1440 px (320, 340, 360, 375, 390, 414, 768, 820, 1024, 1440) |
| SEO: título, descrição, canonical, Open Graph, `lang`, um único `h1` | Ok em todas as páginas indexáveis |
| Dados estruturados | `WebSite`, `NewsMediaOrganization`, `NewsArticle` e `BreadcrumbList` válidos |
| `robots.txt`, `sitemap.xml`, `ads.txt` | Ok (o sitemap inclui `/mercado`, `/calendario`, `/tabela`, `/escalacao`) |
| Cabeçalhos de segurança | `nosniff`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` em todas as respostas |
| Integração com a API-Football | Testada contra uma API falsa no mesmo formato: todas as telas com os dados dela, placar ao vivo, e **nenhuma consulta extra** ao navegar por mais 7 páginas; com a API fora do ar, nenhuma página quebra |
| Build do Cloudflare (`opennextjs-cloudflare build`) | Passa. Worker com **~2,4 MB comprimidos** (limite do plano gratuito: 3 MB) |

O desempenho de 83 a 95 vem da simulação de rede lenta do Lighthouse. Sem a
abertura animada, a mesma medição dá 88 a 95.

---

## 1. Bloqueios (sem isso não vai para o `main`)

- [ ] **Cliente aprova o preview** inteiro (home, mercado, calendário, tabela, escalação, painel). *cliente*
- [ ] **API-Football contratada** (plano pago, ~7.500 consultas por dia). *cliente*
- [x] **Integração com a API feita** (`lib/football/api/`): jogos, tabela, elenco, escalação do técnico e jogo ao vivo. Ligas Paraibano `603` e Série C `75`, Botafogo-PB `1197`. Testada contra uma API falsa com o mesmo formato de resposta; falta só a chave de verdade. *código*
- [ ] **Ligar a API** (Cloudflare → Workers → este projeto → Settings → Variables), depois um novo deploy: *você*
  - `API_FOOTBALL_KEY` como **Secret** (tipo "Secret", nunca "Text"; nunca com prefixo `NEXT_PUBLIC_`);
  - `NEXT_PUBLIC_FOOTBALL_DATA` = `api` (tipo "Text").
  Com isso somem o aviso "Dados de exemplo", a etiqueta "exemplo" da barra e o botão "Simular jogo ao vivo"; o elenco do "Monte sua escalação" passa a ser o da API.
  Confira depois do deploy: `curl -s https://SEU-DOMINIO/calendario | grep -c "Dados de exemplo"` deve dar `0`.
  Para voltar aos dados de exemplo: apagar `NEXT_PUBLIC_FOOTBALL_DATA` e fazer novo deploy.
- [ ] **Primeiro jogo real, conferir na página do jogo:** *você*
  - **Laterais no lado certo** no campo "Do técnico". Se aparecerem trocados (LE no lugar do LD), virar `GRID_COLUMN_1_IS_LEFT` para `false` em `lib/football/api/map.ts`. É o único detalhe da API que não dá para calibrar sozinho.
  - O que a API entrega para o **Paraibano**: em estaduais ela pode não ter estatísticas, lances ou escalação. O site se adapta (sem estatísticas, a aba some; sem escalação, o campo "Do técnico" e o aviso "Saiu a escalação" não aparecem), mas é bom saber antes de prometer ao leitor.
- [ ] **Consumo da API no primeiro dia** (painel da API-Football): cada consulta fica guardada no servidor (jogos 15 min, tabela 30 min, elenco 12 h, ao vivo 30 s) e é dividida entre todos os visitantes; o esperado é bem abaixo do limite. Se estiver alto, avisar. *você*
- [ ] **Posições do elenco** (opcional): a API só separa goleiro, defensor, meia e atacante. Para o montador sugerir laterais e volantes nas vagas certas, preencher `POSITION_OVERRIDES` em `lib/football/api/map.ts` com o id de cada um. *código*
- [ ] **Outras competições** (Copa do Brasil, Copa do Nordeste): hoje o site mostra só Paraibano e Série C; jogos de outras ligas são ignorados. Para incluir, é um cadastro em `COMPETITIONS` (`lib/football/sample.ts`). *código, se o cliente quiser*
- [ ] **Decisão, se a API atrasar:** esperar, ou lançar só com as notícias e esconder Calendário, Tabela, Escalação e Mercado. *você + cliente*

## 2. Banco de dados (Supabase)

- [x] **Banco da repaginação:** no SQL Editor do Supabase, colar e rodar **`supabase/repaginacao.sql`** (0003 e 0004 juntos, numa transação só). *você*
  O `0001` e o `0002` já rodaram (o site no ar usa os dois); só rode-os de novo num projeto Supabase novo.
  Todos os arquivos podem rodar mais de uma vez, inclusive por cima da primeira versão do 0003 (antes, o 0003 atual falhava nesse caso com `column "captain" does not exist`). Testado em Postgres 16 nos três cenários.
- [x] **Conferir:** rodar `supabase/conferir-repaginacao.sql` no SQL Editor; todas as linhas devem vir com `ok = true`. *você* Feito em 23/12/2026: tudo `ok`.
- [x] RLS ligada nas três tabelas (última linha da conferência). *você*
  ```sql
  select tablename, rowsecurity from pg_tables
  where schemaname = 'public' and tablename in ('posts', 'fan_lineups', 'transfers');
  ```
  Esperado: `true` nas três.
- [ ] **Segurança dos votos e das capas:** rodar `supabase/conferir-seguranca.sql` no SQL Editor; todas as linhas devem vir com `ok = true`. Confere que nenhuma regra deixa visitante ler ou gravar a tabela de votos, que a soma pública não mostra aparelho nem IP, e que o bucket `covers` existe, é público para leitura e só o painel envia arquivos. *você*
- [ ] **Backups:** o plano gratuito do Supabase não tem (conferido em 23/12/2026). Cópia diária criptografada pelo GitHub Actions: seguir **`docs/backup-do-banco.md`** (dois segredos no GitHub e o workflow no `main`) e conferir a primeira execução. *você*

## 3. Variáveis de ambiente (Cloudflare → Workers → este projeto → Settings → Variables)

As `NEXT_PUBLIC_*` entram **no build**: depois de mudar qualquer uma, faça um novo deploy.

| Variável | Obrigatória | Para quê |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | **sim** | Endereço final (`https://...`, sem barra no fim). Sem ela, sitemap, `robots.txt`, dados estruturados e imagem de compartilhamento saem com `localhost:3000` |
| `NEXT_PUBLIC_SUPABASE_URL` | **sim** | Sem ela e a chave abaixo, em produção o site mostra "Nenhuma publicação ainda" |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **sim** | Chave pública do Supabase |
| `NEXT_PUBLIC_CONTACT_EMAIL` | **sim** | E-mail que receba mensagens: exigido pelo AdSense/Google Ads e pela LGPD; sem ele o bloco some das páginas de contato e privacidade |
| `NEXT_PUBLIC_GSC_VERIFICATION` | para o Search Console | Código de verificação da propriedade |
| `NEXT_PUBLIC_GA_ID` (ou `NEXT_PUBLIC_GA_MEASUREMENT_ID`) | para medir audiência | O código aceita os dois nomes: use só um |
| `NEXT_PUBLIC_ADSENSE_CLIENT_ID` | para anúncios | `ca-pub-...` |
| `NEXT_PUBLIC_ADSENSE_SLOT_HOME_TOP`, `..._ARTICLE_BOTTOM`, `..._CATEGORY_BOTTOM`, `..._PUBLICACOES_BOTTOM` | para anúncios | Um bloco de anúncio por posição |
| `VOTE_SALT` | recomendada | Texto aleatório secreto; sem ele vale um valor padrão público |
| `API_FOOTBALL_KEY` | **sim**, quando a API entrar | Chave da API-Football. Tipo **Secret** do Worker |
| `NEXT_PUBLIC_FOOTBALL_DATA` | **sim**, quando a API entrar | `api` liga os dados reais; sem ela, o site usa os de exemplo |

- [ ] Todas as obrigatórias preenchidas e um novo deploy feito. *você*

## 4. Fusão no Git

- [ ] O último commit da `repaginacao` é exatamente o que o cliente aprovou no preview. *você*
- [ ] **Marca de segurança** do estado atual da produção: `git tag antes-da-repaginacao main && git push origin antes-da-repaginacao`. *você*
- [ ] Fusão: `git checkout main && git merge --no-ff repaginacao && git push origin main`. *você*
- [ ] Build do Cloudflare acompanhado até o fim. *você*
- [ ] **Plano de volta:** no painel da Cloudflare, versão anterior do Worker em *Deployments* → *Rollback* (imediato, sem mexer no Git). *você*

## 5. Teste de fumaça no ar (uns 15 minutos)

No **computador** e no **celular**:

- [ ] Home: manchetes passam, fotos nítidas, nenhum texto de teste ("Espaço reservado", "exemplo"), e **sem** o botão "Simular jogo ao vivo".
- [ ] Abrir uma matéria, rolar até o fim, compartilhar.
- [ ] `/noticias`, `/raio-x-pre-jogo`, `/analise-pos-jogo`, `/publicacoes` e a busca.
- [ ] `/calendario`, `/tabela` e `/tabela/serie-c` com dados reais, sem aviso de exemplo.
- [ ] `/mercado`: filtros, etiquetas CHEGA e SAI.
- [ ] **Escalação:** montar o time, marcar capitão, **Enviar para o CDB** (deve gravar), compartilhar.
- [ ] **Adesivo no story do Instagram**, no iPhone e no Android (copiar e colar; se falhar, salvar e usar o adesivo de Foto). *só dá para testar no aparelho*
- [ ] Colar um link `/e/...` no WhatsApp: a prévia mostra a arte "Monte o seu Botafogo-PB" e, no texto, o esquema, o capitão e os 11 do torcedor.
- [ ] `/contratacoes` redireciona para `/publicacoes`; uma página inexistente mostra o 404 do site.
- [ ] `/robots.txt`, `/sitemap.xml` e `/ads.txt` com o domínio certo.
- [ ] Cabeçalhos: `curl -sI https://SEU-DOMINIO/ | grep -iE "x-content|x-frame|referrer|permissions"` mostra os quatro.

**Painel (`/admin`):**

- [ ] Login e sair.
- [ ] Criar uma matéria de teste (rascunho → agendada → publicada), com capa; depois apagar.
- [ ] Cadastrar uma **chegada confirmada** no Mercado: o jogador aparece em `/mercado` **e** no "Monte sua escalação". Mudar para "Em negociação": some do montador. Apagar o teste.
- [ ] `/admin/escalacao` mostra a escalação da torcida depois de um voto de teste.

## 6. Google (depois de no ar)

- [ ] **Search Console:** verificar a propriedade, enviar `https://SEU-DOMINIO/sitemap.xml`, pedir indexação de `/mercado`, `/calendario`, `/tabela` e `/escalacao`. *você*
- [ ] Acompanhar `/contratacoes` (antiga editoria Scout) no Search Console: deve aparecer como redirecionamento, sem erro 404. *você*
- [ ] **AdSense / Google Ads:** e-mail de contato visível, Política de Privacidade e Política Editorial no ar, `ads.txt` correto, banner de cookies funcionando; pedir a revisão do site. *você*
  Não existe número oficial de matérias exigido, mas o site deve ter **conteúdo original suficiente** publicado antes do pedido (matérias com texto próprio, imagens com crédito).
- [ ] **Analytics:** a visita de teste aparece em tempo real. *você*

## 7. Primeira semana

- [ ] **HSTS** ligado na Cloudflare (SSL/TLS → Edge Certificates) e *Always Use HTTPS*. *você*
- [ ] **Cota de imagens:** o redimensionamento das capas usa a cota de transformações da Cloudflare (5.000 por mês no plano gratuito). Olhar o consumo depois de uma semana. *você*
- [ ] **Tamanho do Worker:** ~2,4 MB comprimidos; o plano gratuito da Cloudflare aceita até 3 MB e o deploy **falha** acima disso. Para caber, a prévia dos links de escalação usa uma arte fixa (a imagem com o time desenhado era gerada no servidor e sozinha somava ~0,8 MB). Conferir a cada recurso novo com `npx opennextjs-cloudflare build && npx wrangler deploy --dry-run --outdir /tmp/w` (linha "gzip"). Com o plano pago (US$ 5/mês, limite de 10 MB), a imagem personalizada pode voltar. *você*
- [ ] **Consumo da API-Football** contra o limite de 7.500 por dia. *você*
- [ ] **CSP (política de segurança de conteúdo):** de propósito ficou de fora, porque AdSense e Analytics carregam scripts de vários domínios. Fazer numa etapa própria, primeiro em modo de relatório. *código*

---

## Pendências conhecidas (não bloqueiam)

- O teste de **colar o adesivo no Instagram** e o **salvamento no banco** de votos e mercado não foram feitos por falta de acesso a aparelho e ao Supabase real; entram no teste de fumaça.
- Títulos de matérias com mais de ~60 caracteres aparecem cortados no Google. O painel agora avisa enquanto o administrador digita (contador `n/60`), sem bloquear a publicação.
- **Reações nas notícias** e **card de compartilhar do mercado** seguem como próximos recursos.
