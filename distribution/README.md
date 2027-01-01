# Duas distribuições, um código

O mesmo código sai de duas formas:

| | Neutra | Publicada |
|---|---|---|
| Para quem | Quem cria o próprio design system | Quem já usa o Genesi. |
| Pacotes | `@framework/base`, `@framework/vue`, `@framework/react` | `@syntelnet/*`, como estão no npm |
| Marca, fontes e crédito | Nada: nem na instalação, nem na tela, nem em pedido de rede | Continuam, com o mesmo contrato |
| Tema de partida | Cinza e azul, fonte do sistema ([identity.json](identity.json)) | O atual |
| Situação | Montada e conferida aqui, e entregue como [candidato](RELEASE.md). **Sem nome definitivo e não publicada** | Publicada |

`@framework/*` é provisório. Os nomes ficam num só lugar, [neutral.mjs](neutral.mjs), e a escolha é a E6 da
[arquitetura](../architecture/README.md#escolhas-humanas-antes-de-congelar-a-api). No npm, esse escopo é de outra organização. Os três pacotes são `private`: o npm recusa publicá-los.

Para levar o framework a outra máquina, gerar os tarballs com resumo e saber o que falta para publicar: [RELEASE.md](RELEASE.md).

## Por que separada

Pedir só `@syntelnet/ui-vue` ou `@syntelnet/ui-react` instala também `@syntelnet/brand` e as duas fontes (60 arquivos, 3 MB), porque
estão nos manifestos. O empacotador tira do resultado o que não se usa, mas não tira da instalação. E tirar do manifesto quebraria
quem importa `SyntelCredit` e `BrainRed`.

## Como a neutra é feita

`build.mjs` parte das entradas neutras, segue os imports e copia **só o que alcança**. A marca fica de fora porque nada chega até ela,
e não por uma lista de exclusão. As versões das bibliotecas são as que os pacotes atuais já pedem.

| No código | O que é |
|---|---|
| `packages/ui-*/src/neutral` | Os caminhos principais da neutra: a raiz, a casca e o seletor de cor |
| `packages/ui-*/src/legacy` | A rota de transição: as mesmas peças, com o crédito, os lugares guardados e a sugestão em carmim |
| `packages/ui-*/src/components/{syntel-credit,brain-red}` | A marca. Só `src/index` e `src/legacy` chegam até ela |

Corrigir uma peça corrige as duas. A diferença entre elas é só esta:

| Peça | Neutra | Publicada |
|---|---|---|
| `AppLayout`, `AppHeader` | Logotipo, rodapé e assinatura vazios não deixam faixa, link nem margem | Guarda os lugares; `credit` escreve o crédito |
| `ColorPicker` | Nove sugestões | As nove, com o carmim na frente |
| Caminho principal | Sem casca, animação, vídeo e horário, que têm entrada própria | Tudo, menos o que pede biblioteca a mais |
| Entradas | Uma por uma | Mais `./lib/*`, `./composables/*` ou `./hooks/*`, `./explainer/*` e, no Vue, `./blocks/*.vue` |

## Rodar

```sh
corepack pnpm build
node distribution/build.mjs --out ~/neutro      # só monta e empacota os três
node distribution/check.mjs --out ~/ensaio      # as duas instalações e os controles, em cerca de meio minuto
node distribution/check.mjs --out ~/ensaio --again           # lê de novo o que já está montado
node distribution/check.mjs --out ~/ensaio --serve vue-tw4   # abre um dos projetos: ?cena=casca, lista, entrada ou pecas; &cheia preenche
```

A pasta fica fora do repositório. `corepack pnpm test` também acusa, sem instalar nada, uma entrada neutra que alcance a marca.

## O que se confere

Cada projeto pede **um** pacote só, por tarball, com os escopos internos apontados para uma porta fechada.

| Onde | Na neutra não pode haver |
|---|---|
| Manifestos | Dependência fora da lista, a base pedindo Vue ou React, um adaptador pedindo o outro, ciclo, script de instalação |
| Tarballs | Arquivo que não é código, símbolo desenhado ou embutido, fonte, endereço de fora, import não declarado, nome ou cor da marca atual |
| Árvore instalada | Pacote de marca ou de fonte, nem pacote que traga imagem ou fonte |
| Compilado | Imagem, fonte, `@font-face`, endereço no CSS |
| Tela | Imagem, desenho que não é ícone, link para fora ou sem nada à vista, faixa vazia, margem guardada, texto escrito pelo CSS |
| Rede | Qualquer pedido além da página, do código e do CSS do próprio projeto |

E precisa funcionar: casca, lista, entrada, celular, menu minimizado, impressão, botão, campo, janela, foco e tema escuro, com o axe em cada
cena. Em Vue e React, com Tailwind 3 e 4.

**Controles.** Uma marca fictícia é plantada de 16 modos no pacote, de 6 na tela e, de ponta a ponta, em dois projetos: todas
precisam ser acusadas. No outro sentido, os projetos com os pacotes publicados precisam mostrar a marca e o contrato de antes.
A mesma conferência lê os dois, e foi ela que achou o carmim nas sugestões do `ColorPicker`.

## O que ainda liga as duas

| Ligação | Condição para sair |
|---|---|
| `@syntelnet/ui-*` pedem `@syntelnet/brand`; `@syntelnet/tokens` pede as fontes | O Design System da Syntel publicado, com `SyntelCredit`, `BrainRed`, fontes e tema, e os seis critérios do [roteiro](../ROADMAP.md#critérios-para-retirar-contratos-antigos) |
| A neutra é montada a partir das pastas dos `@syntelnet/*` | Nome escolhido (E6) e a inversão descrita na [migração](../architecture/migration.md#a-ordem-mudou-na-05e) |
| Nomes antigos dentro das peças (`processing`, tamanhos `default` e `icon`) e variantes de fluxo do botão vão junto | Passagem de cada família, na 05F |
| O vídeo pede a miniatura ao YouTube | Só quando o projeto passa um código de vídeo. Decidir na 05F se continua no kit |
| Cartão, janela e campos usam a forma atual como padrão | É ponto de partida, e a identidade troca. Variantes próprias, na 05F |

## Limites

- Só no Chromium. O papel foi lido na tela, com a folha de impressão, sem gerar PDF.
- Um projeto usa uma das duas. Com as duas juntas, a configuração de uma não chega às peças da outra.
- No React, um componente que não desenha nada ainda conta como conteúdo: passe `null` ou `false`. No Vue, um `v-if` falso basta.
- A neutra em Vue não tem tipos dos componentes, como a publicada.

## Desfazer

Apague `distribution/`, as pastas `src/neutral` e `src/legacy` dos dois adaptadores, `Shell.*` dos dois playgrounds e o changeset
`casca-sem-marca`. A documentação lê as entradas neutras e `identity.json`: tire também `apps/docs/.storybook/identity` e volte às publicadas. Volte pelo Git os `src/index.*`, `src/shell` e `src/components/color-picker`. Em `test/design-rules.test.*`, retire
o bloco "entrada neutra". O exemplo `experiments/identity` e o playground leem `identity.json` daqui: devolva-o antes a
`experiments/identity/shared/neutro.json`. Nenhum pacote publicado depende disto.
