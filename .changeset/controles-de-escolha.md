---
'@syntelnet/ui-vue': minor
'@syntelnet/ui-react': minor
'@syntelnet/recipes': minor
---

`Checkbox`, `RadioGroup` e `Switch`: correções de acessibilidade e a forma aberta às identidades experimentais.

Muda para todos:

- **`Checkbox` parcial (`'indeterminate'`) mostra um traço.** Antes aparecia o mesmo ✓ de marcada. No Vue, ganha também a cor de marcada.
- **No React, `Switch` é anunciado como chave** (`role="switch"`), e não como caixa de seleção. Em testes, troque
  `getByRole('checkbox')` por `getByRole('switch')`. No Vue já era assim.

  ```js
  screen.getByRole('checkbox', { name: 'Receber avisos' }) // antes
  screen.getByRole('switch', { name: 'Receber avisos' })   // depois
  ```

- No Vue, o nome da opção em `RadioGroupItem` é só o rótulo. A descrição era lida duas vezes.
- No React, `Checkbox` já parcial ao abrir se declara parcial ao leitor de tela, e `Checkbox` e `RadioGroup` não citam mais um rótulo que não existe.

Novo no React: `ref`, `onFocus` e `onBlur` nos tipos de `Checkbox` e `Switch`, `ref` e `onBlur` em `RadioGroup`, e `className` e os outros
atributos em `RadioGroupItem`, que antes eram descartados.

Experimental: as três peças leem as receitas da identidade em uso. A opção inteira mostra o estado em atributos, e uma identidade pode fazer
dela um cartão. As partes e os estados estão no README do `@syntelnet/recipes`.
