-- =============================================================================
-- Central do Belo: estatísticas dos jogadores (página "Estatísticas" do painel)
--
-- COMO RODAR: Supabase → projeto → SQL Editor → New query → cole TODO este
-- arquivo → Run. No fim aparece "33 jogadores na planilha da Série C 2026".
--
-- Cada linha é uma folha: a de um jogo, ou a planilha com o total de uma
-- competição até um certo dia. O site soma as folhas.
--
-- Pode rodar mais de uma vez: a planilha da Série C 2026 só entra se ainda não
-- existir, e nada do que mudou no painel é desfeito. Não mexe em nenhuma outra
-- tabela. Precisa do 0001 já rodado.
-- =============================================================================

begin;

create table if not exists stat_sheets (
  -- "2026:serie-c:total" (planilha) ou "2027:paraibano:1234" (jogo): uma só de cada.
  id text primary key check (char_length(id) between 5 and 80),
  season smallint not null check (season between 2000 and 2100),
  competition text not null check (competition ~ '^[a-z0-9-]{2,40}$'),
  competition_name text not null check (char_length(competition_name) between 2 and 60),
  -- O jogo no site. Vazio na planilha com o total da competição.
  fixture_id bigint,
  title text not null check (char_length(title) between 2 and 120),
  -- O dia do jogo; na planilha, até que dia ela conta.
  happened_on date not null,
  -- [{ name, games, minutes, goals, assists, yellow, red }]
  lines jsonb not null check (jsonb_typeof(lines) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists stat_sheets_set_updated_at on stat_sheets;
create trigger stat_sheets_set_updated_at
  before update on stat_sheets
  for each row
  execute function set_updated_at();

alter table stat_sheets enable row level security;

grant select on stat_sheets to anon, authenticated;
grant insert, update, delete on stat_sheets to authenticated;

-- Leitura pública: os números aparecem na página "Estatísticas".
drop policy if exists "public_read_stat_sheets" on stat_sheets;
create policy "public_read_stat_sheets" on stat_sheets
  for select
  to anon, authenticated
  using (true);

-- Administradores (únicos usuários autenticados do projeto) lançam e corrigem.
drop policy if exists "authenticated_manage_stat_sheets" on stat_sheets;
create policy "authenticated_manage_stat_sheets" on stat_sheets
  for all
  to authenticated
  using (true)
  with check (true);

-- Os números da primeira fase da Série C de 2026, passados pela redação.
insert into stat_sheets (id, season, competition, competition_name, title, happened_on, lines)
select '2026:serie-c:total', 2026, 'serie-c', 'Série C', 'Série C 2026', date '2026-08-29',
  jsonb_agg(
    jsonb_build_object(
      'name', name, 'games', games, 'minutes', minutes, 'goals', goals,
      'assists', assists, 'yellow', yellow, 'red', red
    )
    order by minutes desc
  )
from (
  values
    ('Rodolfo', 17, 1430, 6, 5, 4, 0),
    ('Yan Souto', 15, 1296, 1, 1, 3, 0),
    ('Nenê', 14, 1203, 7, 5, 4, 0),
    ('Igor Maduro', 15, 1180, 1, 3, 1, 0),
    ('Igor Morais', 14, 1179, 0, 0, 4, 0),
    ('Luiz Daniel', 12, 1080, 0, 0, 0, 0),
    ('Jhonata Varela', 15, 1051, 0, 0, 2, 0),
    ('PK', 12, 880, 0, 0, 3, 0),
    ('Diogo Mateus', 14, 838, 0, 1, 3, 0),
    ('Dudu Nardini', 9, 799, 0, 0, 0, 0),
    ('Henrique Dourado', 15, 773, 0, 1, 1, 0),
    ('Dudu Hatamoto', 13, 770, 2, 0, 1, 0),
    ('Erick', 9, 597, 0, 0, 1, 0),
    ('Bull', 10, 578, 0, 1, 3, 1),
    ('Max Walef', 6, 540, 0, 0, 0, 0),
    ('Gustavo Silva', 14, 511, 1, 0, 2, 0),
    ('Felipe Azevedo', 7, 506, 1, 0, 0, 0),
    ('Kayon', 12, 497, 3, 0, 0, 0),
    ('Saimon', 7, 481, 1, 0, 2, 0),
    ('Octávio', 7, 419, 0, 0, 3, 0),
    ('Thallyson', 12, 417, 0, 0, 4, 1),
    ('Gabriel Tota', 9, 353, 0, 1, 1, 0),
    ('Giovanni', 11, 318, 2, 0, 1, 0),
    ('Lucas Cândido', 6, 286, 2, 0, 2, 0),
    ('Léo Pereira', 4, 193, 0, 0, 1, 0),
    ('Diego Tavares', 4, 142, 0, 1, 1, 0),
    ('Jonas Toró', 4, 133, 0, 0, 0, 0),
    ('Júlio Vaz', 6, 118, 0, 0, 0, 0),
    ('Leandro', 1, 90, 0, 0, 1, 0),
    ('Caio Garcia', 3, 85, 0, 0, 0, 0),
    ('Anderson Chaves', 4, 56, 0, 0, 0, 0),
    ('Gustavo Balotelli', 1, 10, 0, 0, 0, 0),
    ('Lucas Matheus', 1, 1, 0, 0, 0, 0)
) as sheet (name, games, minutes, goals, assists, yellow, red)
on conflict (id) do nothing;

-- Quem rodou a primeira versão deste arquivo tinha estes dois nomes abreviados.
update stat_sheets
set lines = replace(replace(lines::text, '"D. Nardini"', '"Dudu Nardini"'), '"D. Tavares"', '"Diego Tavares"')::jsonb
where id = '2026:serie-c:total' and (lines::text like '%"D. Nardini"%' or lines::text like '%"D. Tavares"%');

commit;

-- O site passa a enxergar a tabela nova na hora.
notify pgrst, 'reload schema';

select jsonb_array_length(lines) || ' jogadores na planilha da Série C 2026' as resultado
from stat_sheets where id = '2026:serie-c:total';
