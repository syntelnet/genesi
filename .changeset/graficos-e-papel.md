---
'@syntelnet/core': minor
'@syntelnet/ui-vue': minor
'@syntelnet/ui-react': minor
'@syntelnet/recipes': minor
'@syntelnet/tokens': minor
---

`ChartPanel`: zero, negativo e ausente deixam de se confundir, e o gráfico sai inteiro no papel.

Muda para todos:

- **Série só de zeros ou de negativos é desenhada.** Antes aparecia "Nenhum registro no período". Para continuar com o aviso, passe `series`
  vazia, ou `null` em cada valor.

  ```js
  series: [{ name: 'Pedidos', data: [0, 0, 0] }]          // antes, o aviso; depois, o gráfico em zero
  series: [{ name: 'Pedidos', data: [null, null, null] }] // depois, o aviso
  ```

- **`null`, `undefined` e valor que falta aparecem como "Sem dado"** na tabela, e não como zero. A mensagem é `chart.missing`.
- **Com mais de cinco séries, um aviso diz quais ficaram só na tabela** (`chart.omitted`).
- **Impresso, o gráfico é redesenhado** em cores claras, na largura da folha, sem os botões, numa folha só, com traço ou trama em cada série.
- Dentro de uma grade, o gráfico encolhe com a janela.
- **`Checkbox`, `RadioGroup` e `Switch` mantêm no papel o que mostra se estão ligados.** O navegador tirava o fundo, e todos pareciam desligados.

Novo no `ChartPanel`: `format` (escreve cada valor), `summary` (o texto para o leitor de tela, no lugar da soma), `horizontal` (barras deitadas,
com o valor ao lado) e `categoryLabel` (o título da primeira coluna da tabela).

Novo em `@syntelnet/core`: `chart`, com os dados e a configuração do gráfico, sem importar o Chart.js; em `timeline`, `parseCurve` e a opção
`curves` de `presence`, para a cena usar as curvas da identidade.

Experimental: dentro de um `GenesiScope`, as séries têm traço, ponto ou trama também na tela, e o gráfico acompanha o tema do trecho. A
conferência da identidade avisa quando uma cor de gráfico tem menos de 3:1 sobre o painel.
