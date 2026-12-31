---
'@syntelnet/ui-vue': minor
'@syntelnet/ui-react': minor
---

`AppLayout` aceita a assinatura do projeto no rodapé, à direita: `#brand` no Vue e `brand` no React, com o mesmo nome do
`AuthLayout`. Com ela, o crédito de `credit` não aparece. Quem usa `credit` não precisa mudar nada.

Muda para todos: no `AuthLayout`, um lugar preenchido com nada (um `v-if` falso, um texto vazio, uma lista vazia) não deixa mais
uma faixa ou caixa vazia.

As entradas, os nomes e o visual continuam os mesmos, inclusive `SyntelCredit`, `BrainRed`, as fontes e o tema. Por dentro, as peças foram
separadas da marca, para o Genesi poder ser distribuído também sem ela. Essa outra distribuição ainda não está publicada.
