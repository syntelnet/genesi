# @genesi/core

As regras do [Genesi.](https://github.com/syntelnet/genesi) que não dependem de tecnologia: datas, máscaras, textos, tempo e gráficos.
O `@genesi/vue` e o `@genesi/react` partem delas, e por isso seguem as mesmas regras. Quem usa um dos dois já recebe este pacote.

```sh
npm install @genesi/core
```

| Caminho | O que tem |
|---|---|
| `@genesi/core/date` | Datas no fuso e no formato do idioma, máscara e conferência do dia digitado |
| `@genesi/core/mask` | Máscara por padrão (`99999-999`), aplicada no campo sem perder o cursor |
| `@genesi/core/time` | Hora digitada: máscara e conferência |
| `@genesi/core/businessHours` | Horário de funcionamento: dias, normalização e resumo ("Segunda a sexta, 08:00 às 18:00") |
| `@genesi/core/timeline` | Funções do tempo para animações que pausam e voltam (`presence`, `path`, `progress`, `narrate`) |
| `@genesi/core/explainer` | Medidas das animações explicativas: navegador, celular e cursor (`pointer`) |
| `@genesi/core/messages` | Os textos fixos dos componentes, em português, e a troca por outro idioma |
| `@genesi/core/chart` | O gráfico em dados: o que é valor e o que falta, a marca de cada série e a configuração do desenho, na tela e no papel. Não importa o `chart.js` |
| `@genesi/core/search` | Busca sem acento e sem diferença de maiúscula |
| `@genesi/core/palette` | A paleta de cores por nome, como a de uma categoria |
| `@genesi/core/motion` | Saída de itens de lista e a preferência por menos movimento |
| `@genesi/core/highlight` | Código colorido (com `highlight.js`, instalado pelo projeto) |
| `@genesi/core/clipboard` | Copiar texto, também onde a área de transferência não está liberada |
| `@genesi/core/utils` | `cn` (classes do Tailwind sem conflito), tamanho de arquivo e tamanho do texto lido de um HTML |

Cada caminho tem os tipos ao lado.

Licença [MIT](LICENSE).
