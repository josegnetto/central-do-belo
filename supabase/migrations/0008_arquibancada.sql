-- Central do Belo — "Arquibancada", a pergunta da semana
-- Rode este arquivo no SQL Editor do projeto Supabase. Pode rodar mais de uma vez.
--
-- A pergunta mais nova é a que está aberta; criar outra no painel fecha a
-- anterior. Não há login: o voto é ligado a um identificador aleatório do
-- aparelho (voter_hash), nunca a dados pessoais, como na escalação da torcida.

begin;

create table if not exists polls (
  id bigint generated always as identity primary key,
  question text not null check (char_length(question) between 5 and 120),
  -- Lista de textos, de 2 a 6 respostas.
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) between 2 and 6),
  created_at timestamptz not null default now()
);

create table if not exists poll_votes (
  poll_id bigint not null references polls (id) on delete cascade,
  choice smallint not null check (choice between 0 and 5),
  voter_hash text not null,
  ip_hash text not null,
  created_at timestamptz not null default now(),
  primary key (poll_id, voter_hash)
);

create index if not exists poll_votes_ip_idx on poll_votes (poll_id, ip_hash);

alter table polls enable row level security;
alter table poll_votes enable row level security;

-- As perguntas são públicas; só o painel cria e apaga. Os votos ninguém lê direto.
drop policy if exists "public_read_polls" on polls;
create policy "public_read_polls" on polls for select to anon, authenticated using (true);
drop policy if exists "authenticated_insert_polls" on polls;
create policy "authenticated_insert_polls" on polls for insert to authenticated with check (true);
drop policy if exists "authenticated_delete_polls" on polls;
create policy "authenticated_delete_polls" on polls for delete to authenticated using (true);

-- As últimas perguntas, da mais nova para a mais antiga, só com a soma de cada resposta.
create or replace function poll_results()
returns table (id bigint, question text, options jsonb, created_at timestamptz, counts jsonb)
language sql
stable
security definer
set search_path = public
as $$
  select p.id, p.question, p.options, p.created_at,
    (select jsonb_agg((select count(*) from poll_votes v where v.poll_id = p.id and v.choice = o.i) order by o.i)
       from generate_series(0, jsonb_array_length(p.options) - 1) as o (i))
  from polls p
  order by p.id desc
  limit 13;
$$;

revoke all on function poll_results() from public;
grant execute on function poll_results() to anon, authenticated;

-- Grava ou troca o voto de um aparelho. Devolve 'ok', 'fechada' (não é a pergunta
-- aberta) ou 'limite' (muitos aparelhos diferentes saindo do mesmo endereço).
create or replace function submit_poll_vote(p_poll_id bigint, p_choice int, p_voter_hash text, p_ip_hash text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  current_id bigint;
  choices int;
  same_ip int;
begin
  select p.id, jsonb_array_length(p.options) into current_id, choices from polls p order by p.id desc limit 1;
  if current_id is distinct from p_poll_id or p_choice < 0 or p_choice >= choices then
    return 'fechada';
  end if;

  if not exists (select 1 from poll_votes where poll_id = p_poll_id and voter_hash = p_voter_hash) then
    select count(*) into same_ip from poll_votes where poll_id = p_poll_id and ip_hash = p_ip_hash;
    -- Folga generosa: no celular muita gente sai pelo mesmo endereço da operadora.
    if same_ip >= 40 then
      return 'limite';
    end if;
  end if;

  insert into poll_votes (poll_id, choice, voter_hash, ip_hash)
  values (p_poll_id, p_choice, p_voter_hash, p_ip_hash)
  on conflict (poll_id, voter_hash) do update set choice = excluded.choice, ip_hash = excluded.ip_hash;
  return 'ok';
end;
$$;

revoke all on function submit_poll_vote(bigint, int, text, text) from public;
grant execute on function submit_poll_vote(bigint, int, text, text) to anon, authenticated;

-- A primeira pergunta já entra aberta.
insert into polls (question, options)
select 'Qual time do Belo você queria ter visto jogar?',
  '["O tri de 1968, 69 e 70", "O que venceu o Flamengo em 1980", "O campeão de 1998, com 44 mil na torcida", "O campeão da Série D em 2013"]'::jsonb
where not exists (select 1 from polls);

commit;

-- O site passa a enxergar as tabelas novas na hora.
notify pgrst, 'reload schema';

select 'Arquibancada pronta: ' || question as resultado from polls order by id desc limit 1;
