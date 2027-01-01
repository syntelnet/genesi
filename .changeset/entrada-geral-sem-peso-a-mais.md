---
'@syntelnet/ui-vue': patch
---

Importar pela entrada geral (`import { Button } from '@syntelnet/ui-vue'`) pesa o mesmo que pela entrada da peça: eram 6 KB a mais, com gzip, e a marca vinha junto. O pacote passa a dizer que importar um arquivo dele não tem efeito por si, como o do React já dizia. Não há nada a fazer.
