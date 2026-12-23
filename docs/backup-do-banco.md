# Backup do banco (Supabase)

O plano gratuito do Supabase **não faz backup**. Este projeto faz um por conta
própria, de graça, pelo GitHub Actions (`.github/workflows/backup-supabase.yml`):

- todo dia às 3h17 de Brasília (e quando alguém pedir à mão);
- exporta papéis, estrutura e dados do banco (notícias, votos da torcida, mercado);
- **criptografa** o arquivo antes de guardar (o repositório é público, e os
  arquivos guardados pelo Actions podem ser baixados por qualquer conta do GitHub);
- guarda cada cópia por **30 dias** em Actions → "Backup do Supabase" → cada execução → *Artifacts*.

**Não entram** os arquivos de imagem do Storage (as capas): o banco guarda só o
endereço delas. As imagens continuam no Supabase; uma cópia delas é outra etapa.

---

## Configurar (uma vez, uns 10 minutos)

### 1. Endereço de conexão do banco

1. No Supabase, abra o projeto e clique em **Connect** (no alto da página).
2. Escolha **Session pooler** e copie a **URI**. Ela tem este formato:
   `postgresql://postgres.xxxxxxxx:[YOUR-PASSWORD]@aws-0-sa-east-1.pooler.supabase.com:5432/postgres`
   (use o *Session pooler*, não o *Direct connection*: o GitHub não alcança a conexão direta.)
3. Troque `[YOUR-PASSWORD]` pela senha do banco. Se ninguém souber a senha, gere
   uma nova em **Database → Settings → Reset database password**. O site não usa
   essa senha (usa as chaves da API), então trocá-la não derruba nada.

### 2. Senha da criptografia

Crie uma senha longa (uma frase de 5 ou 6 palavras serve) e **guarde num
gerenciador de senhas**, de preferência em dois lugares (você e o cliente).
**Sem ela, nenhuma cópia pode ser aberta**, nem por nós.

### 3. Cadastrar no GitHub

No repositório: **Settings → Secrets and variables → Actions → New repository secret**.

| Nome | Valor |
|---|---|
| `SUPABASE_DB_URL` | a URI do passo 1, já com a senha |
| `BACKUP_PASSPHRASE` | a senha do passo 2 |

### 4. Primeira execução

O GitHub só roda tarefas agendadas que estão no `main`. Com o arquivo do
workflow no `main`: **Actions → Backup do Supabase → Run workflow**. Em um ou dois
minutos a execução fica verde e, embaixo, aparece o arquivo
`central-do-belo-AAAA-MM-DD`.

Se uma execução falhar, o GitHub manda e-mail para quem configurou.

---

## Restaurar

Em um computador com o [Supabase CLI](https://supabase.com/docs/guides/cli) ou o
`psql` instalado, e o `gpg`:

1. Baixe o arquivo da execução desejada (Actions → a execução → *Artifacts*) e descompacte o `.zip`.
2. Abra com a senha:
   ```bash
   gpg -d central-do-belo-AAAA-MM-DD.tar.gz.gpg | tar -xzf -
   ```
   Saem `roles.sql`, `schema.sql` e `data.sql`.
3. Restaure, de preferência num **projeto Supabase novo** (e depois aponte o site para ele):
   ```bash
   psql --single-transaction --variable ON_ERROR_STOP=1 \
     --file roles.sql \
     --file schema.sql \
     --command 'SET session_replication_role = replica' \
     --file data.sql \
     --dbname "URI_DO_PROJETO_NOVO"
   ```
4. Recrie o bucket `covers` e suba as imagens, se elas também tiverem se perdido.

O ciclo exportar → criptografar → abrir → restaurar foi testado num Postgres 16
com uma cópia do banco do site: os dados voltaram idênticos, e o arquivo não abre
com a senha errada.
