-- =============================================================================
-- Central do Belo: banco da repaginação (escalação da torcida e Mercado da Bola)
--
-- COMO RODAR: Supabase → projeto → SQL Editor → New query → cole TODO este
-- arquivo → Run. Deve terminar com "Success. No rows returned".
--
-- É a junção de migrations/0003_fan_lineups.sql e migrations/0004_transfers.sql,
-- numa transação só: ou entra tudo, ou nada muda. Pode rodar mais de uma vez.
-- Só cria tabelas e funções novas; não mexe nas notícias (tabela posts).
-- Precisa do 0001 e do 0002 já rodados (o site no ar já usa os dois).
-- =============================================================================

begin;

-- Central do Belo — "Monte sua escalação"
-- Rode este arquivo no SQL Editor do projeto Supabase (depois do 0001 e do 0002).
-- Pode rodar mais de uma vez, inclusive por cima da primeira versão deste
-- arquivo (que não tinha o capitão).
--
-- Cada torcedor manda uma escalação por jogo. Não há login: o voto é ligado a
-- um identificador aleatório guardado num cookie do aparelho (voter_hash) e
-- nunca a dados pessoais. O ip_hash é um resumo irreversível do IP, usado só
-- para limitar envios em massa de um mesmo endereço.

create table if not exists fan_lineups (
  id uuid primary key default gen_random_uuid(),
  -- ID do jogo na API-Football (na prévia, o ID do jogo de exemplo).
  fixture_id bigint not null,
  formation text not null check (formation in ('4-3-3', '4-4-2', '4-2-3-1', '3-5-2', '3-4-3', '5-3-2')),
  -- Lista de { "slot": "ataque-1", "playerId": 119 }, sempre com 11 itens.
  players jsonb not null check (jsonb_typeof(players) = 'array' and jsonb_array_length(players) = 11),
  -- Capitão escolhido pelo torcedor (opcional): id do jogador.
  captain bigint,
  voter_hash text not null,
  ip_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (fixture_id, voter_hash)
);

-- Para quem rodou a primeira versão deste arquivo, sem o capitão.
alter table fan_lineups add column if not exists captain bigint;

create index if not exists fan_lineups_fixture_idx on fan_lineups (fixture_id);
create index if not exists fan_lineups_fixture_ip_idx on fan_lineups (fixture_id, ip_hash);

alter table fan_lineups enable row level security;

-- Visitantes não leem nem gravam a tabela diretamente: o envio passa pela
-- função abaixo. Só o painel (usuário autenticado) lê os votos.
drop policy if exists "admin_read_fan_lineups" on fan_lineups;
create policy "admin_read_fan_lineups" on fan_lineups
  for select
  to authenticated
  using (true);

drop policy if exists "admin_delete_fan_lineups" on fan_lineups;
create policy "admin_delete_fan_lineups" on fan_lineups
  for delete
  to authenticated
  using (true);

-- Leitura pública só do que importa para a soma (formação, jogadores e
-- capitão), sem os resumos de aparelho e IP. Usada no cartão de compartilhar
-- ("sintonia com a torcida") e no painel.
drop function if exists fan_lineup_votes(bigint);
create or replace function fan_lineup_votes(p_fixture_id bigint)
returns table (formation text, players jsonb, captain bigint)
language sql
stable
security definer
set search_path = public
as $$
  select formation, players, captain from fan_lineups where fixture_id = p_fixture_id;
$$;

revoke all on function fan_lineup_votes(bigint) from public;
grant execute on function fan_lineup_votes(bigint) to anon, authenticated;

-- Grava ou atualiza a escalação de um aparelho. Quem já votou pode trocar a
-- escalação até o apito (a rota do site barra depois do início do jogo).
-- Devolve 'ok' ou 'limite' (muitos aparelhos diferentes saindo do mesmo IP).
-- A primeira versão não recebia o capitão: tira a assinatura antiga.
drop function if exists submit_fan_lineup(bigint, text, jsonb, text, text);
create or replace function submit_fan_lineup(
  p_fixture_id bigint,
  p_formation text,
  p_players jsonb,
  p_captain bigint,
  p_voter_hash text,
  p_ip_hash text
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  same_ip int;
begin
  if not exists (
    select 1 from fan_lineups where fixture_id = p_fixture_id and voter_hash = p_voter_hash
  ) then
    select count(*) into same_ip
      from fan_lineups
      where fixture_id = p_fixture_id and ip_hash = p_ip_hash;
    -- Folga generosa: no celular muita gente sai pelo mesmo IP da operadora.
    if same_ip >= 40 then
      return 'limite';
    end if;
  end if;

  insert into fan_lineups (fixture_id, formation, players, captain, voter_hash, ip_hash)
  values (p_fixture_id, p_formation, p_players, p_captain, p_voter_hash, p_ip_hash)
  on conflict (fixture_id, voter_hash)
  do update set formation = excluded.formation,
                players = excluded.players,
                captain = excluded.captain,
                ip_hash = excluded.ip_hash,
                updated_at = now();

  return 'ok';
end;
$$;

revoke all on function submit_fan_lineup(bigint, text, jsonb, bigint, text, text) from public;
grant execute on function submit_fan_lineup(bigint, text, jsonb, bigint, text, text) to anon, authenticated;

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

commit;
