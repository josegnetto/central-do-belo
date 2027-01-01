# Central do Belo, o aplicativo

Aplicativo do torcedor do Botafogo-PB para iPhone e Android: jogos ao vivo, palpites, escalação, ranking da torcida e Mercado. É um projeto separado do site, na mesma casa.

Feito com Expo (React Native) e TypeScript. Um código só para os dois sistemas.

## Ver no celular

```bash
cd aplicativo
npm install
npx expo start
```

Abra o app **Expo Go** no celular e leia o código que aparece na tela. No computador, a tecla `w` abre no navegador.

## Mostrar por um link

```bash
npm run previa
```

Monta em `dist/previa` a versão que abre no navegador do celular, sem instalar nada. Para mostrar a alguém, hospede a pasta inteira. É só uma prévia: nas lojas entra a versão de iPhone e de Android.

## O que é de verdade e o que é de exemplo

Esta é a primeira etapa: todas as telas, as regras de pontos e o tutorial funcionam. O que depende de servidor ainda é simulado.

| Parte | Agora | Depois |
| --- | --- | --- |
| Regras de pontos, sequência e ranking | Prontas, com testes | A mesma conta passa a rodar no servidor |
| Jogos, elenco, tabela e lances | Exemplo, em `src/lib/sample` | Vêm do site, que fala com a API-Football |
| Conta, nome de usuário e login | Simulados, nada é enviado | Supabase |
| Assinatura | Simulada, nada é cobrado | App Store e Google Play |
| Notificações | Só o liga e desliga | Avisos no celular |

A chave da API-Football fica **só no servidor do site**. Ela nunca entra neste aplicativo: tudo o que vai dentro de um app pode ser lido por quem o baixa.

## Pastas

- `src/app`: uma tela por arquivo. O caminho do arquivo é o endereço da tela.
- `src/components`: peças visuais, separadas por assunto. As básicas ficam em `ui`.
- `src/components/stories`: as páginas que passam para o lado. Servem ao aquecimento, ao palpite e à contagem dos pontos.
- `src/components/ui/Glass.tsx`: o vidro. No iPhone com iOS 26 é o Liquid Glass do sistema; nos outros aparelhos, um desfoque com o mesmo desenho.
- `src/lib/rules`: as regras do jogo (pontos, sequência, ranking, escalação e tabela). Não dependem de tela nenhuma.
- `src/lib/sample`: os dados de exemplo.
- `src/lib/tours.ts` e `src/lib/help.ts`: os textos dos guias e das ajudas.
- `src/state`: o que a pessoa fez, guardado no aparelho.
- `src/theme`: cores e letras.

## Como a pessoa aprende a usar

1. **Aquecimento**: um jogo de treino de um minuto, na primeira entrada, em páginas que passam como stories. Ensina placar, primeiro gol, time, ranking e sequência jogando.
2. **Guias**: na primeira visita, cada página ilumina suas partes e explica em uma frase.
3. **Ponto de interrogação**: no alto de toda página, explica o que tem nela.
4. **Como ganho pontos**: a página das regras, com exemplos e um teste.

## Conferir antes de guardar

```bash
npm run typecheck
npm run lint
npm test
npx expo-doctor
```
