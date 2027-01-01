# @syntelnet/core

As regras do [Genesi.](https://github.com/syntelnet/genesi), o design system da Syntel, que não dependem de framework:
o `@syntelnet/ui-vue` e o `@syntelnet/ui-react` partem delas, e por isso seguem as mesmas regras.

```sh
npm install @syntelnet/core
```

| Caminho | O que tem |
|---|---|
| `@syntelnet/core/date` | Datas no fuso e no formato do idioma, máscara e conferência do dia digitado |
| `@syntelnet/core/mask` | Máscara por padrão (`99999-999`), aplicada no campo sem perder o cursor |
| `@syntelnet/core/time` | Hora digitada: máscara e conferência |
| `@syntelnet/core/businessHours` | Horário de funcionamento: dias, normalização e resumo ("Segunda a sexta, 08:00 às 18:00") |
| `@syntelnet/core/timeline` | Funções do tempo para animações que pausam e voltam (`presence`, `path`, `progress`, `narrate`) |
| `@syntelnet/core/explainer` | Medidas das animações explicativas: navegador, celular e cursor (`pointer`) |
| `@syntelnet/core/messages` | Os textos fixos dos componentes, em português, e a troca por outro idioma |
| `@syntelnet/core/chart` | O gráfico em dados: o que é valor e o que falta, a marca de cada série e a configuração do desenho, na tela e no papel. Não importa o `chart.js` |
| `@syntelnet/core/search` | Busca sem acento e sem diferença de maiúscula |
| `@syntelnet/core/palette` | A paleta de cores por nome, como a de uma categoria |
| `@syntelnet/core/motion` | Saída de itens de lista e a preferência por menos movimento |
| `@syntelnet/core/highlight` | Código colorido (com `highlight.js`, instalado pelo projeto) |
| `@syntelnet/core/clipboard` | Copiar texto, também onde a área de transferência não está liberada |
| `@syntelnet/core/utils` | `cn` (classes do Tailwind sem conflito), tamanho de arquivo e tamanho do texto lido de um HTML |

Cada caminho tem os tipos ao lado. Quem usa o `ui-vue` ou o `ui-react` já recebe este pacote.

Licença [MIT](LICENSE).
