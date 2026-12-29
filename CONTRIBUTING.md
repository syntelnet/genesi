# Como contribuir com o Genesi

O Genesi é o design system da Syntel. Esta página diz onde cada coisa mora, como se chama e o que precisa estar
pronto antes de um pull request. A versão com exemplos está no Storybook, em Introdução › Arquitetura.

## Onde cada coisa mora

| Camada | Pasta | Grupo no Storybook |
|---|---|---|
| Marca | `packages/brand` | Marca › Origem, Logotipo e Paleta |
| Tokens (paleta e papéis) | `packages/tokens/src` | Fundamentos |
| Receitas (a forma de cada variação) | `packages/recipes/src` | — |
| Componentes (uma peça, uma função) | `packages/ui-vue/src/components/<nome>` | Componentes |
| Padrões (componentes juntos, para uma tarefa) | `packages/ui-vue/src/blocks/<nome>` | Padrões |
| Extras (para um tipo de projeto) | onde a peça mora, com o título `Extras/...` | Extras |
| Animação explicativa | `packages/ui-vue/src/explainer` | Extras |
| Telas e páginas montadas | `apps/docs/src/demos` | Modelos |

Cada camada usa só as de baixo: componente não importa padrão, e padrão não importa a animação explicativa.
Cada pasta de componente ou padrão tem o `.vue`, o `index.js` que o exporta, as histórias (`.stories.js`) e, quando
há regra, o teste (`.test.js`).

## Idioma

| O quê | Idioma |
|---|---|
| Pacote, pasta, arquivo, componente, propriedade, evento, slot, token, classe, função | Inglês |
| Nomes próprios da marca (`Brain-Red`, `Genesi`) | Como são |
| Documentação, nome das histórias, comentários, mensagens de commit | Português |
| Textos da interface | Português, em `lib/messages.js`, traduzíveis pelo plugin |

Nome de história com mais de uma palavra leva `name`, com acento e só a primeira maiúscula: `name: 'Lista vazia'`.
Os exemplos não usam o vocabulário de um cliente: empresa, pessoa, pedido, projeto.

## Nomes de propriedade

Componente novo segue o glossário da página Arquitetura: `loading`, `description`, `error` e `invalid`,
`headingLevel`, `variant`, `tone`, `status`, `size` (`sm`, `md`, `lg`), `iconOnly`, `bordered`, `divider`, `flush`,
`compact`, `emptyText` e `#empty`, `v-model:<nome>`. Eventos em camelCase no `defineEmits`.

## Forma e cor

- A variação (variante, tamanho, tom, situação) mora numa receita em `packages/recipes/src`, com `cva`; o `.vue` chama
  a receita e não guarda mapa de classes.
- Cor só por papel (`bg-layer`, `text-muted-foreground`, `text-on-color`); nunca a paleta do Tailwind, `black`,
  `white` ou valor escrito (`bg-[#…]`).
- Cantos retos no Genesi, sempre pelo papel: `rounded-control` (botão, campo), `rounded-surface` (cartão, lista que abre)
  e `rounded-window` (janela). Valem zero; o tema de um projeto muda `--corner-control`, `--corner-surface` e
  `--corner-window`, com `--field-outline: 1px` nos campos. `rounded-full` só para círculo. Sombra só no que flutua (menu, janela, lista); no resto, linha fina.
- Texto fixo da interface vem de `useMessages()` (ou `message('grupo.texto')` no default de uma propriedade).

O teste `packages/ui-vue/test/design-rules.test.js` confere tudo isso.

## Trocar um nome

Nome trocado continua aceito por uma versão, com aviso no console, e sai na seguinte:

```js
import { renamed } from '../../lib/deprecate.js'

const props = defineProps({
  loading: { type: Boolean, default: false },
  /** Descontinuado: use loading */
  processing: { type: Boolean, default: undefined },
})
const busy = renamed(props, 'processing', 'loading', 'ConfirmDialog')
```

O nome antigo entra no `test/deprecated-names.test.js`, que confere que ele dá o mesmo resultado do novo.

## Documentar

Cada componente tem uma história por estado (vazio, preenchido, erro, carregando, desabilitado), nos dois temas.
O `export default` da história leva:

- `title` no grupo certo (`Componentes/Button`, `Padrões/FormField`, `Extras/MotionPlayer`);
- `tags` com a situação: `stable`, `preview` ou `deprecated`;
- `parameters.docs.description.component`, cuja primeira frase vira o resumo no catálogo;
- `parameters.docs.guide`, com o que a página mostra antes dos exemplos: `use` (quando usar), `avoid` (quando não
  usar e o que usar no lugar), `keyboard` (as teclas) e `content` (como escrever os textos).

## Antes do pull request

```bash
corepack pnpm test                                   # testes de todos os pacotes
corepack pnpm build && corepack pnpm build-storybook
corepack pnpm --filter @syntelnet/docs a11y          # acessibilidade de todas as histórias, nos dois temas
corepack pnpm changeset                              # se alguém de fora vai notar a mudança
```

O workflow Conferência roda o mesmo em cada pull request, mais a comparação visual com a main. Se alguma história
mudou, a conferência reprova: confira as imagens no artefato `diferencas-visuais` e, se a mudança é a pedida, ponha
o rótulo `mudança visual` no pull request, que a conferência roda de novo e passa. Commits em português, um assunto por commit: `feat:`, `fix:`, `test:`, `chore:`.
