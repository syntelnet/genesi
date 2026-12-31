# Como contribuir com o Genesi

O Genesi é o design system da Syntel. Esta página diz onde cada coisa mora, como se chama e o que precisa estar
pronto antes de um pull request. A versão com exemplos está no Storybook, em Introdução › Arquitetura.

## Pedir ou propor

Abra uma issue antes do código, menos para corrigir defeito e documentação. Diga a tarefa que falha hoje, e não a solução.

| O que você traz | O que é preciso mostrar | O que costuma acontecer |
|---|---|---|
| Defeito | Como repetir, em qual pacote e versão | Correção, com um teste que falhava antes |
| Documentação errada ou que faltou | O trecho e o que você entendeu | Pull request direto |
| Preferência visual de uma organização | — | Fica no design system dela: papel do tema ou receita |
| Variante ou propriedade nova | Um caso real, e por que não bastam a propriedade que existe, a classe, o papel e a receita | Protótipo ou recusa com motivo |
| Peça nova | O caso de mais de um consumidor, ou um comportamento acessível difícil de acertar | Protótipo fora dos pacotes, antes de tudo |
| Mudança que quebra quem usa | Quem é afetado e o caminho de migração | Nome antigo aceito por uma versão, com aviso |

As perguntas que decidem, quem responde e quando se recusa estão na [visão](VISION.md#admissão-e-maturidade).

**Evidência de uso** é uma tela de verdade, descrita sem dados de cliente: o que a pessoa faz, o que tentou, onde parou. Print de outro produto,
"todo design system tem" e o pedido de um agente não são evidência.

### Quem revisa

- **A mantenedora**, Syntel Soluções, decide o que entra e registra o motivo.
- **Acessibilidade:** ainda não há uma pessoa nomeada. Até haver, um revisor que não escreveu a mudança faz a conferência à mão, e o pull request diz quem
  foi e com o quê: só o teclado, um leitor de tela, zoom de 200% e os dois temas. O axe roda sozinho e não substitui isso.
- **O outro adaptador:** mudança em Vue ou em React é revista nos dois, ou diz por que falta em um.

### Da prévia à saída

Proposta, junto com a escala da visão, até a mantenedora confirmar.

| Passagem | O que se exige |
|---|---|
| Entrar como `preview` | Vue e React, ou a falta declarada; guia completo; conferência de acessibilidade registrada; responsável com nome |
| `preview` para `stable` | Teste de comportamento nos dois adaptadores, um consumidor externo usando em produto e nenhuma mudança de interface na última versão menor |
| `preview` que sai | Ninguém usa, ou o responsável saiu e ninguém assumiu. Sai numa versão menor, com nota no `CHANGELOG.md` |
| `stable` para `deprecated` | Substituto pronto, guia de migração e a versão de saída anunciada |
| Sair do pacote | Só depois da versão anunciada, numa versão que diga que quebra |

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
| O que muda sem a marca (raiz, casca, sugestões de cor) | `packages/ui-*/src/neutral` | — |
| Rota de transição: as mesmas peças, com a marca de hoje | `packages/ui-*/src/legacy` | Padrões e Componentes |
| Telas e páginas montadas | `apps/docs/src/demos` | Modelos |
| Experimentos do framework | `apps/docs/src/playground` (Vue e o que é comum) e `apps/docs-react/src/playground` | Framework Playground |

Cada camada usa só as de baixo: componente não importa padrão, e padrão não importa a animação explicativa.
Cada pasta de componente ou padrão tem o `.vue`, o `index.js` que o exporta, as histórias (`.stories.js`) e, quando
há regra, o teste (`.test.js`).

Logotipo, crédito, fonte ou cor de marca entram só por `src/index`, `src/legacy` e os componentes de marca. Componente novo é exportado em
`src/neutral/index`, e assim chega às [duas distribuições](distribution/README.md). O que é de um projeto vira lugar a preencher, e
lugar vazio não deixa rastro.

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

As definições dessas regras, cada uma com exemplos do que passa e do que não passa, ficam em `packages/recipes/test/rules.mjs`,
com dono. `framework` vale para toda peça. `published` é gosto da identidade que o Genesi publica hoje, e vai com ela para a suíte
dela. Regra nova de gosto não entra como `framework`. A peça que passa a ler receitas entra em `PIECES` (`rules.test.mjs`): dali em
diante, o componente não pode mais escrever cor, espaço nem tamanho.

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

A peça que lê receitas leva também, no mesmo guia, `recipe` (o nome dela em `ANATOMY`), `anatomy` (cada parte, para quem desenha), `choices` (cada
escolha do desenho e a propriedade que a escreve) e `limits` (o que não se personaliza). E um exemplo em [`examples`](examples/README.md), nos dois
frameworks, com o nome da peça.

Nada disso se copia para outra lista. `apps/docs/scripts/catalog.mjs` monta, a partir das histórias, dos `exports` e dos tipos, o índice que agentes e
scripts leem (`llms.txt` e `catalog.json`, na raiz do Storybook). Com `--check`, ele reprova nome que não existe, propriedade inventada ou descontinuada,
link quebrado e biblioteca opcional fora da tabela. Também reprova valor que a propriedade não aceita e seção que fica vazia na versão em texto.

Mudança grande na documentação se confere com quem nunca a leu: o [teste de adoção](experiments/adoption/README.md) tem a tarefa e a rubrica.

## Framework Playground

Onde se experimentam as capacidades novas do framework, com identidades fictícias. Usa só entradas públicas: o que ainda não
existe não é simulado. A exceção é a página Casca, que lê `src/neutral` até a distribuição neutra ter nome. Quem entrega algo visível leva junto:

- a peça ou a opção em `Specimen` (e em `PieceSet`, do exemplo, se ela lê receitas), nos dois frameworks;
- a seção do papel novo em `SECTIONS` (`lab.js`): o teste acusa o que faltar;
- a linha na página Visão geral e, se houver controle novo, a cena em `apps/docs/scripts/playground.mjs`.

## Antes do pull request

```bash
corepack pnpm test                                   # testes de todos os pacotes
corepack pnpm --filter @syntelnet/docs test:browser  # se mexeu nas conferências: cada uma contra um defeito de propósito
corepack pnpm build && corepack pnpm build-storybook
corepack pnpm --filter @syntelnet/docs a11y          # acessibilidade de todas as histórias, nos dois temas
corepack pnpm --filter @syntelnet/docs interaction   # cada história só com o teclado e em 320 px (React: --side react --dir storybook-static/react)
corepack pnpm --filter @syntelnet/docs server --side vue   # cada história no servidor, sem DOM, e hidratada (e --side react)
corepack pnpm --filter @syntelnet/docs visual parity # o React igual ao Vue, pixel a pixel
corepack pnpm --filter @syntelnet/docs playground    # o Framework Playground (React: --dir storybook-static/react)
corepack pnpm --filter @syntelnet/docs catalog --check   # a documentação contra a API (depois do build)
node examples/check.mjs --out ~/exemplos              # os exemplos e os tutoriais, num projeto instalado
node quality/size.mjs --out ~/peso                    # quanto pesa cada peça no projeto de quem instala
node distribution/check.mjs --out ~/ensaio            # se mexeu em entradas, casca ou dependências: as duas instalações
corepack pnpm changeset                              # se alguém de fora vai notar a mudança
```

O workflow Conferência roda o mesmo em cada pull request, mais a comparação visual com a main. Se alguma história
mudou, a conferência reprova: confira as imagens no artefato `diferencas-visuais` e, se a mudança é a pedida, ponha
o rótulo `mudança visual` no pull request, que a conferência roda de novo e passa. O
rótulo não vale para a diferença entre o React e o Vue. O que cada conferência protege, como registrar uma exceção e o que só roda à
mão, antes de publicar, está em [quality/README.md](quality/README.md). Commits em português, um assunto por commit: `feat:`, `fix:`, `test:`, `chore:`.
