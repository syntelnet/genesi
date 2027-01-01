# Por que é assim

As decisões que sustentam o Genesi., com o motivo de cada uma e o que custaria mudá-la. Como usar cada parte está na
[documentação](https://syntelnet.github.io/genesi/); quem decide o quê, na [visão](../VISION.md#quem-decide-o-quê).

```
tokens  →  recipes  →  componentes  →  padrões  →  telas
             core  ↗
```

Cada camada usa só as de baixo, e um teste confere. `tokens`, `recipes` e `core` não conhecem framework nenhum. Vue e React são dois adaptadores sobre a mesma base.

## Os cinco contratos

| Contrato | O que é | Onde |
|---|---|---|
| Papéis | Os nomes de cor, medida, sombra, tempo e fonte que as peças leem | `ROLES`, em `@genesi/tokens` |
| Receitas por parte | Funções que recebem as variantes e devolvem classes, uma por parte da peça | `ANATOMY`, em `@genesi/recipes/check` |
| Partes | O botão e o campo desmontados, com a ligação entre rótulo, ajuda, erro e controle pronta | `/parts` |
| Configuração do app | Textos, fuso, ícones, link e navegação | `genesi()` no Vue, `GenesiProvider` no React |
| Escopo | Identidade, modo e densidade num trecho, inclusive nas janelas que ele abre | `/scope` |

## As decisões

**A cor é um papel, e não um tom.** As peças leem `primary` e `layer`, nunca `blue-600`. Trocar a identidade é trocar valores. O preço é uma lista pública de nomes: papel
novo só entra com uso em mais de uma peça, e papel de uma peça só (`--button-bg`) não entra.

**A identidade é um arquivo de dados, e o CSS é gerado.** Assim dá para conferir antes de usar: papel que falta, apelido em volta, contraste baixo. O formato do Design Tokens
Community Group serve à troca com outras ferramentas, e não é a fonte, porque não tem lugar para modo, densidade nem papel obrigatório.

**O tema mora em atributos, e não numa classe nem em `:root`.** `data-genesi-scope`, `data-genesi-mode` e `data-genesi-density` valem no `<html>` ou em qualquer trecho, pelo
mesmo caminho. Um trecho diz só o que muda, e o resto vem de fora. Um escopo com nome não herda valores do outro: papel que falta usa o padrão do framework, e não a cor da
página. É o que impede uma identidade de vazar para a outra.

**A forma é uma receita que se substitui, e não um componente que se copia.** Três níveis, do mais barato ao mais caro: mudar valores, trocar a receita de uma parte, montar
outra ordem com as partes. O comportamento nunca é copiado. Gerar código no projeto foi descartado: a cópia não recebe correção.

**As receitas devolvem classes do Tailwind, e aceitam qualquer classe.** O projeto pode escrever a forma em CSS comum. O Tailwind continua exigido, porque a forma padrão das
peças é escrita com ele; a 3.4 e a 4 funcionam com as mesmas peças.

**A precedência é uma só:** estrutura da peça, receita, classe do uso. A estrutura é o mínimo para funcionar (posição, limite da tela, o que rola), sem aparência.

**Comportamento vem de bibliotecas.** reka-ui no Vue e Ark UI no React cuidam do foco, do teclado e do ARIA. Uma base própria daria o mesmo comportamento nos dois, e o custo
de mantê-la seria maior que o de conferir as diferenças, caso a caso, na paridade visual e nos testes.

**O Vue vai em `.vue`, e o React compilado.** Compilar o Vue antes muda menos de 0,3% no que o projeto entrega e aumenta o pacote em 41%. O custo é uma linha de
configuração no Nuxt. Os tipos dos dois são gerados no build.

**Um pacote por tecnologia, uma entrada por peça.** Quem importa `@genesi/vue/button` não carrega o resto. O que pede biblioteca a mais, a casca do app, a animação
explicativa e o adaptador do Inertia têm entrada própria, e não pacote próprio: assim sobem de versão juntos.

**Os cinco pacotes têm sempre o mesmo número.** Um adaptador pede os outros na versão exata. Duas cópias das receitas no mesmo projeto deixariam uma identidade sem efeito.

**No papel, a identidade é clara.** O escuro só vale na tela. Tamanho e margem da página ficam com o projeto, porque `@page` vale para o documento inteiro.

**Movimento reduzido e foco visível são garantia do framework.** A identidade escolhe tempo, curva e desenho do contorno, e não pode retirar nenhum dos dois.

## Limites conhecidos

- Duas versões do Genesi. na mesma página não foram conferidas.
- Shadow DOM não tem suporte: os portais vão para o fim da página.
- O `dark:` do Tailwind vale em todo trecho dentro de um escopo escuro, mesmo num claro posto dentro dele. Os papéis não têm esse problema.
- Da direita para a esquerda não tem suporte.
