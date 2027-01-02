-- Conferência de segurança do Supabase. Cole no SQL Editor e clique em Run:
-- todas as linhas devem vir com ok = true.
-- A última linha conta quem entra no painel: confira o número também. Para o
-- banco, toda conta é administradora, então o cadastro precisa ficar desligado em
-- Authentication → Sign In / Providers → "Allow new users to sign up".
with
  rls as (select relrowsecurity as ligada from pg_class where oid = to_regclass('public.fan_lineups')),
  liberadas as (
    -- Regras (policies) que valem para visitantes: "anon" ou "public" (= todo mundo).
    select schemaname, tablename, cmd from pg_policies where roles && array['anon', 'public']::name[]
  )
select 'votos: proteção (RLS) ligada' as item, coalesce((select ligada from rls), false) as ok
union all
select 'votos: nenhuma regra deixa visitante ler a tabela',
  not exists (select 1 from liberadas where schemaname = 'public' and tablename = 'fan_lineups' and cmd in ('SELECT', 'ALL'))
union all
select 'votos: nenhuma regra deixa visitante gravar direto (só pela função do site)',
  not exists (select 1 from liberadas where schemaname = 'public' and tablename = 'fan_lineups' and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL'))
union all
select 'votos: a soma pública não mostra aparelho nem IP',
  coalesce((select pg_get_function_result(oid) !~ '(voter_hash|ip_hash)' from pg_proc where proname = 'fan_lineup_votes' limit 1), false)
union all
select 'mercado, elenco e estatísticas: visitante só lê',
  not exists (select 1 from liberadas where schemaname = 'public' and tablename in ('transfers', 'squad_players', 'stat_sheets') and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL'))
union all
select 'capas: bucket "covers" existe', exists (select 1 from storage.buckets where id = 'covers')
union all
select 'capas: bucket "covers" é público (as fotos abrem no site)', coalesce((select public from storage.buckets where id = 'covers'), false)
union all
select 'capas: visitante não envia, troca nem apaga arquivos',
  not exists (select 1 from liberadas where schemaname = 'storage' and tablename = 'objects' and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL'))
union all
select 'painel: ' || count(*) || ' conta(s) com acesso (devem ser só as de quem publica; veja em Authentication → Users)',
  count(*) between 1 and 5 from auth.users;
