-- Mercado da Bola: as chegadas e saídas do Botafogo-PB de outubro a dezembro de
-- 2026, na montagem do elenco de 2027. Cada linha tem a notícia de onde saiu.
--
-- Pode rodar mais de uma vez: quem já está cadastrado na temporada (mesmo nome e
-- mesmo sentido) é pulado, e nada do que a redação editou no painel é trocado.
-- Depois de rodar, tudo se edita ou se apaga em /admin/mercado.

begin;

insert into transfers (
  player_name, position, age, direction, from_club, to_club, kind, status, season,
  happened_on, notes, source_url, article_url, created_at
)
select
  player_name, position, age, direction, from_club, to_club, kind, 'confirmado', 2027,
  happened_on, notes, source_url, article_url, now() - (100 - place) * interval '1 second'
from (
  values
    (1, date '2026-10-09', 'Luiz Daniel', 'GOL', null::smallint, 'saida', 'Botafogo-PB', 'Não informado', 'rescisao', 'Campeão paraibano de 2026, fez 29 jogos no ano.', 'https://boainformacao.com.br/2026/10/botafogo-pb-dispensa-goleiro-e-antecipa-ferias-de-zagueiro/', null::text),
    (2, '2026-11-16', 'Nenê', 'MEI', 45, 'saida', 'Botafogo-PB', 'Não informado', 'fim_contrato', 'Artilheiro do Belo em 2026, com 10 gols em 33 jogos. O clube não descarta uma volta na Série C.', 'https://www.clickpb.com.br/esporte/nao-ceo-seguira-clube.html', '/noticias/14-reforcos-em-uma-semana-o-belo-trocou-o-elenco-mas-nao-o-patamar'),
    (3, '2026-11-19', 'Caio Garcia', 'VOL', 22, 'chegada', 'Flamengo', 'Botafogo-PB', 'contratacao', 'Estava emprestado desde 2025 e assinou em definitivo até o fim da Série C de 2027.', 'https://blogdomarciorangel.com.br/2026/11/19/botafogo-pb-chega-a-10-nomes-para-2027-apos-acertar-permanencia-definitiva-de-caio-garcia/', null),
    (4, '2026-11-25', 'Léo Pereira', 'LAT', 28, 'chegada', 'Água Santa', 'Botafogo-PB', 'contratacao', 'Estava emprestado em 2026 e fica em definitivo para 2027.', 'https://soesporte.com.br/elenco-do-botafogo-pb-conta-com-12-jogadores/', null),
    (5, '2026-11-27', 'Breyner Camilo', 'ATA', null, 'saida', 'Botafogo-PB', 'Não informado', 'rescisao', 'Contrato encerrado pela Justiça do Trabalho.', 'https://www.reporterpb.com.br/noticia/esportes/2026/12/02/atacante-breyner-camilo-consegue-rescisao-indireta-na-justica-do-trabalho-e-encerra-vinculo-com-o-botafogo-pb/195268.html', null),
    (6, '2026-12-01', 'Nino Paraíba', 'LAT', 40, 'chegada', 'Londrina', 'Botafogo-PB', 'contratacao', null, 'https://pbesportes.net/2026/12/01/botafogo-pb-anuncia-pacote-de-reforcos-com-nino-paraiba-rokenedy-e-andre-coutinho-para-2027/', '/noticias/14-reforcos-em-uma-semana-o-belo-trocou-o-elenco-mas-nao-o-patamar'),
    (7, '2026-12-01', 'Rokenedy', 'GOL', 24, 'chegada', 'Santa Cruz', 'Botafogo-PB', 'contratacao', null, 'https://pbesportes.net/2026/12/01/botafogo-pb-anuncia-pacote-de-reforcos-com-nino-paraiba-rokenedy-e-andre-coutinho-para-2027/', '/noticias/14-reforcos-em-uma-semana-o-belo-trocou-o-elenco-mas-nao-o-patamar'),
    (8, '2026-12-01', 'André Coutinho', 'MEI', 26, 'chegada', 'Paraná', 'Botafogo-PB', 'contratacao', null, 'https://pbesportes.net/2026/12/01/botafogo-pb-anuncia-pacote-de-reforcos-com-nino-paraiba-rokenedy-e-andre-coutinho-para-2027/', '/noticias/14-reforcos-em-uma-semana-o-belo-trocou-o-elenco-mas-nao-o-patamar'),
    (9, '2026-12-02', 'Saimon', 'ZAG', null, 'saida', 'Botafogo-PB', 'Não informado', 'rescisao', 'Contrato encerrado pela Justiça do Trabalho. A data é a da notícia.', 'https://www.reporterpb.com.br/noticia/esportes/2026/12/02/atacante-breyner-camilo-consegue-rescisao-indireta-na-justica-do-trabalho-e-encerra-vinculo-com-o-botafogo-pb/195268.html', null),
    (10, '2026-12-02', 'Gabriel Tota', 'MEI', null, 'saida', 'Botafogo-PB', 'Não informado', 'rescisao', 'Contrato encerrado pela Justiça do Trabalho. A data é a da notícia.', 'https://www.reporterpb.com.br/noticia/esportes/2026/12/02/atacante-breyner-camilo-consegue-rescisao-indireta-na-justica-do-trabalho-e-encerra-vinculo-com-o-botafogo-pb/195268.html', null),
    (11, '2026-12-02', 'Athirson', 'VOL', 23, 'chegada', 'Porto Vitória', 'Botafogo-PB', 'emprestimo', 'Empréstimo até o fim da Série C.', 'https://pbesportes.net/2026/12/02/botafogo-pb-anuncia-pacote-com-tres-reforcos-e-define-agenda-de-jogos-treino-para-a-temporada-2027/', '/noticias/14-reforcos-em-uma-semana-o-belo-trocou-o-elenco-mas-nao-o-patamar'),
    (12, '2026-12-02', 'Matheusinho', 'MEI', null, 'chegada', 'Floresta', 'Botafogo-PB', 'contratacao', null, 'https://pbesportes.net/2026/12/02/botafogo-pb-anuncia-pacote-com-tres-reforcos-e-define-agenda-de-jogos-treino-para-a-temporada-2027/', '/noticias/14-reforcos-em-uma-semana-o-belo-trocou-o-elenco-mas-nao-o-patamar'),
    (13, '2026-12-02', 'Orlando Colmán', 'MEI', 24, 'chegada', 'Sol de América', 'Botafogo-PB', 'contratacao', 'Paraguaio, joga também pelas pontas.', 'https://pbesportes.net/2026/12/02/botafogo-pb-anuncia-pacote-com-tres-reforcos-e-define-agenda-de-jogos-treino-para-a-temporada-2027/', '/noticias/14-reforcos-em-uma-semana-o-belo-trocou-o-elenco-mas-nao-o-patamar'),
    (14, '2026-12-03', 'Júnior Dindê', 'VOL', 31, 'chegada', 'Tirol', 'Botafogo-PB', 'contratacao', 'Jogou pelo Serra Branca em 2026.', 'https://pbesportes.net/2026/12/03/botafogo-pb-anuncia-a-contratacao-do-volante-junior-dinde-ex-serra-branca/', '/noticias/14-reforcos-em-uma-semana-o-belo-trocou-o-elenco-mas-nao-o-patamar'),
    (15, '2026-12-03', 'Ruan Carlos', 'ATA', 33, 'chegada', 'Capital-DF', 'Botafogo-PB', 'contratacao', 'Centroavante, com passagens por Internacional, Grêmio e Fortaleza.', 'https://pbesportes.net/2026/12/03/botafogo-pb-anuncia-contratacao-do-atacante-ruan-carlos-ex-abc-e-amazonas/', null),
    (16, '2026-12-03', 'Júnior Sergipano', 'ZAG', 26, 'chegada', 'Blumenau', 'Botafogo-PB', 'contratacao', null, 'https://agoralitoral.com.br/2026/12/04/botafogo-pb-anuncia-daniel-cruz-ex-parana-e-junior-sergipano-ex-blumenau-para-2027/', '/noticias/14-reforcos-em-uma-semana-o-belo-trocou-o-elenco-mas-nao-o-patamar'),
    (17, '2026-12-03', 'Daniel Cruz', 'ATA', 25, 'chegada', 'Paraná', 'Botafogo-PB', 'contratacao', 'Passou por Juventude, ABC e Chapecoense.', 'https://agoralitoral.com.br/2026/12/04/botafogo-pb-anuncia-daniel-cruz-ex-parana-e-junior-sergipano-ex-blumenau-para-2027/', '/noticias/14-reforcos-em-uma-semana-o-belo-trocou-o-elenco-mas-nao-o-patamar'),
    (18, '2026-12-04', 'Breno Roma', 'ZAG', 26, 'chegada', 'Tombense', 'Botafogo-PB', 'contratacao', null, 'https://pbesportes.net/2026/12/04/botafogo-pb-anuncia-as-contratacoes-do-zagueiro-breno-roma-e-do-atacante-estevam-para-2027/', '/noticias/14-reforcos-em-uma-semana-o-belo-trocou-o-elenco-mas-nao-o-patamar'),
    (19, '2026-12-04', 'Estevam', 'ATA', 22, 'chegada', 'Nacional de Patos', 'Botafogo-PB', 'contratacao', null, 'https://pbesportes.net/2026/12/04/botafogo-pb-anuncia-as-contratacoes-do-zagueiro-breno-roma-e-do-atacante-estevam-para-2027/', '/noticias/14-reforcos-em-uma-semana-o-belo-trocou-o-elenco-mas-nao-o-patamar'),
    (20, '2026-12-05', 'Gilberto', 'ATA', 37, 'chegada', 'Londrina', 'Botafogo-PB', 'contratacao', 'Contrato até o fim da Série C. Fez 83 gols pelo Bahia.', 'https://jornalopiniao.net/botafogo-pb-anuncia-pacote-de-reforcos-e-chega-aos-28-nomes-confirmados-para-2027/', '/noticias/14-reforcos-em-uma-semana-o-belo-trocou-o-elenco-mas-nao-o-patamar'),
    (21, '2026-12-06', 'André Pereira', 'ZAG', null, 'chegada', 'Não informado', 'Botafogo-PB', 'contratacao', null, 'https://jornalopiniao.net/botafogo-pb-anuncia-pacote-de-reforcos-e-chega-aos-28-nomes-confirmados-para-2027/', null),
    (22, '2026-12-07', 'Mateus Sales', 'GOL', 23, 'chegada', 'Desportiva Guarabira', 'Botafogo-PB', 'contratacao', null, 'https://jornalopiniao.net/botafogo-pb-anuncia-pacote-de-reforcos-e-chega-aos-28-nomes-confirmados-para-2027/', '/noticias/14-reforcos-em-uma-semana-o-belo-trocou-o-elenco-mas-nao-o-patamar'),
    (23, '2026-12-07', 'França', 'LAT', 27, 'chegada', 'Bom Jesus-GO', 'Botafogo-PB', 'contratacao', 'Jogou pelo Serra Branca em 2026.', 'https://jornalopiniao.net/botafogo-pb-anuncia-pacote-de-reforcos-e-chega-aos-28-nomes-confirmados-para-2027/', '/noticias/14-reforcos-em-uma-semana-o-belo-trocou-o-elenco-mas-nao-o-patamar'),
    (24, '2026-12-09', 'Rodolfo', 'ATA', 34, 'saida', 'Botafogo-PB', 'Capivariano', 'fim_contrato', 'Fez 9 gols em 31 jogos. O Belo ainda quer a volta dele para a Série C.', 'https://jornalopiniao.net/rodolfo-se-despede-do-botafogo-pb-e-nao-permanece-para-2027/', null),
    (25, '2026-12-14', 'Yan Souto', 'ZAG', 25, 'saida', 'Botafogo-PB', 'Náutico', 'rescisao', 'Encerrou o contrato com o Belo em novembro e assinou com o Náutico.', 'https://www.terra.com.br/esportes/nautico-confirma-contratacao-do-zagueiro-yan-souto-para-a-temporada-2027,7fc7a99470e502098737216ac500d85c5wjvefic.html', null),
    (26, '2026-12-18', 'Nicholas', 'MEI', 26, 'chegada', 'Grêmio Prudente', 'Botafogo-PB', 'contratacao', null, 'https://pbesportes.net/2026/12/18/botafogo-pb-anuncia-a-contratacao-do-meia-atacante-nicholas-para-a-temporada-2027/', null),
    (27, '2026-12-19', 'Mauro Martín', 'ZAG', 27, 'chegada', 'Progreso', 'Botafogo-PB', 'contratacao', 'Uruguaio, fez 31 jogos em 2026.', 'https://blogdomarciorangel.com.br/2026/12/21/botafogo-pb-goleia-atletico-pe-por-8-a-1-em-jogo-treino-e-anuncia-zagueiro-uruguaio/', null),
    (28, '2026-12-22', 'Octávio', 'ZAG', null, 'saida', 'Botafogo-PB', 'Capivariano', 'retorno', 'Ficou no Belo até o fim da Série C. A data é a da notícia.', 'https://jornaldaparaiba.com.br/esportes/filial-do-botafogo-pb-capivariano-reune-cinco-jogadores-que-defenderam-o-clube-em-2026', null),
    (29, '2026-12-22', 'Diogo Mateus', 'LAT', 33, 'saida', 'Botafogo-PB', 'Capivariano', 'fim_contrato', 'Ficou no Belo até o fim da Série C. A data é a da notícia.', 'https://jornaldaparaiba.com.br/esportes/filial-do-botafogo-pb-capivariano-reune-cinco-jogadores-que-defenderam-o-clube-em-2026', null),
    (30, '2026-12-24', 'Andrey Quintino', 'ATA', 24, 'chegada', 'Santos', 'Botafogo-PB', 'emprestimo', 'Empréstimo até o fim da Série C.', 'https://jornalopiniao.net/botafogo-pb-acerta-emprestimo-do-atacante-andrey-quintino-do-santos/', null)
) as moves (
  place, happened_on, player_name, position, age, direction, from_club, to_club, kind, notes, source_url, article_url
)
where not exists (
  select 1
  from transfers t
  where t.season = 2027
    and t.direction = moves.direction
    and lower(t.player_name) = lower(moves.player_name)
)
order by place;

commit;

-- Conferência: devem aparecer 21 chegadas e 9 saídas (mais as que já existiam).
select direction, count(*) from transfers where season = 2027 group by direction order by direction;
