# Empacotar e conferir

O que sai daqui é o que um projeto instala. Toda prova usa os arquivos do pacote, e não as pastas do repositório.

```sh
corepack pnpm build
node distribution/pack.mjs --out ~/genesi-pacotes                          # os cinco pacotes, com um manifesto
node distribution/check.mjs --out ~/ensaio --packages ~/genesi-pacotes     # a instalação, de fora
node distribution/check.mjs --out ~/ensaio --again                         # lê de novo o que já está montado
node distribution/check.mjs --out ~/ensaio --serve vue-tw4                 # abre um dos projetos: ?cena=casca, lista, entrada ou pecas; &cheia preenche
node distribution/servers.mjs --out ~/servidores --packages ~/genesi-pacotes   # Next.js e Nuxt; baixa os dois
```

Sem `--packages`, cada um empacota o que precisa. A pasta fica fora do repositório.

| Arquivo | O que faz |
|---|---|
| `pack.mjs` | Gera os tarballs e o `manifesto.json`: a revisão, se havia mudança não gravada, a versão e o resumo de cada arquivo |
| `check.mjs`, `projects/` | Instala em quatro projetos (Vue e React, Tailwind 3 e 4), compila, abre e usa |
| `servers.mjs`, `servers/` | Next.js e Nuxt, da instalação ao uso pelo teclado, com pedidos ao mesmo tempo |
| `contents.mjs`, `rules.mjs`, `graph.mjs` | O que pode e o que não pode estar num pacote |
| `plants.mjs` | A marca fictícia que se planta para provar que a conferência a enxerga |
| `revision.mjs`, `publish.mjs`, `releases.mjs` | A versão, a entrega ao npm e o registro do que saiu. [Como](RELEASE.md) |

## O que se confere

Cada projeto pede **um** pacote, com o escopo `@genesi` apontado para uma porta fechada: se faltar uma dependência interna, a instalação cai.

| Onde | O que não pode haver |
|---|---|
| Manifestos | Dependência fora da lista, a base pedindo Vue ou React, um adaptador pedindo o outro, ciclo, script de instalação |
| Tarballs | Arquivo que não é código, teste, mapa, caminho pessoal, imagem, fonte, endereço de fora, import não declarado, entrada que não leva a um arquivo |
| Árvore instalada | Pacote de marca ou de fonte |
| Compilado e tela | Imagem, `@font-face`, endereço no CSS, link vazio, faixa vazia, margem guardada |
| Rede | Qualquer pedido além da página, do código e do CSS do próprio projeto |

E precisa funcionar: casca, lista, entrada, celular, menu minimizado, impressão, botão, campo, janela, foco e tema escuro, com o axe em cada cena.

Uma marca fictícia é plantada no pacote, na tela e, de ponta a ponta, em dois projetos. Todas precisam ser acusadas.

**Limites.** Só no Chromium. O papel é lido na tela, com a folha de impressão. No React, um componente que não desenha nada ainda conta como conteúdo: passe `null` ou
`false`; no Vue, um `v-if` falso basta.
