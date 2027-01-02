---
'@genesi/tokens': minor
'@genesi/recipes': minor
'@genesi/core': minor
'@genesi/vue': minor
'@genesi/react': minor
---

A forma de uma identidade chega a mais lugares, e um aviso pode ter o fundo da situação dele.

- **`Textarea` tem receita própria**, `textarea`. Uma identidade que troca `input` deve escrever também `textarea`, porque a altura e o canto de uma linha só nem sempre servem em várias. Sem ela, vale a padrão, como antes.
- **`FieldGroup` segue a receita `field`**, a do `FormField`: título, ajuda e erro mudam junto com os rótulos dos outros campos. Na identidade neutra, a ajuda sobe 2 px e fica na distância do `FormField`.
- **Fundo suave de situação:** `success`, `warning`, `error` e `info` ganham três papéis opcionais cada, como `warning-soft`, `warning-soft-foreground` e `warning-soft-muted-foreground`. `Notice` e `Toast` os usam. Sem declarar, o fundo é `layer`, com os textos de sempre: **no `Toast`, que usava `popover`, o fundo muda de tom**. Quando um é declarado, `validateIdentity` mede o contraste dos textos e do ícone.
- **Campo sem anel azul:** quem troca a receita de `input` ou `textarea` não vê mais o anel que o `@tailwindcss/forms` põe no foco. `focus:ring-2` na receita continua valendo. No Tailwind 3, o plugin também pinta a linha: diga a cor dela com `focus:border-…`; sem dizer, ela é `border-strong`.
- **Tamanho de letra com nome próprio:** chame de `text-size-<nome>`. Assim ele convive com a cor do texto. `text-<nome>` se lê como cor e se perde ao lado de outra; `validateRecipes` agora avisa.
