# Como contribuir com o Genesi.

O Genesi. é uma base em React e Vue para construir design systems. Esta página diz onde cada coisa mora, como se chama e o que precisa estar
pronto antes de um pull request. A versão com exemplos está no Storybook, em Contribuir › Arquitetura.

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

| Camada | Pasta | Parte do menu |
|---|---|---|
| Marca de quem mantém o Genesi. | `packages/brand` e `apps/docs/src/brand` | Só no de compatibilidade: Marca |
| Tokens (paleta e papéis) | `packages/tokens/src` | Fundamentos |
| Receitas (a forma de cada variação) | `packages/recipes/src` | — |
| Componentes (uma peça, uma função) | `packages/ui-vue/src/components/<nome>` | Componentes, no grupo da função dela |
| Padrões (componentes juntos, para uma tarefa) | `packages/ui-vue/src/blocks/<nome>` | Componentes ou Padrões e exemplos, no grupo da função |
| Animação explicativa | `packages/ui-vue/src/explainer` | Outros formatos |
| O que muda sem a marca (raiz, casca, sugestões de cor) | `packages/ui-*/src/neutral` | — |
| Rota de transição: as mesmas peças, com a marca de hoje | `packages/ui-*/src/legacy` | Só no de compatibilidade: Compatibilidade |
| Telas e páginas montadas | `apps/docs/src/demos` | Padrões e exemplos |
| Páginas de texto, para as duas tecnologias | `apps/docs/src/docs` | Conforme o `title` |
| Menu, endereços que mudaram e tecnologias | `apps/docs/.storybook/navigation.js` | — |
| Experimentos do framework | `apps/docs/src/playground` (Vue e o que é comum) e `apps/docs-react/src/playground` | Playground |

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
| Nomes próprios (Genesi., Brain-Red) | Como são; o do framework, [com o ponto](#o-nome-genesi) |
| Documentação, nome das histórias, comentários, mensagens de commit | Português |
| Textos da interface | Português, em `lib/messages.js`, traduzíveis pelo plugin |

Nome de história com mais de uma palavra leva `name`, com acento e só a primeira maiúscula: `name: 'Lista vazia'`.
Os exemplos não usam o vocabulário de um cliente: empresa, pessoa, pedido, projeto.

## O nome Genesi.

Escreve-se sempre **Genesi.**, com G maiúsculo e o ponto. O ponto faz parte do nome e do logotipo; não é pontuação.

| Onde | Como |
|---|---|
| Logotipo, título, aba do navegador | Genesi. |
| Meio da frase | "O Genesi. cuida do foco". A pontuação da frase vem depois: "no Genesi., a cor tem nome". Antes de dois-pontos, prefira mudar a frase |
| Fim da frase | Um ponto só: "Conheça o Genesi." |
| Com complemento | Genesi. Framework |
| Código: pacote, endereço, pasta, componente, classe, prefixo `[Genesi]` no console | Sem o ponto: `genesi`, `GenesiProvider` |

**Cor do ponto.** As letras têm a cor do texto em volta, e o ponto tem a cor `primary` do tema em uso:

```html
Genesi.<span class="text-primary">.</span>
```

- Sobre fundo escuro, vale o `primary` do tema escuro. Onde não há cor, como no GitHub, na aba ou numa impressão em preto, o ponto fica na cor do texto.
- O ponto não se separa do nome, não muda de tamanho e não vira outro sinal. Não há símbolo: o ícone da aba é a inicial com o ponto.
- Na documentação, escreva só `Genesi.`: as páginas `.mdx` pintam o ponto (`apps/docs/.storybook/wordmark.js`). Um teste reprova o nome sem ponto.
- Licenças e históricos de versão já publicados ficam como foram escritos. Os README de `packages/tokens` e `packages/brand` mudam com a próxima versão deles:
  a prova da entrega exige que o conteúdo de uma versão publicada não mude.

## Nomes de propriedade

Componente novo segue o glossário de Referência › API em comum: `loading`, `description`, `error` e `invalid`,
`headingLevel`, `variant`, `tone`, `status`, `size` (`sm`, `md`, `lg`), `iconOnly`, `bordered`, `divider`, `flush`,
`compact`, `emptyText` e `#empty`, `v-model:<nome>`. Eventos em camelCase no `defineEmits`.

## Forma e cor

- A variação (variante, tamanho, tom, situação) mora numa receita em `packages/recipes/src`, com `cva`; o `.vue` chama
  a receita e não guarda mapa de classes.
- Cor só por papel (`bg-layer`, `text-muted-foreground`, `text-on-color`); nunca a paleta do Tailwind, `black`,
  `white` ou valor escrito (`bg-[#…]`).
- Cantos retos no Genesi., sempre pelo papel: `rounded-control` (botão, campo), `rounded-surface` (cartão, lista que abre)
  e `rounded-window` (janela). Valem zero; o tema de um projeto muda `--corner-control`, `--corner-surface` e
  `--corner-window`, com `--field-outline: 1px` nos campos. `rounded-full` só para círculo. Sombra só no que flutua (menu, janela, lista); no resto, linha fina.
- Texto fixo da interface vem de `useMessages()` (ou `message('grupo.texto')` no default de uma propriedade).

O teste `packages/ui-vue/test/design-rules.test.js` confere tudo isso.

As definições dessas regras, cada uma com exemplos do que passa e do que não passa, ficam em `packages/recipes/test/rules.mjs`,
com dono. `framework` vale para toda peça. `published` é gosto da identidade que o Genesi. publica hoje, e vai com ela para a suíte
dela. Regra nova de gosto não entra como `framework`. A peça que passa a ler receitas entra em `PIECES` (`rules.test.mjs`): dali em
diante, o componente não pode mais escrever cor, espaço nem tamanho.

## Trocar um nome

Nome trocado continua aceito, com aviso no console, por no mínimo uma versão. O aviso não diz quando ele sai: a versão de saída só é
anunciada quando os [critérios do roteiro](ROADMAP.md#critérios-para-retirar-contratos-antigos) estiverem cumpridos.

```js
import { renamed } from '../../lib/deprecate.js'

const props = defineProps({
  loading: { type: Boolean, default: false },
  /** Descontinuado: use loading */
  processing: { type: Boolean, default: undefined },
})
const busy = renamed(props, 'processing', 'loading', 'ConfirmDialog')
```

O nome antigo entra no `test/deprecated-names.test.js`, que confere que ele dá o mesmo resultado do novo, e em
[architecture/deprecations.json](architecture/deprecations.json), com o substituto, a versão em que foi trocado e o que falta para sair. Um teste
(`node --test architecture/*.test.mjs`) reprova nome antigo sem registro e saída anunciada antes da hora.

## Documentar

Cada componente tem uma história por estado (vazio, preenchido, erro, carregando, desabilitado), nos dois temas.
O `export default` da história leva:

- `title` no grupo da função, dentro das partes de `ORDER` (`Componentes/Ações/Button`, `Padrões e exemplos/Site/SiteHeader`), o mesmo em Vue e em React;
- `id`, com o endereço (`componentes-button`). Não muda quando a peça troca de grupo: links de fora, pares e fotos dependem dele;
- `tags` com a situação: `stable`, `preview` ou `deprecated`;
- `parameters.docs.description.component`, cuja primeira frase vira o resumo no catálogo;
- `parameters.docs.guide`, com o que a página mostra antes dos exemplos: `use` (quando usar), `avoid` (quando não
  usar e o que usar no lugar), `keyboard` (as teclas) e `content` (como escrever os textos).

A peça que lê receitas leva também, no mesmo guia, `recipe` (o nome dela em `ANATOMY`), `anatomy` (cada parte, para quem desenha), `choices` (cada
escolha do desenho e a propriedade que a escreve) e `limits` (o que não se personaliza). E um exemplo em [`examples`](examples/README.md), nos dois
frameworks, com o nome da peça.

As histórias mostram a peça sem marca: importam de `../neutral/shell` e `../neutral/color-picker`, e não da entrada publicada, que soma a marca. O que só existe na
publicada tem história em `src/legacy`.

### Os dois Storybooks

As mesmas histórias saem em duas aparências:

| | Site público | Compatibilidade |
|---|---|---|
| Comando | `build-storybook` | `build-storybook:compat` |
| Exemplos | Identidade neutra (`distribution/identity.json`), fonte do sistema | O tema publicado, com as fontes dele |
| Marca e rota de transição | Não entram, nem como arquivo | Entram |
| Para quê | Conhecer e usar o Genesi. | Conferir que nada mudou para quem já instalou. Nunca se publica |

A moldura das páginas tem as próprias cores (`doc-*` no Tailwind, `--doc-*` no CSS) e não lê as dos exemplos. Num exemplo, use os papéis de sempre; numa página de
texto, as peças de `apps/docs/src/docs/kit.jsx`.

Nada disso se copia para outra lista. `apps/docs/scripts/catalog.mjs` monta, a partir das histórias, dos `exports` e dos tipos, o índice que agentes e
scripts leem (`llms.txt` e `catalog.json`, na raiz do Storybook). Com `--check`, ele reprova nome que não existe, propriedade inventada ou descontinuada,
link quebrado e biblioteca opcional fora da tabela. O que é da marca é conferido também, mas sai à parte, em `legacy`; o que ainda pode mudar, em `experimental`. O que está no
npm vem de `distribution/releases.json`, lido do registro por `node distribution/releases.mjs --sync`, e "testado fora" só aparece com a execução registrada em
`examples/evidence.json` (`node examples/check.mjs --out … --record`). Propriedade de estado, foco, envio, portal ou acessibilidade precisa de descrição: no componente
ou, se vale para todas, em `catalog/glossary.mjs`; `--gaps` lista o que falta nas outras. Também reprova valor que a propriedade não aceita e seção que fica vazia na versão em texto.

Mudança grande na documentação se confere com quem nunca a leu: o [teste de adoção](experiments/adoption/README.md) tem a tarefa e a rubrica.

## Framework Playground

Onde se experimentam as capacidades novas do framework, com identidades fictícias. Usa só entradas públicas: o que ainda não
existe não é simulado. As exceções são a Casca e a entrada geral das peças, que leem `src/neutral` até a distribuição neutra ter nome. Quem entrega algo visível leva junto:

- a peça ou a opção em `Specimen` (e em `PieceSet`, do exemplo, se ela lê receitas), nos dois frameworks;
- a seção do papel novo em `SECTIONS` (`lab.js`): o teste acusa o que faltar;
- a linha na página Visão geral e, se houver controle novo, a cena em `apps/docs/scripts/playground.mjs`.

## Antes do pull request

```bash
corepack pnpm test                                   # testes de todos os pacotes
corepack pnpm --filter @syntelnet/docs test:browser  # se mexeu nas conferências: cada uma contra um defeito de propósito
corepack pnpm build && corepack pnpm build-storybook
corepack pnpm --filter @syntelnet/docs site          # o site sem marca, e a moldura separada dos exemplos (React: --dir storybook-static/react)
corepack pnpm --filter @syntelnet/docs navigation    # escolher a tecnologia, buscar, trocar, voltar e abrir endereços antigos
corepack pnpm --filter @syntelnet/docs a11y          # acessibilidade de todas as histórias, nos dois temas
corepack pnpm --filter @syntelnet/docs interaction   # cada história só com o teclado e em 320 px (React: --side react --dir storybook-static/react)
corepack pnpm --filter @syntelnet/docs server --side vue   # cada história no servidor, sem DOM, e hidratada (e --side react)
corepack pnpm --filter @syntelnet/docs visual parity # o React ao lado do Vue, pixel a pixel; diferença sem explicação reprova
corepack pnpm --filter @syntelnet/docs playground    # o Framework Playground (React: --dir storybook-static/react)
corepack pnpm --filter @syntelnet/docs catalog --check   # a documentação contra a API (depois do build)
corepack pnpm build-storybook:compat && corepack pnpm --filter @syntelnet/docs compat   # o que os pacotes publicados têm e o site não mostra (React: --dir compat-static/react)
node examples/check.mjs --out ~/exemplos              # os exemplos e os tutoriais, num projeto instalado
node quality/size.mjs --out ~/peso                    # quanto pesa cada peça no projeto de quem instala
node distribution/check.mjs --out ~/ensaio            # se mexeu em entradas, casca ou dependências: as duas instalações
node distribution/candidate.mjs --out ~/candidato     # se mexeu no que vai nos pacotes: o candidato, e a prova dele em distribution/RELEASE.md
corepack pnpm changeset                              # se alguém de fora vai notar a mudança
```

O workflow Conferência roda o mesmo em cada pull request, mais a comparação visual com a main, feita com o tema publicado. Se alguma história
mudou, a conferência reprova: confira as imagens no artefato `diferencas-visuais` e, se a mudança é a pedida, ponha
o rótulo `mudança visual` no pull request, que a conferência roda de novo e passa. O
rótulo não vale para a diferença entre o React e o Vue. O que cada conferência protege, como registrar uma exceção e o que só roda à
mão, antes de publicar, está em [quality/README.md](quality/README.md). Commits em português, um assunto por commit: `feat:`, `fix:`, `test:`, `chore:`.
