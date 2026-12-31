# Migração do catálogo por lotes

A situação de cada peça na fase 05F do [roteiro](../ROADMAP.md). **Concluída** quer dizer: a forma vem de receitas que uma
identidade substitui, igual em Vue e React; fora de um `GenesiScope`, a peça publicada continua como era; e o comportamento foi
conferido num projeto externo, com teclado e leitura de tela.

A lista está em [catalog.csv](catalog.csv), uma linha por pasta de `components` e `blocks`, mais a casca, o Inertia e a animação. O
teste [catalog.test.mjs](../packages/recipes/test/catalog.test.mjs), que roda em `pnpm test`, reprova peça sem linha ou sem destino, lote
fora da ordem de dependência e "concluída" que não lê receitas nos dois adaptadores.

## Situação

| Situação | Quantas | Quais |
|---|---|---|
| Concluída | 8 | Piloto (05D): `button`, `input`, `surface`, `form-field`, `dialog`. Lote 1: `checkbox`, `radio-group`, `switch` |
| Pendente | 86 | Lotes 2 a 19 |
| Incompatível | 0 | Os conflitos conhecidos de API estão na [migração](../architecture/migration.md#conflitos-que-exigem-mudança-incompatível) |
| Fora do framework | 2 | `syntel-credit` e `brain-red`: são da identidade da Syntel. [Lista de transferência](../architecture/migration.md#lista-de-transferência) |

**Próximo: lote 2, texto e grupo** (`textarea`, `label`, `search-input`, `field-group`, `chip-group`). O `field-group` vem logo porque
o título e o erro de um grupo de opções ainda têm a forma publicada em qualquer identidade.

A divisão em lotes é proposta: muda se a dependência mudar. Os lotes 17 a 19 podem sair do framework para kits, se a mantenedora decidir.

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
| E03 | `checkbox` | Parcial, com `name`, num formulário enviado pelo navegador: o Vue manda o valor, como se marcada; o React não manda | Dado diferente entre adaptadores. Quem envia por `v-model` não é afetado | Sem teste: medido nesta fase | Mantenedora: seguir o React muda o que o Vue envia hoje |
| E04 | Todas | Resolvida na 05G. No papel, sem fundos, marcada e desmarcada ficavam iguais e a chave sumia. O que mostra o estado agora mantém a cor (`print-color-exact`) | Nenhum | [`experiments/planning/check.mjs`](../experiments/planning/README.md), na caixa; opção e chave, vistas num PDF | Encerrada |
| E05 | `checkbox` | Os sinais são do Lucide. A identidade muda tamanho e cor; trocar o desenho, só em cada uso | Uma identidade com ícones próprios repete o ícone na tela | Teste do ícone de uso | Mantenedora: [papéis de ícone](contracts.csv) (`UI-21`) |
| E06 | `switch`, `radio-group` | A chave liga para a direita, e as medidas são à esquerda, também em idioma da direita para a esquerda | Vale para o catálogo inteiro | Sem teste | Mantenedora: suporte a RTL não está na visão |

## Como fechar um lote

1. Teste o defeito antes de corrigir, nos dois adaptadores.
2. Leve as classes para `packages/recipes/src`, com as partes e os estados em `ANATOMY`. Acrescente a peça a `PIECES`, em `rules.test.mjs`.
3. Mostre a peça em `experiments/identity` (somada no Norte, substituída no Sul) e em `check-pieces.mjs`, com um defeito plantado.
4. Rode `pnpm build` **antes** de `install.mjs`: o consumidor React recebe o `dist`.
5. Atualize a linha em `catalog.csv`, as exceções acima, o Framework Playground e o changeset.
6. Compare as fotos com a [referência](../reference/README.md). `calendar--vazio`, `datepicker--calendario` e `daterangefield--com-atalhos`
   marcam o dia de hoje: fora de 30/12/2026, saem diferentes. Compare essas com o relógio do navegador preso no mesmo dia, nos dois lados.

O teste das receitas limita as combinações de todas as peças a 120, e já são 109. O limite avisa quando uma variante multiplica as
outras, mas vai barrar os próximos lotes só pelo número de peças. Antes do lote 2, decida se ele passa a ser por peça.
