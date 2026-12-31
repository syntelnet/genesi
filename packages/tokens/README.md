# @syntelnet/tokens

Tokens do [Genesi](https://github.com/syntelnet/genesi), o design system da Syntel: a paleta de referência (os tons
do IBM Carbon) e as cores por papel (`primary`, `layer`, `muted-foreground`…) dos temas claro e escuro, além de
forma e movimento.

```sh
npm install @syntelnet/tokens
```

| Entrada | O que é |
|---|---|
| `@syntelnet/tokens/theme.css` | Tema do Tailwind 4 (`@import` no CSS do app) |
| `@syntelnet/tokens/tailwind` | Preset do Tailwind 3 |
| `@syntelnet/tokens/fonts.css` | As fontes, Inter e Archivo |
| `@syntelnet/tokens/css` | As variáveis CSS dos dois temas, sem Tailwind |
| `@syntelnet/tokens` | Os mesmos valores em JavaScript, com tipos |

Quem usa o `@syntelnet/ui-vue` não precisa instalar este pacote: ele já vem junto, e
`@syntelnet/ui-vue/styles.css` importa o tema e as fontes. O tema escuro vale com a classe `dark` no `<html>`; o tema de um cliente redefine as variáveis no CSS dele. Os nomes
e os valores de cada papel estão em [Fundamentos › Cores](https://syntelnet.github.io/genesi/?path=/docs/fundamentos-cores--vis%C3%A3o-geral).

As entradas `@syntelnet/tokens/experimental*` geram o CSS de outra identidade a partir de dados. São experimentais e estão no
[guia próprio](experimental/README.md).

Licença [MIT](LICENSE).
