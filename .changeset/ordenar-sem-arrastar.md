---
'@syntelnet/core': minor
'@syntelnet/ui-vue': minor
'@syntelnet/ui-react': minor
---

`SortableList`: botões **Subir** e **Descer** em cada linha, para quem usa clique ou toque e não consegue arrastar (WCAG 2.5.7).

Aparecem em toda lista, ao lado da alça, sem nada a mudar no seu código. Cada linha ganha 32 px à esquerda (40 px onde se toca, com a linha um pouco mais
alta). Arrastar e as setas do teclado continuam iguais, e o Tab ainda para uma vez só por linha. Os botões não saem no papel.

Os textos são `sortableList.moveUp` e `sortableList.moveDown`, funções que recebem o nome do item. Se o seu projeto está em outro idioma, traduza os dois. Em
testes que contam os botões de uma linha, some dois.
