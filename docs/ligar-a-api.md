# Ligar a API-Football

Ligada em 31/12/2026, com a chave em produção e nas prévias. Este é o passo a passo, para o dia em que a chave mudar. Com ela no servidor, o resto acontece sozinho: entram os jogos, as tabelas, a escalação do técnico e o placar ao vivo.

A chave só fica em dois lugares: no painel da API-Football e no segredo do servidor. Nunca em mensagem, no código, no aplicativo ou em variável que comece com `NEXT_PUBLIC_`.

## 1. Contratar

Em [dashboard.api-football.com](https://dashboard.api-football.com), assine o plano **Pro** (7.500 consultas por dia). O gratuito dá 100 por dia e não traz a temporada atual. Copie a chave (*API Key*).

## 2. Guardar a chave no servidor

No painel da Cloudflare:

1. **Workers & Pages** → `central-do-belo` → **Settings** → **Variables and Secrets** → **Add**.
2. Tipo **Secret**, nome `API_FOOTBALL_KEY`, valor: a chave.
3. **Deploy**.
4. Se nessa tela houver um botão de alternar entre *Production* e *Previews Base*, repita em **Previews Base**: lá as prévias não enxergam os segredos da produção.

Aproveite e crie do mesmo jeito o segredo `VOTE_SALT`, com um texto aleatório qualquer (protege os votos da torcida).

**Confira logo depois:** abra o site no ar. Ele tem que continuar igual ao de sempre, porque a versão nova ainda não foi publicada. Se ele mudou, volte em **Deployments** → os três pontinhos da versão anterior → **Rollback**.

## 3. Gerar a prévia de novo

A prévia da `repaginacao` só enxerga o segredo depois de um build novo. Qualquer envio para a `repaginacao` faz isso.

## 4. Conferir

Na prévia, entre no painel e abra **Dados da API** (`/admin/dados`). A página confere a chave, o plano, os jogos, cada campeonato, as tabelas e o elenco, e diz o que fazer em cada caso. No fim há um botão **Copiar relatório**: ele traz os números de cada jogo e jogador, e é o que serve para acertar os detalhes abaixo.

Se a página disser que falta a chave, a prévia nasceu antes do segredo: o que se guarda em *Previews Base* só vale para prévias novas. Guarde a chave direto nela, com `npx wrangler preview secret put API_FOOTBALL_KEY --name <nome da prévia>` (o comando pede a chave sem mostrá-la), ou gere uma prévia nova a partir de um ramo novo.

Depois passe pelas telas: início, `/calendario`, `/tabela`, `/tabela/serie-c`, `/escalacao` e a página de um jogo.

**O que pode aparecer e não é defeito**

| O que você vê | Por quê |
| --- | --- |
| "Próximo jogo a definir" | A API ainda não publicou os jogos do ano |
| "Temporada encerrada" na tabela de 2026, com o dia em que a de 2027 começa | A tabela nova entra sozinha depois da primeira rodada |
| Sem estatísticas ou sem lance a lance | Em estaduais a API nem sempre tem; a aba some |
| "Ainda sem votos" na escalação da torcida | Os votos de exemplo saíram junto com o resto |
| O bloco do Mercado some do início | As movimentações de exemplo também saíram; ele volta com a primeira cadastrada no painel |

## 5. Ajustes finos

Tudo num arquivo só, `lib/football/api/ajustes.ts`:

- **Jogos antes da API.** O Paraibano de 2027 já está cadastrado, as nove rodadas do Belo. Falta a data de cada uma: com ela, o jogo aparece no site. Quando a API publicar o mesmo jogo, vale o que vier dela, e os votos e os links continuam.
- **Campeões e datas.** A API não diz quem foi campeão nem quando a próxima edição começa. `CHAMPIONS` e `SEASON_START` guardam as duas coisas; no fim de cada campeonato, uma linha nova em cada um.
- **Nomes e posições.** O elenco do site é o da página **Elenco** do painel, não o da API, que costuma atrasar. As correções deste arquivo só servem para um titular que o técnico escale e ainda não esteja lá; entram pelo número do jogador, que está no relatório.

## 6. Dados de exemplo

Estão desligados de vez (`SAMPLE_DATA_ALLOWED`, em `lib/football/mode.ts`): se a chave sumir um dia, o site mostra telas vazias em vez de jogos inventados. No computador de quem desenvolve, sem a chave, o exemplo continua valendo.

## No primeiro jogo de verdade

- [ ] A escalação do técnico aparece cerca de uma hora antes, com os **laterais do lado certo**. Se vierem trocados, vire `GRID_COLUMN_1_IS_LEFT` para `false` em `lib/football/api/map.ts`. É o único detalhe da API que não dá para acertar sem um jogo real.
- [ ] A barra do topo fica vermelha, com o placar andando.
- [ ] Depois do apito, a página do jogo guarda o placar final e os lances.

## Quantas consultas o site gasta

Quem consulta a API é o servidor, nunca o celular do torcedor, e cada resposta é dividida entre todos os visitantes:

| Dado | Perto de um jogo | No resto do tempo |
| --- | --- | --- |
| Jogos | 5 min durante a partida, 15 min no dia | 2 h |
| Tabela | 30 min | 2 h |
| Jogo ao vivo | 30 s | não consulta |
| Elenco (só para o relatório do painel) | 12 h | 12 h |

Se o limite do dia estiver acabando, o site espaça as consultas sozinho. Se ele acabar ou a API cair, a última resposta boa continua no ar por até uma semana. Quando algo falha, o motivo aparece em **Workers & Pages** → o projeto → **Logs**, com `[api-football]` na frente.

## Visitas em dia de jogo

O plano gratuito da Cloudflare atende **100 mil acessos por dia** e, acima disso, o site sai do ar até as 21h. Durante a partida, cada página de jogo aberta pergunta o placar a cada 45 segundos: umas **600 pessoas acompanhando o jogo inteiro** já chegam perto do limite. Antes de um jogo grande, vale assinar o plano pago dos Workers (US$ 5 por mês, com 10 milhões de acessos).

Ele também garante só **10 ms de processamento por visita**, e montar uma página custa mais do que isso. Por isso cada instância do servidor monta a página uma vez e reaproveita a cópia por até um minuto: com movimento, quase toda visita recebe a página pronta. O placar não depende disso: ele é consultado à parte, durante o jogo. Se aparecer o erro 1102 da Cloudflare, é esse limite, e a saída é o plano pago.

## Para voltar atrás

Apague o segredo `API_FOOTBALL_KEY` no mesmo lugar em que ele foi criado: calendário, tabelas e jogo ficam vazios, e as notícias seguem normais.
