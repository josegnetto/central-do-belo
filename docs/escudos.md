# Escudos dos clubes

O site não usa os escudos da API-Football para os clubes do cadastro (`lib/football/clubs.ts`): lá há escudos antigos e com fundo branco. Cada clube tem os próprios arquivos em `public/escudos`, com o nome dele em minúsculas, sem acento e com hífen no lugar do espaço:

- `atletico-pb.png`, de 256 px, para o placar e a página do jogo;
- `128/atletico-pb.png`, de 128 px, para as listas.

Clube sem um arquivo confiável leva `noCrest: true` no cadastro, e o site mostra a sigla na cor dele. Hoje é só o CSP, que está fora das competições de 2027.

Clube de fora do cadastro fica com o escudo da API. A página **Dados da API** do painel (`/admin/dados`) avisa quando um adversário está nessa situação.

## O padrão

- PNG quadrado, com fundo transparente e o escudo no centro.
- Só o escudo, sem as estrelas de título em cima e sem texto solto em volta (as fontes não concordam no número de estrelas). A exceção é o Belo, que fica com a estrela do escudo oficial.
- Todos com o mesmo tamanho para o olho: o desenho cobre 64% do quadrado, sem passar de 97% da largura ou da altura.
- Escudo preto, que sumiria no fundo preto do site, usa a versão do próprio clube para fundo escuro, como o do Maringá e o do Grêmio Prudente, que é todo branco nas camisas escuras.

## Trocar ou incluir um escudo

1. Consiga o escudo em SVG, ou em PNG com pelo menos 250 px e fundo transparente. O melhor lugar é o site do clube ou o da federação.
2. Clube novo? Acrescente uma linha em `CLUBS`, no arquivo `lib/football/clubs.ts`, com nome, sigla e cor. O clube já estava lá com `noCrest`? Tire essa marca.
3. Rode `node scripts/escudo.mjs "Nome do clube" caminho/do/escudo.svg`, com o nome igual ao do cadastro. Ele centraliza, acerta o tamanho e grava os dois arquivos. Se o escudo vier com estrelas em cima, ponha no fim do comando quantos por cento do topo cortar (por exemplo, `20`).
4. Abra os dois arquivos para conferir e envie.

O leitor pode ver o escudo antigo por até uma semana, porque o aparelho guarda a imagem (`public/_headers`).

## Trocas que vêm por aí

- **Novorizontino:** vira FURIA Novorizontino em janeiro de 2027 e ainda não mostrou o escudo novo. O site já reconhece o nome novo.
- **Atlético Santa Rita:** apresentou em 24/12/2026 o nome Itapororoca e um escudo novo, mas joga o Paraibano de 2027 ainda como Atlético Santa Rita. Os dois estão no cadastro: quando a API trocar o nome, o escudo troca junto.

## De onde veio cada um

Levantamento de dezembro de 2026, conferido com o ge e a CBF.

- **Site do próprio clube:** ABC, Atlético-PI, Avaí, Bahia, Botafogo-PB, CRB, Caxias, Ceará, Chapecoense, Coritiba, Criciúma, Ferroviário, Figueirense, Fluminense, Goiás, Guarani, Internacional, Juventude, Maringá, Mirassol, Novorizontino, Palmeiras, Paysandu, Piauí, Remo, Sampaio Corrêa, Santos, São Bernardo, Treze, Volta Redonda, Ypiranga-RS.
- **Federação estadual:** Atlético Santa Rita, Atlético-PB, Auto Esporte, Campinense, Nacional de Patos, Sport Lagoa Seca, São Paulo Crystal (Paraíba); Athletico-PR, Londrina, Operário-PR (Paraná); América-MG, Cruzeiro, Uberlândia (Minas); Botafogo, Flamengo, Vasco (Rio); Jacuipense, Juazeirense, Vitória (Bahia); Amazonas (Amazonas).
- **Site de outro clube, entre parênteses:** Atlético-GO, Atlético-MG, Bragantino, Corinthians, Fortaleza, Grêmio, Ituano, Ponte Preta, Vila Nova (Chapecoense); Altos, CSA, Floresta, IAPE, Maranhão, Sergipe (Sampaio Corrêa); Botafogo-SP, Ferroviária, São Paulo (Mirassol); Brusque, Confiança, Cuiabá (Figueirense); Inter de Limeira, Mixto (Ceilândia); ASA (Ferroviário); América-RN (ABC); Goiatuba (Brasiliense); Gama (Brasil de Pelotas); Nacional-AM (Novorizontino); Fluminense-PI (guia de jogo do Goiás).
- **Wikipédia:** Confiança-PB, Cruzeiro-PB, Esporte de Patos, Náutico, Pombal, Santa Cruz, Serra Branca, Sousa, Sport.
- **Arte de lançamento do escudo novo:** Barra-SC e Itapororoca.
- **CBF:** Anápolis, com o fundo branco retirado.
- **Redesenhado:** Itabaiana, a partir da imagem da API, porque só havia arquivo pequeno.
- **Clubes do Mercado da Bola (janeiro de 2027):** Água Santa, Blumenau, Capivariano, Grêmio Prudente, Paraná, Porto Vitória, Progreso, Sol de América, Tirol e Tombense, do TheSportsDB; Bom Jesus-GO, Capital-DF e Desportiva Guarabira, da Wikipédia (o da Guarabira é igual ao da federação).
