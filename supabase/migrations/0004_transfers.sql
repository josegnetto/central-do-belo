-- Mercado da Bola: chegadas e saídas de jogadores do Botafogo-PB.
--
-- Cada linha é uma movimentação cadastrada pela redação no painel
-- (/admin/mercado). Os clubes ficam como texto (o painel sugere os mais comuns,
-- mas aceita qualquer nome); o lado do Botafogo-PB é sempre preenchido com
-- "Botafogo-PB": numa chegada, é o clube de destino; numa saída, o de origem.
--
-- Pode rodar mais de uma vez: tudo é "if not exists" / "drop ... if exists".

create table if not exists transfers (
  id uuid primary key default gen_random_uuid(),
  player_name text not null check (char_length(player_name) between 2 and 80),
  position text not null check (position in ('GOL', 'ZAG', 'LAT', 'VOL', 'MEI', 'ATA')),
  age smallint check (age between 14 and 50),
  direction text not null check (direction in ('chegada', 'saida')),
  from_club text not null check (char_length(from_club) between 2 and 60),
  to_club text not null check (char_length(to_club) between 2 and 60),
  kind text not null check (kind in ('contratacao', 'emprestimo', 'retorno', 'fim_contrato', 'venda', 'rescisao')),
  status text not null check (status in ('negociando', 'confirmado', 'encerrado')),
  season smallint not null check (season between 2000 and 2100),
  happened_on date not null default current_date,
  source_url text,
  article_url text,
  notes text check (char_length(notes) <= 280),
  -- Número da camisa de quem chega (opcional): é o que aparece no campo do
  -- "Monte sua escalação". Vazio = o site escolhe um número livre.
  shirt_number smallint check (shirt_number between 1 and 99),
  -- Identificador numérico estável: vira o id do jogador no "Monte sua
  -- escalação" (os votos guardam números, não nomes).
  seq integer generated always as identity,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Para quem já criou a tabela com a versão anterior desta migração.
alter table transfers add column if not exists shirt_number smallint check (shirt_number between 1 and 99);
alter table transfers add column if not exists seq integer generated always as identity;

create index if not exists transfers_season_date_idx on transfers (season, happened_on desc);

drop trigger if exists transfers_set_updated_at on transfers;
create trigger transfers_set_updated_at
  before update on transfers
  for each row
  execute function set_updated_at();

alter table transfers enable row level security;

-- Leitura pública: o mercado é informação aberta no site.
drop policy if exists "public_read_transfers" on transfers;
create policy "public_read_transfers" on transfers
  for select
  to anon, authenticated
  using (true);

-- Administradores (únicos usuários autenticados do projeto) cadastram e editam.
drop policy if exists "authenticated_manage_transfers" on transfers;
create policy "authenticated_manage_transfers" on transfers
  for all
  to authenticated
  using (true)
  with check (true);
