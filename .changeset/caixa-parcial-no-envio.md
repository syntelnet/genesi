---
'@syntelnet/ui-vue': minor
---

`Checkbox` parcial num formulário enviado pelo navegador: `:submit-partial="false"` adota a regra do React, em que a caixa parcial com `name` só vai no envio, e só satisfaz `required`, depois de confirmada.

**Nada muda sem essa propriedade:** a parcial continua indo, como se marcada, com um aviso no console. Quem envia por `v-model` não é afetado. Diga `"true"` para manter a regra de hoje sem aviso; numa versão futura, anunciada no CHANGELOG, `false` passa a ser o padrão.

- Limpar o formulário (`reset`) volta a caixa ao estado de abertura. Antes, ela continuava marcada na tela, e o formulário já não a enviava.
