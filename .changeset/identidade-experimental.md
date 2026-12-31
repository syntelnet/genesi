---
'@syntelnet/tokens': minor
'@syntelnet/recipes': minor
'@syntelnet/ui-vue': minor
'@syntelnet/ui-react': minor
'@syntelnet/core': patch
---

Experimental: uma identidade visual própria num trecho da página, inclusive na janela que ele abre. **Pode mudar ou sair em
qualquer versão, sem manter o nome antigo: não use em produto.**

- **Valores em dados.** `@syntelnet/tokens/experimental` confere um arquivo com cores, medidas, sombras, tempos e fontes, diz o
  que está errado e gera o CSS. `@syntelnet/tokens/experimental.css` é a folha que os trechos precisam. O formato e um exemplo
  mínimo estão em `experimental/README.md`, no pacote.
- **Forma em receitas.** `GenesiScope`, em `@syntelnet/ui-vue/experimental` e `@syntelnet/ui-react/experimental`, recebe a
  identidade, o tema e a densidade. `Button`, `Input`, `FormField`, `Surface` e `Dialog` usam as receitas dela
  (`@syntelnet/recipes/experimental`): cor, espaço, canto, sombra, material e lado do ícone. A classe do uso vence a da identidade, que
  vence a padrão. O guia está no README do `@syntelnet/recipes`.
- **Peças em partes.** `FieldRoot`, `FieldLabel`, `FieldDescription`, `FieldError` e `FieldCount` montam o campo em outra ordem;
  `ButtonRoot` e `ButtonSpinner` põem a espera em outro lugar. Nome, erro e foco continuam ligados.
- **Conferência.** `@syntelnet/recipes/experimental-check` acusa receita com nome errado e lista as classes de uma identidade, para a
  organização testar as próprias preferências.
- **Entrada neutra.** `@syntelnet/tokens/experimental/theme.css` (Tailwind 4) e `@syntelnet/tokens/experimental/tailwind`
  (Tailwind 3) trazem os nomes, sem cor, fonte nem regra global da Syntel.
- **Troca no formato DTCG 2025.10.** `toDtcg` e `fromDtcg` cobrem um subconjunto e listam o que se perde.

Quem não usa essas entradas não precisa fazer nada: as variáveis publicadas têm o mesmo nome e o mesmo valor. Muda para todos:

- O tema passa a consultar `--font-text`, `--font-heading`, `--font-heading-variation`, `--font-heading-word-spacing`,
  `--curve-standard`, `--curve-entrance`, `--curve-exit` e `--duration-normal`. Sem eles, valem a Inter, a Archivo e os tempos de hoje. **Se
  o projeto já define um desses nomes para outra coisa, troque o nome no projeto**, ou o Genesi passa a usar esse valor.
- No Tailwind 3, a janela passa a abrir e fechar com as curvas do Genesi. Antes, a classe da curva não gerava CSS e valia `ease`.
  A duração é a mesma, e no Tailwind 4 já era assim.
- No React, os arquivos de `Button`, `Input` e `Surface` passam a levar `'use client'`, porque leem a identidade em uso. Continuam funcionando
  dentro de um componente de servidor.
- `cn` reconhece `h-control`, `w-control`, `duration-fast`, `duration-normal`, `ease-standard`, `ease-entrance` e `ease-exit`, para a
  classe do uso continuar substituindo a da peça.
