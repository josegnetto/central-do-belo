-- Conferência depois de rodar repaginacao.sql e migrations/0005_squad.sql. Cole no
-- SQL Editor e clique em Run: todas as linhas devem vir com ok = true.
with rls as (
  select relname, relrowsecurity from pg_class
  where relnamespace = 'public'::regnamespace and relname in ('posts', 'fan_lineups', 'transfers', 'squad_players')
)
select 'tabela de votos da torcida (fan_lineups)' as item, to_regclass('public.fan_lineups') is not null as ok
union all
select 'voto com capitão (coluna captain)',
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'fan_lineups' and column_name = 'captain')
union all
select 'envio do voto (função submit_fan_lineup, versão com capitão)',
  exists (select 1 from pg_proc where proname = 'submit_fan_lineup' and pronargs = 6)
union all
select 'versão antiga do envio removida',
  not exists (select 1 from pg_proc where proname = 'submit_fan_lineup' and pronargs = 5)
union all
select 'soma pública dos votos (função fan_lineup_votes)', exists (select 1 from pg_proc where proname = 'fan_lineup_votes')
union all
select 'tabela do Mercado (transfers)', to_regclass('public.transfers') is not null
union all
select 'Mercado: camisa e id estável (shirt_number, seq)',
  (select count(*) = 2 from information_schema.columns
   where table_schema = 'public' and table_name = 'transfers' and column_name in ('shirt_number', 'seq'))
union all
select 'tabela do elenco (squad_players)', to_regclass('public.squad_players') is not null
union all
select 'proteção (RLS) em posts, fan_lineups, transfers e squad_players', (select count(*) = 4 and bool_and(relrowsecurity) from rls);
