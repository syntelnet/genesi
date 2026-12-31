---
'@syntelnet/ui-react': patch
'@syntelnet/ui-vue': patch
---

No React, os arquivos do pacote abrem direto no Node, sem empacotador, e os tipos funcionam com `moduleResolution: "NodeNext"`. Antes, o Node recusava toda entrada, e o
TypeScript acusava os imports internos. Com Vite, Next.js e outros empacotadores nada muda.

No Vue, o README passa a dizer o que o Nuxt precisa: `build: { transpile: ['@syntelnet/ui-vue'] }`. Sem isso, o projeto compila e o servidor responde 500.
