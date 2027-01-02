# Publicar e atualizar

As versões no npm e os resumos de cada arquivo estão em [releases.json](releases.json), lido do registro por `node distribution/releases.mjs --sync`.

## Como uma versão sai

Toda mudança que alguém de fora nota leva um [changeset](../.changeset/README.md). O workflow [Pacotes](../.github/workflows/publish.yml) roda à mão, só a partir da `main`:

1. **Confere, sem poder escrever.** Junta os changesets e testa a árvore já com os números novos: testes, tipos, catálogo, conteúdo dos pacotes, instalação de fora,
   exemplos e peso. Empacota uma vez.
2. **Entrega os mesmos arquivos,** pelo resumo, na ordem `tokens`, `recipes`, `core`, `vue`, `react`. Cada pacote termina antes do seguinte: envio, conferência do resumo que
   o npm devolve, tag e release. Este trabalho não instala nada.
3. **Registra.** `releases.json` e a tabela do README passam a dizer o que o npm tem, e a documentação sai de novo.

**Número menor novo** (da 0.2 para a 0.3): antes, troque a faixa pedida em [examples/design-system](../examples/design-system/package.json). Com a antiga, o npm recusa a
instalação e a conferência para. Os números também podem ir antes, num pull request, com `corepack pnpm changeset version`: o workflow usa os que achar.

**Se falhar no meio,** "Re-run failed jobs", e não uma execução nova: a retomada usa os arquivos já conferidos. O que já saiu com os mesmos bytes é aceito. Com outros
bytes, para antes de enviar qualquer coisa. Se o npm não responde, sai com erro próprio: silêncio não vale como "não publicado".

Para ver o que ele faria: `node distribution/publish.mjs --from ~/genesi-pacotes --plan`. Versão repetida com conteúdo diferente para ali, e diz que falta um changeset.

O caminho feliz, a falha no meio, a retomada e a consulta fora do ar são testados com um registro simulado. Só o ambiente remoto prova a credencial do npm e a permissão
para gravar na `main`.

### A primeira vez de um pacote

O npm só liga o publicador confiável a um pacote que já existe. Por isso a primeira versão de cada um sai à mão, por quem é dono da organização `@genesi`, a partir da
`main` já com o número:

```sh
git switch main && git pull
corepack pnpm install --frozen-lockfile && corepack pnpm build
node distribution/pack.mjs --out ~/genesi-pacotes
node distribution/publish.mjs --from ~/genesi-pacotes --plan           # só lê o npm, e diz o que falta enviar
npm publish ~/genesi-pacotes/genesi-tokens-0.1.0.tgz --access public   # e recipes, core, vue, react, nesta ordem
```

Depois, para o workflow seguir daí:

1. Em cada pacote no npmjs.com, *Trusted publisher*: este repositório e o workflow `publish.yml`. Nenhum token fica guardado.
2. Marque a revisão de onde os arquivos saíram, que está no `manifesto.json`: uma tag por pacote, como `@genesi/tokens@0.1.0`.
3. Rode `node distribution/releases.mjs --sync` e leve à `main`, com o README que ele atualiza. Sem isso, o workflow para: a compressão do arquivo muda com o sistema, e
   ele só compara o conteúdo de uma versão já registrada.
4. Rode o workflow Pacotes. Ele reconhece pelo conteúdo o que já está no npm, não envia de novo, cria a release de cada tag e publica a documentação.

## Atualizar um projeto

Antes da 1.0, **mudança que quebra é minor**. Uma faixa como `^0.1.0` não aceita a `0.2.0`: ninguém é atualizado sem pedir.

1. Leia o `CHANGELOG.md` entre a sua versão e a nova. O que exige ação está em negrito.
2. Grave `package.json` e a trava.
3. Atualize `@genesi/vue` ou `@genesi/react`. Eles pedem os outros na versão exata. Se o projeto também pede `tokens`, `recipes` ou `core`, suba junto, ou ficam duas
   cópias: `npm ls @genesi/recipes` mostra.
4. Compile, rode os testes e olhe as telas.

**Voltar:** devolva os dois arquivos e rode `npm ci`. Uma versão com defeito não se apaga: publica-se outra com a correção.

## Versões mínimas

As menores que funcionam, instaladas e usadas de fora em Vue e React, com Tailwind 3 e 4. A lista está em [minimum.json](../tools/minimum.json):

```sh
node consumers/identity/install.mjs --minimum --out ~/minimos
node consumers/identity/check.mjs --minimum --out ~/minimos
node consumers/behavior/check.mjs --out ~/minimos
```

| Biblioteca | O pacote aceita | Menor que funciona | O que acontece abaixo |
|---|---|---|---|
| Tailwind 3 | `^3.4.0` | 3.4.0 | — |
| Tailwind 4 | `^4.0.0` | **4.0.12** | Até a 4.0.6, não compila numa instalação nova, com ou sem o Genesi. |
| Vue, React | `^3.5.0`, `^19.0.0` | 3.5.0, 19.0.0 | — |
| reka-ui | `^2.5.0` | 2.5.0, com um limite | Até a 2.11, a seta apertada e solta no mesmo instante move o foco e não escolhe a opção. Um dedo não faz isso; um programa que simula teclas, sim |
| Ark UI, Chart.js, Tiptap | `^5.40.3`, `^4.4.0`, `^3.22.3` | As mesmas | — |
