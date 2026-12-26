---
'@syntelnet/ui-vue': patch
'@syntelnet/ui-react': patch
---

`Switch` ligado no tema escuro: a bolinha passa a usar `primary-foreground`, a cor feita para ficar sobre o `primary`.
Antes ela era sempre branca e, no escuro, o trilho também é claro, e a chave ficava toda branca. No tema claro, e em
temas com o `primary` escuro, nada muda.
