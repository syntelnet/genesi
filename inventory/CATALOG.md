# Migração do catálogo por lotes

A situação de cada peça na fase 05F do [roteiro](../ROADMAP.md). **Concluída** quer dizer: a forma vem de receitas que uma
identidade substitui, igual em Vue e React; fora de um `GenesiScope`, a peça publicada continua como era; e o comportamento foi
conferido num projeto externo, com teclado e leitura de tela.

A lista está em [catalog.csv](catalog.csv), uma linha por pasta de `components` e `blocks`, mais a casca, o Inertia e a animação. O
teste [catalog.test.mjs](../packages/recipes/test/catalog.test.mjs), que roda em `pnpm test`, reprova peça sem linha ou sem destino, lote
fora da ordem de dependência e "concluída" que não lê receitas nos dois adaptadores.

## Situação

| O quê | Linhas | Quais |
|---|---|---|
| Framework, concluídas | 8 | Piloto (05D): `button`, `input`, `surface`, `form-field`, `dialog`. Lote 1: `checkbox`, `radio-group`, `switch` |
| Framework, pendentes | 74 | Lotes 2 a 16, menos o `rich-text-editor` |
| Kits opcionais, pendentes | 12 | `rich-text-editor` e os lotes 17 a 19. Podem sair do framework, se a mantenedora decidir |
| Fora do framework | 2 | `syntel-credit` e `brain-red`: são da identidade da Syntel. [Lista de transferência](../architecture/migration.md#lista-de-transferência) |
| Linhas da tabela | 96 | |

**O que dá para dizer com isto.** Das 82 peças do framework, 8 têm a forma em receitas. É a migração da **forma**, e só dela. As outras já
funcionam, são publicadas e seguem cores, cantos e fontes pelo tema. Uma porcentagem única do projeto enganaria: peça não é esforço, e a
tabela não mede documentação, acessibilidade nem distribuição.

**Linha, ficha, exportação e variante** não são a mesma conta:

| Conta | Quantas | O que é |
|---|---|---|
| Linha desta tabela | 96 | Uma família: a pasta, com tudo o que ela exporta. `dialog` é uma linha e exporta dez nomes |
| Ficha da documentação | 97 | O que se procura no menu. Noventa e uma famílias têm a sua. A casca tem quatro (`AppLayout`, `AuthLayout`, `AppMenu`, `AccountMenu`), o Inertia uma (`InfiniteTable`) e a animação uma (`MotionPlayer`). As duas da Syntel ficam em Legado |
| Exportação | 180 no Vue, 176 no React | Os nomes que se importam das 97 fichas, contados em janeiro de 2027. Cada ficha aponta a sua linha |
| Combinação de variantes | 109 | Só das oito concluídas: cada parte vezes as variantes dela. O limite é por parte |

`catalog --check` reprova ficha sem linha e linha sem ficha. O teste da tabela confere os números da primeira lista.

**Próximo: lote 2, texto e grupo** (`textarea`, `label`, `search-input`, `field-group`, `chip-group`). O `field-group` vem logo porque
o título e o erro de um grupo de opções ainda têm a forma publicada em qualquer identidade.

## Lote 1: controles de escolha

| ID | Contrato publicado | Com identidade | Diferença entre Vue e React |
|---|---|---|---|
| `checkbox` | Mesmos nomes, propriedades e classes. Muda o sinal de parcial | `root`, `icon` | `v-model` e `checked`/`onCheckedChange`; E03 |
| `radio-group` | Mesmos nomes, propriedades e visual | `root`, `item`, `control`, `indicator`, `label`, `description` | Valor de qualquer tipo no Vue, texto no React; E01, E02 |
| `switch` | Mesmos nomes, propriedades e classes | `root`, `thumb` | Slot `thumb` e propriedade `thumb` |

**Corrigido, com o teste antes da correção** (`packages/ui-vue/test/choice.test.js` e `packages/ui-react/test/choice.test.tsx`):

| Defeito | Onde | Agora |
|---|---|---|
| Parcial aparecia igual a marcada; sem cor no Vue; sem sinal nenhum no React com `defaultChecked` | Vue e React | Um traço, na cor de marcada |
| Já parcial ao abrir, o campo se dizia "não marcada" ao leitor de tela | React | Diz "parcialmente marcada" |
| A chave era anunciada como caixa de seleção | React | Anunciada como chave |
| A descrição da opção era lida duas vezes, no nome e na descrição | Vue | O nome é só o rótulo |
| A caixa e o grupo citavam um rótulo que não existe | React | Sem referência quebrada |
| `className` e atributos em `RadioGroupItem` eram descartados; o tipo recusava `ref` e `onBlur` | React | Aceitos |

**O estado chega por atributo.** No React, o foco fica num campo escondido; no Vue, no botão à vista. Uma receita escrita com
`:focus-visible` só serviria a um dos dois. As três peças mostram `data-focus-visible`, `data-disabled`, `data-invalid` e `data-state`, com
os nomes que o Ark UI já usava, e o [guia](../packages/recipes/README.md#estados) os lista.

## Exceções

| ID | Peça | Exceção | Custo | Teste | Quem decide |
|---|---|---|---|---|---|
| E01 | `radio-group` | No React, em Chromium, o Tab para em cada opção enquanto nada foi escolhido. O React renomeia o campo ao redesenhar, e o navegador perde o grupo. Já é assim no publicado | Tabs a mais, só antes da primeira escolha | Contada uma vez em `check-pieces.mjs`, com o motivo | Ninguém: acompanhar o React |
| E02 | `radio-group` | O Ark repete o erro do grupo em cada opção; o reka-ui, não | Nenhum: o grupo anuncia o erro nos dois | `check-pieces.mjs`, "nome e rótulo" | Aceita |
| E03 | `checkbox` | Parcial, com `name`, num formulário enviado pelo navegador: no `@syntelnet/ui-vue`, o valor ainda vai, como se marcada, com aviso no console. No React e nos pacotes neutros, só vai depois de confirmada. `:submit-partial="false"` adota a regra nova | Quem envia por `v-model` não é afetado | `checkbox-form.test.*`, nos dois, e [`experiments/behavior`](../experiments/behavior/README.md) | Mantenedora: em que versão a regra nova passa a ser a padrão no Vue. Está no [registro](../architecture/deprecations.json) |
| E04 | Todas | Resolvida na 05G. No papel, sem fundos, marcada e desmarcada ficavam iguais e a chave sumia. O que mostra o estado agora mantém a cor (`print-color-exact`) | Nenhum | [`experiments/planning/check.mjs`](../experiments/planning/README.md), na caixa; opção e chave, vistas num PDF | Encerrada |
| E05 | `checkbox` | Os sinais são do Lucide. A identidade muda tamanho e cor; trocar o desenho, só em cada uso | Uma identidade com ícones próprios repete o ícone na tela | Teste do ícone de uso | Mantenedora: [papéis de ícone](contracts.csv) (`UI-21`) |
| E06 | `switch`, `radio-group` | A chave liga para a direita, e as medidas são à esquerda, também em idioma da direita para a esquerda | Vale para o catálogo inteiro | Sem teste | Mantenedora: suporte a RTL não está na visão |

## Os próximos lotes

A ordem segue a dependência, e o teste da tabela a confere: nenhuma peça vem antes das que usa. A divisão é proposta e muda se a dependência mudar.

| Lotes | Família | O que precisa estar resolvido antes |
|---|---|---|
| 2 | Texto e grupo | Nada bloqueia. Ver a conferência abaixo |
| 3 | Campos com formato | Lote 2: partem do campo de texto e do rótulo |
| 4 | O que abre por cima | Nada bloqueia desde a 05L: todas as camadas já levam a identidade |
| 5 | Listas e datas | Lotes 3 e 4. Papéis de ícone ([E05](#exceções)), porque a seta e o calendário são desenhos fixos |
| 6 a 11 | Cor, sinais, espera, texto, navegação e página | Papéis de ícone. A escala de texto: hoje, tamanho de letra é classe da receita, e não papel |
| 12 | Tabela e lista | Lotes 2, 4, 7 e 10. Densidade da linha, que ainda é medida fixa |
| 13 a 16 | Formulários, detalhe, conversa e conteúdo | Os anteriores, e a decisão sobre o editor como kit |
| 17 a 19 | Site, kits e casca | A mantenedora decidir se são kits ([E7](../architecture/README.md#escolhas-humanas-antes-de-congelar-a-api)) |

**O lote 2, conferido antes de começar.** As cinco peças não tinham teste. Agora têm, nos dois lados (`test/text-and-group.test.*`), e o contrato é o mesmo: ligação com o
campo, limpar a busca devolvendo o foco, Esc que limpa antes de fechar a janela, ordem da escolha. Nenhum defeito que impeça a migração. Três lacunas entram no lote:

| Peça | Lacuna | Como resolver no lote |
|---|---|---|
| `chip-group` | O erro é anunciado, e não aparece nas opções | Estado `invalid` no contrato da parte `item` |
| `chip-group` | Sem `name`, não vai no envio pelo navegador; só por `v-model` ou `value` | Aceitar `name`, com o teste do envio que a caixa já tem |
| `search-input`, `field-group` | Lupa, X e sinal de erro são do Lucide, com medida no componente | Partes `icon`, `clear` e `error`, como em `input` e `field` |

## Como fechar um lote

1. Teste o defeito antes de corrigir, nos dois adaptadores.
2. Leve as classes para `packages/recipes/src`, com as partes e os estados em `ANATOMY`. Acrescente a peça a `PIECES`, em `rules.test.mjs`.
3. Mostre a peça em `experiments/identity` (somada no Norte, substituída no Sul) e em `check-pieces.mjs`, com um defeito plantado.
4. Rode `pnpm build` **antes** de `install.mjs`: o consumidor React recebe o `dist`.
5. Atualize a linha em `catalog.csv`, as exceções acima, o Framework Playground e o changeset.
6. Compare as fotos com a [referência](../reference/README.md). `calendar--vazio`, `datepicker--calendario` e `daterangefield--com-atalhos`
   marcam o dia de hoje: fora de 30/12/2026, saem diferentes. Compare essas com o relógio do navegador preso no mesmo dia, nos dois lados.

As combinações têm limite **por parte**: 12, que cabe em três escolhas pequenas. O `root` do botão tem 54, com o motivo escrito no teste (`experimental.test.mjs`). Peça
nova não gasta a folga das outras, e a explosão aparece onde nasce. O que se chama e não chega à receita é acusado por `propagation.test.*`, nos dois adaptadores: cada parte é
desenhada com cada variante, dentro e fora de um escopo. Peça nova entra em `DRAW`, nos dois, ou eles reprovam.

## Limites conferidos na 05L

O que uma identidade ainda não alcança, mesmo nas oito peças prontas:

| Assunto | Hoje | Falta |
|---|---|---|
| Escala de texto | A família da letra, a largura e o peso do título são papéis. O tamanho é classe da receita (`text-sm`) | Papéis de tamanho, antes dos lotes de texto |
| Densidade | Troca duas medidas, a altura do controle e a margem dos lados, com os nomes que a identidade escolher | Linha de tabela, menu e as peças sem receita têm medida fixa |
| Ícones | Cada uso troca o seu; a receita muda tamanho e cor | Papéis de ícone na identidade: fechar, marcado, erro, espera |
| Variantes | A identidade dá forma às que existem. Nome inventado é recusado pelo tipo, no React, e pela conferência das receitas | Variante própria, com tipo ([D08](../architecture/decisions.md#d08--tipos)) |
| Tipos no Vue | Os tipos das receitas e das funções | Os componentes: nenhuma declaração é publicada |
| Troca DTCG | Ida e volta do subconjunto dão o mesmo CSS. O que não cabe é dito por nome, em `lost`, e o que não se entende é recusado | Nenhuma ferramenta de desenho foi testada. Não diga que funciona com uma |
| Direita para a esquerda | As setas do teclado seguem `dir` | A aparência, no catálogo inteiro (E06) |
| `DialogScrollContent` | Leva a identidade ao conteúdo, e a janela em si tem a forma publicada | Ler as receitas de `dialog`, no lote 4 |
