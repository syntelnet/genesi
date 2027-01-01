# Slides e memorando com a mesma informação

Prova da fase 05H: apresentação e documento consomem o Genesi. como qualquer tela. O conteúdo é o do [planejamento](../planning/README.md), com
as identidades [Norte e Sul](../identity/README.md), em Vue e em React. Tudo é fictício. No Storybook: **Framework Playground → Planejamento**,
visualizações **Slides** e **Memorando**.

Nada aqui é do framework. Nenhum pacote mudou, e não há dependência nova.

| Slides do Norte | Slides do Sul | Memorando do Sul |
|---|---|---|
| ![Três slides do Norte](captures/slides-norte.png) | ![Três slides do Sul](captures/slides-sul.png) | ![Memorando A4 do Sul](captures/memorando-sul.png) |

## O que sai

| Formato | O que é | Editar | Fidelidade |
|---|---|---|---|
| Apresentação | HTML, no navegador, com teclado e tela cheia. Três slides 16:9: abertura, evidência e decisão | O registro ou o código | A referência |
| Apresentação em PDF | Impressão do navegador: um slide por página de 13,33 × 7,5 pol | Não | A do HTML, sempre no tema claro e sem animação |
| Memorando | HTML e, na impressão, PDF A4 com texto selecionável | O registro ou o código | A mesma no Chromium |

**Não há PPTX nem DOCX.** Quem precisa que outra pessoa mude o slide no PowerPoint ou o texto no Word precisa de outra ferramenta.

## Quem decide o quê

| Assunto | Onde |
|---|---|
| Item, datas, desvio e unidade | [`planning/shared/content.js`](../planning/shared/content.js), sem cópia: o mesmo registro alimenta a tela |
| O que cada formato diz, e em que ordem | [`shared/compose.js`](shared/compose.js). As frases não têm nenhum número escrito: um teste recusa |
| Hierarquia, escala e ritmo | [`shared/formats.css`](shared/formats.css), com os papéis da identidade |
| Teclado da apresentação | [`shared/deck.js`](shared/deck.js) |

Cada formato tem a própria escala. O slide é medido em 1/60 da sua largura e cresce inteiro, da miniatura ao projetor: nenhum texto fica abaixo
de 14 pt numa página de 13,33 pol. O memorando vai de 9 a 18 pt. Nenhum dos dois é a foto de uma tela.

As barras são texto e CSS, e não o `ChartPanel`. Ele tem letra de 12 px, legenda e botão de tabela, feitos para a tela, e num slide sairia
pequeno demais.

## Rodar

```sh
corepack pnpm build
node experiments/identity/install.mjs --out ~/ensaio     # os quatro consumidores, fora do workspace, com as duas bases
node experiments/formats/check.mjs --out ~/ensaio        # --only vue-tw3 e --base neutra reduzem
```

Para ver no navegador, `install.mjs --out ~/ensaio --serve vue-tw3` e, no endereço, `?formatos=tudo&id=sul&modo=dark&idioma=en-US`. `formatos`
também aceita `slides` e `memo`; `caso`, os do planejamento e `titulo-longo`. `previsao=2027-03-25` troca o registro, aqui e em
`?planejamento`. Os PDFs ficam em `~/ensaio/evidencias`.

## O que é conferido

São 19 conferências por consumidor e base: 152. Os valores esperados estão escritos à mão no roteiro.

| Pedido | Como se confere |
|---|---|
| Coerência com a 05G | A tabela do memorando é igual à da tela, célula por célula; prazo, previsão, desvio e instante estão nos slides, em português e inglês |
| Um registro trocado | Tela, slides, memorando e PDF mostram o valor novo, e o antigo não sobra em nenhum. Vale para outra data, para o prazo original e para data vazia |
| Título longo, gráfico ausente, 40 itens, fonte ausente | Nenhum texto sai do slide nem passa por cima de outro. A fonte que falta é trocada pela Verdana, bem mais larga |
| Unidade | Número e unidade ficam na mesma linha |
| Paginação | Três páginas de 960 × 540 pt e uma A4 no mesmo PDF, mesmo com outro `@page` na página. O memorando curto cabe em uma folha até com a Verdana; com 40 itens, a tabela continua e repete o cabeçalho |
| Teclado | Setas, Page Up e Page Down, Espaço, Home e End. Num botão, o Espaço é do botão |
| Sem animação | Com menos movimento, o slide só troca. **Ver todos** mostra os três parados, com o mesmo texto |
| Acessibilidade | Regras do axe em tema claro e escuro, a 1100 e 390 px. No PDF, um título marcado por slide |

Com cinco defeitos plantados numa cópia, seis conferências falharam: número copiado no slide (3), animação que ignora a preferência, página sem
`!important` e cabeçalho da tabela que não se repete. O quinto, título sempre no corpo maior, passou: até o de 94 letras ainda cabe, e os três
tamanhos são só composição.

## O que serve e o que não serve

| Situação | O quê |
|---|---|
| **Suporte estável** | Componentes estáveis e a tabela, dentro de qualquer formato |
| **Prévia do framework** | Papel claro na impressão e identidade por trecho (`GenesiScope`): funcionam aqui, e ainda podem mudar |
| **Só exemplo** | Os slides, o memorando, a navegação por teclado, as barras e as páginas nomeadas. Copie e adapte |
| **Precisa de produto dedicado** | PPTX e DOCX editáveis, notas do apresentador e segunda tela, edição por várias pessoas, sumário e notas de rodapé, PDF/UA conferido, e geração em lote no servidor |

**Por que nenhum adaptador novo.** Há um exemplo só, e o que se repete entre slide e memorando é o conteúdo, não um componente. Um segundo projeto
que precise da mesma sequência de slides justifica extrair a navegação e a página nomeada.

## O que o exemplo mostrou

- **Página nomeada funciona no Chromium.** `@page fmt-slide` e `@page fmt-memo` dão a cada formato o seu papel no mesmo documento, e quem não
  as usa não muda. Mas um `@page` sem nome, numa folha de estilo posterior, vence o nomeado: no Playground, os slides saíam em A4. O tamanho e a
  margem levam `!important`, e uma conferência acusa a volta do defeito. Era a dúvida deixada pela [D11](../../architecture/decisions.md#d11--impressão).
- **Uma identidade não garante que o texto caiba.** "Sem previsão" no corpo do "+7 dias" saía do slide. O comprimento agora escolhe o corpo, e o
  roteiro mede com a fonte mais larga.

## Limites

- **Número da folha:** conta o documento inteiro. Impresso junto com os slides, o memorando começa na página 4. Imprima separado.
- **Muito conteúdo:** o slide mostra 5 barras e 2 decisões, e diz quantas ficaram de fora. O memorando mostra 6 barras e tudo na tabela.
- **Medidas:** com título muito acima do exemplo de 94 letras, confira. O corpo tem três tamanhos, e não encolhe sem fim.
- **Celular:** o slide inteiro aparece em miniatura, com letra pequena. Para ler no celular, use a tela ou o memorando.
- **Não testado:** Firefox, Safari, leitor de tela de verdade, projetor e impressora. Páginas nomeadas e PDF são do Chromium.

## Desfazer

O exemplo sai apagando `experiments/formats` e as linhas que o citam: em `install.mjs`, nas duas páginas dos consumidores, na página Planejamento
do Playground (Vue e React) com as duas cenas dela, na regra de margem do `identity/check.mjs` e na configuração dos dois Storybooks. O planejamento continua: `withForecast`, `pdf.mjs` e
`previsao` funcionam sem este exemplo.
