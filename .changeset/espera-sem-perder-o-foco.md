---
'@syntelnet/recipes': minor
'@syntelnet/ui-vue': minor
'@syntelnet/ui-react': minor
---

`Button` em espera (`loading`) fica com o foco. Antes ele recebia `disabled`, o navegador tirava o foco dele, e quem usa o teclado voltava ao começo da página. Agora recebe `aria-disabled` e barra o clique, o Enter, o espaço e o envio do formulário.

**O que fazer:** seletor, CSS ou teste que procura o botão em espera por `:disabled` passa a procurar por `[aria-busy="true"]`. Receita própria de botão que só trata `disabled:` ganha também `aria-busy:opacity-50 aria-busy:focus-visible:opacity-100` (pela metade, o contorno do foco perde contraste). Em CSS próprio, `[aria-busy='true']:not(:focus-visible)`. Quem só usa o componente não precisa fazer nada.

- `disabled` pedido pela tela continua desligando o botão. No Vue, `:disabled="false"` junto de `loading` deixava o botão ativo; não deixa mais.
- O mesmo vale em `ButtonRoot`, `ConfirmDialog`, `FormDialog`, `FormActions`, `MessageComposer` e na troca de organização e no Sair do `AccountMenu`.
- Com `asChild`, o link em espera também não age.
- O cursor em cima do botão em espera volta a mostrar a cor de `hover`, mais clara pela espera: ele precisa receber o clique para não perder o foco.
