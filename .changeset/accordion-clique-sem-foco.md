---
'@syntelnet/ui-react': patch
---

`Accordion` responde ao clique e às setas também quando o botão já tinha o foco antes de o JavaScript carregar, e ao clique
que chega sem foco (leitor de tela, automação). Antes, a pergunta não abria.
