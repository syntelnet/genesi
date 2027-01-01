# Proposta de arquitetura

Como o Genesi. passa a sustentar design systems independentes sem quebrar quem já o usa. É o resultado da fase 04 do
[roteiro](../ROADMAP.md) e a entrada da 05A e da 05B, que podem confirmá-la ou derrubá-la.

**É uma proposta.** Os três pacotes neutros já são montados e conferidos ([distribution](../distribution/README.md)), sem nome
definitivo e sem publicação. O que as fases 05B a 05E provaram está nos resultados de [decisions.md](decisions.md). O que depende da mantenedora está em
[Escolhas humanas](#escolhas-humanas-antes-de-congelar-a-api).

| Arquivo | Conteúdo |
|---|---|
| Este | Comparação, combinação escolhida, dependências, exemplos, fronteira de suporte e sequência |
| [decisions.md](decisions.md) | Quatorze decisões numeradas, com alternativas, consequências, teste e reversão |
| [migration.md](migration.md) | Coexistência, mapa dos 82 contratos e conflitos incompatíveis |

Os códigos como `UI-02` e `TOK-11` são linhas de [contracts.csv](../inventory/contracts.csv). Nos exemplos,
`@framework/*` é um nome fictício: o nome real está em aberto.

## Em resumo

- **Combinação:** receitas substituíveis para o caso comum, partes públicas para mudar a anatomia, e geração de
  código só para o esqueleto de um design system novo. Comportamento nunca é copiado.
- **Cinco contratos públicos:** papéis, receitas por parte, partes com comportamento, configuração do app e escopo.
- **Três pacotes neutros** no lugar dos cinco atuais sem marca. Os `@syntelnet/*` de hoje continuam publicados e
  passam a reexportar os novos, com a marca e o visual atuais. A 05E separou; a reexportação espera o nome do framework (E6).
- **Fica o que funciona:** cor por papel, receitas em `cva`, reka-ui no Vue, Ark UI no React, textos trocáveis.
- **O maior risco está no escopo.** Medido: hoje uma segunda identidade numa parte da página herda valores da
  primeira, e o que abre em portal perde a identidade.

## O que foi medido

Experimentos descartáveis, fora do repositório, sobre os arquivos gerados na revisão `10c99db`. Os testes do projeto
não foram executados.

| # | Pergunta | Resultado |
|---|---|---|
| M1 | Uma classe que troca `--foreground` e `--layer` muda tudo o que deriva deles? | Não. `--card-foreground` e `--field` ficam com o valor da raiz: são apelidos, resolvidos onde foram declarados. São 9 em `:root` |
| M2 | Repetir os 9 apelidos na raiz do escopo resolve? | Sim. E um recipiente de portal no fim da página, com o mesmo atributo, recebe os mesmos valores |
| M3 | Um trecho claro dentro de uma página `.dark` funciona? | Não. O que a identidade não declara vem do escuro (`--background` em 22 22 22), e `.dark .on-page` continua valendo dentro do trecho claro |
| M4 | O pacote React roda no servidor? | Empacotado, sim: botão, janela aberta e link saem sem `window`. Importado direto pelo Node 24, não: `ERR_UNSUPPORTED_DIR_IMPORT`, porque o `dist` importa pastas |
| M5 | Os componentes Vue rodam no servidor? | Em parte. `TextLink` com endereço externo falha (`window is not defined`) e `Lightbox` também, mesmo fechado (`document is not defined`) |
| M6 | O servidor guarda estado entre pedidos? | No Vue, sim: cada janela renderizada aberta deixa uma camada presa. Depois de três pedidos, a próxima começou em 54, e não em 51 |
| M7 | Valores escuros só em `@media screen` deixam o papel claro? | Sim, sem repetir os valores claros |

Navegador: Chromium do Playwright. Nada foi conferido em Firefox, Safari ou Tailwind 4.

A tabela é a medição daquela revisão. Na 05J, M5 e M6 foram corrigidos, e toda história passou a ser desenhada no servidor
a cada pull request. O `ERR_UNSUPPORTED_DIR_IMPORT` de M4 continua.

## Três abordagens

- **A. Tema com receitas substituíveis.** A organização troca variáveis e as classes de cada parte. A marcação é do
  framework.
- **B. Primitivas com composição.** O framework entrega partes com comportamento; a organização monta a marcação.
- **C. Geração de código.** Um comando copia o componente para o projeto, que passa a ser o dono dele.

### Em casos concretos

| Caso | Hoje | A | B | C |
|---|---|---|---|---|
| Botão com o ícone acima do texto | Funciona com `class`, repetida em cada uso | Uma receita resolve para todos | Não precisa | Copia a peça para mudar uma classe |
| Botão com a espera no lugar do ícone | Não dá: o componente põe `LoaderCircle` antes do conteúdo | Muda o tamanho e a cor, não o lugar | Resolve: a parte da espera vai aonde a organização quiser | Resolve, e a regra de impedir o segundo clique passa a ser cópia |
| Janela com fundo de outra cor e fechar em texto | O fundo não aceita classe. `closable=false` tira o X e deixa compor outro | Resolve o fundo | Resolve o fechar | Resolve, com foco e camadas copiados |
| Campo com o erro acima do controle | Não dá: `FormField` fixa a ordem | Só com `order` no CSS, e a leitura fica fora da ordem visual | Resolve, se a ligação de `id` e `aria-*` for da parte | Resolve, e cada cópia pode perder a ligação |

A resolve a maioria das diferenças de identidade com o menor custo, mas falha quando muda a **ordem ou o elemento**.
B cobre esses casos, a um custo que só compensa neles. C resolve todos e transfere a manutenção.

### Por critério

| Critério | A. Receitas | B. Primitivas | C. Código gerado |
|---|---|---|---|
| Adoção | Baixo custo: declara valores e classes | Alto: a organização monta e testa cada peça em cada framework | Baixo no primeiro dia |
| Manutenção | Correção chega ao atualizar | Correção do comportamento chega; a marcação é da organização | Correção não chega: cada cópia se atualiza à mão |
| Acessibilidade | Garantida pelo framework; contraste é da identidade | Teclado e foco garantidos; ordem e nome dependem de quem monta | Depende de cada cópia |
| Paridade React e Vue | Uma receita serve aos dois | A mesma lista de partes nos dois | Duas cópias que se afastam |
| Distribuição | Pacotes no npm | Pacotes no npm | Registro de arquivos e comando a manter |
| SSR | A do componente | A da biblioteca de comportamento | A da cópia |
| Evoluir sem fork | Sim, até onde a parte existir | Sim | Não: o fork é o modelo |
| Compatibilidade com o atual | Alta: `buttonVariants` e as demais já são funções | Alta: acrescenta entradas | Baixa: troca o modo de instalar |

### Combinação escolhida

1. **A é o caminho comum.** Os componentes atuais ficam e passam a buscar a receita na identidade em uso.
2. **B é a saída quando a ordem ou o elemento muda.** Só ganha partes públicas a peça em que um caso real pede.
3. **C fica restrito ao que ninguém precisa atualizar:** o esqueleto de um design system novo e telas de exemplo.
   Um arquivo gerado importa os componentes, nunca os contém.

| Permanece | Muda | Sai do caminho neutro |
|---|---|---|
| Papéis de cor, canto, sombra e material, com os nomes atuais | A receita passa a poder ser trocada por identidade | Dependência de `@syntelnet/brand` |
| Receitas em `cva` e nomes de variante | Fundo, fechar, espera e ícones viram partes com nome | Inter, Archivo e carmim como padrão |
| reka-ui, Ark UI e a regra de camadas | Portal, idioma e fuso seguem o contexto | Regras aplicadas a toda a página |
| `genesi()` e `GenesiProvider` | Aceitam `identity` | Casca, animação e Inertia no caminho principal |

## Dependências

```mermaid
flowchart LR
  subgraph neutro[Framework neutro]
    base["@framework/base<br/>papéis, receitas padrão, textos, funções"]
    vue["@framework/vue"]
    react["@framework/react"]
  end
  subgraph legado["Legado neste repositório"]
    antigos["@syntelnet/tokens, recipes, core"]
    uivue["@syntelnet/ui-vue"]
    uireact["@syntelnet/ui-react"]
    brand["@syntelnet/brand"]
  end
  docs["Documentação (não publicada)"]
  subgraph fora[Outros repositórios]
    syntel["Design System da Syntel"]
    outra["Outra identidade"]
    produto["Produto"]
  end
  vue --> base
  react --> base
  antigos --> base
  uivue --> vue
  uivue --> antigos
  uivue --> brand
  uireact --> react
  uireact --> antigos
  uireact --> brand
  docs --> vue
  docs --> react
  docs --> brand
  syntel --> base
  syntel --> vue
  syntel --> react
  outra --> base
  outra --> vue
  outra --> react
  produto --> syntel
  produto --> outra
```

A seta significa "importa". Toda seta vai do mais específico para o mais geral, e por isso não há ciclo. O kit
opcional não aparece como pacote: é uma entrada própria dentro de cada adaptador (`@framework/vue/shell`), como já
acontece com `./shell`, `./explainer` e `./inertia`.

| Quem | Pode importar | Não pode importar |
|---|---|---|
| `base` | Bibliotecas sem interface (`cva`, `clsx`, `tailwind-merge`) | Vue, React, DOM ao carregar, qualquer identidade |
| `vue` e `react` | `base` e a biblioteca de comportamento do próprio lado | Um ao outro, `@syntelnet/*`, fonte, logotipo |
| Partes e componentes, dentro do adaptador | Partes e funções | Padrões e kit |
| Kit, dentro do adaptador | Componentes e padrões, pela mesma entrada que o público usa | Ser importado por componente ou padrão |
| `@syntelnet/*` | As entradas públicas do framework e `@syntelnet/brand` | Caminho interno do framework. Nenhum pacote novo depende deles |
| Design system externo | Entradas declaradas em `exports` | Caminho interno (`/src`, `/dist`, `/lib` não declarado) e `@syntelnet/*` |
| Produto | O design system que adotou e, no que ele não cobrir, as entradas públicas do framework | Caminho interno de qualquer um |

**Como se garante.** Três conferências, da mais barata à mais forte: o teste de regras que já existe
(`design-rules.test`) ganha "nada no framework importa `@syntelnet/*`"; `exports` sem curinga de pasta interna; e uma
instalação limpa, fora do monorepo, em que `@syntelnet/brand` não aparece na árvore. Só a última prova a separação.

**Por que três pacotes.** O npm instala dependências por pacote: enquanto `ui-vue` declarar `@syntelnet/brand`, não há
instalação neutra dele. Isso exige pacotes novos, mas não um por conceito. Papéis, receitas e funções mudam juntos, e
o inventário não registra quem use um sem os outros. Um pacote a mais só nasce quando houver dependência, ciclo de versão
ou responsável próprios ([D02](decisions.md#d02--pacotes-e-direção-das-dependências)).

### A marca na documentação

É um assunto separado do código distribuído. O Storybook é um aplicativo privado, que ninguém instala, e pode dizer
quem mantém o projeto. A regra proposta tem duas partes:

- **A moldura pode ter marca:** origem do nome, logotipo da mantenedora, crédito e licença. Usa `@syntelnet/brand`.
- **Os exemplos usam a base neutra:** quem copia um exemplo não leva identidade nenhuma. Uma segunda identidade
  fictícia fica disponível para mostrar a troca.

A mantenedora decidiu ir além da primeira parte: a documentação pública não tem marca nenhuma, só uma linha de texto no rodapé. As páginas da
marca ficam em `apps/docs/src/brand`, fora do site.

As páginas de logotipo e paleta da Syntel (`DOC-02`) seguem para o design system dela. Se o Genesi. terá uma identidade
visual própria, diferente da Syntel, é [escolha da mantenedora](#escolhas-humanas-antes-de-congelar-a-api).

## Exemplos

**Todo o código desta seção é pseudocódigo.** O que a 05B testou, com os nomes que ficaram, está em
[experiments/identity](../experiments/identity/README.md).

### Instalação mínima

Sem identidade própria: base neutra, fonte do sistema, nenhum ativo de marca.

```css
/* pseudocódigo: app.css */
@import 'tailwindcss';
@import '@framework/vue/styles.css';
```

```js
// pseudocódigo: main.js (Vue)
import { genesi } from '@framework/vue'

createApp(App).use(genesi()).mount('#app')
```

```tsx
// pseudocódigo: main.tsx (React)
import { GenesiProvider } from '@framework/react'

root.render(<GenesiProvider><App /></GenesiProvider>)
```

### Customização avançada

A organização declara a identidade uma vez e a usa nos dois frameworks. São três níveis, e só se desce quando o
anterior não basta.

```css
/* pseudocódigo: norte.css (nível 1, valores). Cada modo declara todos os papéis de base */
[data-genesi-scope='norte'] { --primary: 0 84 120; --corner-control: 0.5rem; /* … */ }
@media screen {
  [data-genesi-scope='norte'][data-genesi-mode='dark'] { --primary: 120 200 230; /* … */ }
}
```

```js
// pseudocódigo: identity.js (nível 2, receitas por parte). O que falta vem da base neutra
import { recipes } from '@framework/base'
import { cn } from '@framework/base/utils'

export const norte = {
  name: 'norte',
  recipes: {
    // Ícone acima do texto, em todos os botões
    button: { root: (variants) => cn(recipes.button.root(variants), 'h-auto flex-col gap-1 py-2') },
    // Substitui por inteiro o fundo da janela
    dialog: { overlay: () => 'norte-overlay' },
  },
  icons: { close: NorteClose },
}
```

```vue
<!-- pseudocódigo: NorteField.vue (nível 3, anatomia): o erro vem antes do controle -->
<script setup>
import { FieldRoot, FieldLabel, FieldError, FieldControl } from '@framework/vue/parts'
defineProps({ label: String, error: String })
</script>

<template>
  <FieldRoot :error="error">
    <FieldLabel>{{ label }}</FieldLabel>
    <FieldError />
    <FieldControl><slot /></FieldControl>
  </FieldRoot>
</template>
```

A ligação entre rótulo, erro e controle é das partes. A organização escolhe a ordem e não escreve `aria-*`.

### Duas identidades na mesma página, com portal

```tsx
// pseudocódigo: React. No Vue, o mesmo componente com <GenesiScope :identity="norte" mode="light">
<GenesiProvider>
  <GenesiScope identity={norte} mode="light">
    <Dialog>
      <DialogTrigger asChild><Button>Editar pessoa</Button></DialogTrigger>
      <DialogContent>…</DialogContent>
    </Dialog>
  </GenesiScope>

  <GenesiScope identity={sul} mode="dark">
    <Button>Novo pedido</Button>
  </GenesiScope>
</GenesiProvider>
```

```html
<!-- pseudocódigo: o que chega à página com a janela da primeira identidade aberta -->
<body>
  <div id="app">
    <div data-genesi-scope="norte" data-genesi-mode="light">…</div>
    <div data-genesi-scope="sul" data-genesi-mode="dark">…</div>
  </div>
  <!-- Um recipiente de portal por escopo, com os mesmos atributos, criado no navegador -->
  <div data-genesi-scope="norte" data-genesi-mode="light" data-genesi-portal>
    <div role="dialog" aria-modal="true">…</div>
  </div>
</body>
```

São dois caminhos para a mesma janela. As **receitas, os ícones e os textos** chegam pelo contexto, que atravessa o
portal no Vue e no React. As **variáveis CSS** não atravessam, porque seguem a posição no documento, e por isso o
recipiente repete os atributos (M1 e M2). A ordem das camadas continua única para a página inteira.

## Fronteira de suporte

*Suportado* tem conferência automática. *Experimental* funciona em algum caso medido, sem promessa. A coluna da
direita diz o que falta para subir.

| Área | Suportado | Experimental | Fora do escopo | O que falta |
|---|---|---|---|---|
| Navegador | Chromium atual, conferido a cada pull request | WebKit, com o uso pelo teclado conferido à mão, antes de publicar; Firefox, na mesma conferência, ainda sem a primeira execução | Navegador sem `:where`, `dvh` ou propriedades personalizadas | Uma execução limpa no Firefox, e o Safari de verdade |
| Frameworks | Vue 3.5 e React 19 | Nenhum | Vue 2, React 18 ou anterior, outros frameworks, Web Components | Os mínimos vêm dos manifestos |
| SSR no React | Nenhum | Empacotado, com `'use client'` (M4). Toda história desenha no servidor e hidrata, a cada pull request. Next.js 16 instalado de fora e usado pelo teclado, e o `dist` importado direto no Node, à mão ([05K](../distribution/RELEASE.md)) | Nada além do que está ao lado | A mesma prova a cada pull request, e um consumidor em uso |
| SSR no Vue | Nenhum | Empacotado. Toda história desenha no servidor e hidrata, a cada pull request. Nuxt 4 instalado de fora e usado pelo teclado, com `build.transpile` | Importar direto no Node, por distribuir `.vue` | A mesma prova a cada pull request, e um consumidor em uso |
| Empacotador | Vite, usado na documentação dos dois lados | Next.js; os demais que leem `exports` | Uso por `<script>` sem empacotador, CommonJS | Webpack e Rspack sem prova. Vite, Next.js e Nuxt têm instalação limpa |
| CSS | Tailwind 3.4 com o preset | Tailwind 4 com `theme.css`, compilado só nos consumidores da [referência](../reference/README.md); identidade em CSS comum | Tailwind 2; CSS pronto, sem Tailwind no projeto | Compilar o catálogo no Tailwind 4 e comparar |
| Tipos | TypeScript no React | Tipos no Vue, hoje só em funções | Flow | Declarações geradas para os componentes Vue |
| Ferramentas do repositório | Node 22.13 ou mais novo, e pnpm | Nenhum | Outros gerenciadores para desenvolver o Genesi. | Instalar os pacotes prontos não exige pnpm |

O Tailwind 4 declara navegadores mínimos próprios, mais novos que os do 3. Adotá-lo como caminho principal também
decide essa linha.

## Sequência de incrementos

Cada incremento cabe numa mudança revisável, soma sem quebrar e tem volta. As fases são as do roteiro, sem troca de
ordem.

| # | Fase | Incremento | Critério de saída |
|---|---|---|---|
| I1 | 05A | Congelar a referência: fotos das histórias, teclado e foco das quatro peças do primeiro ciclo | A mesma revisão, fotografada duas vezes, dá diferença zero |
| I2 | 05A | Caracterizar SSR, Tailwind 4 e nomes antigos | M4 a M6 reproduzidos por testes do repositório, marcados como falhas conhecidas |
| I3 | 05B | Receita por contexto em botão, campo, entrada de texto e janela | Sem identidade, diferença visual zero nos dois frameworks |
| I4 | 05B | Partes públicas de campo e janela | Duas anatomias passam nos mesmos testes de teclado, foco e nome acessível |
| I5 | 05B | Escopo e portal, em protótipo | Duas identidades na mesma página, cada uma com uma janela, sem valor trocado |
| **Parada** | 05B | **Confirmar ou rever D01, D04, D05, D06 e D07** | Os critérios de derrubada de cada decisão foram avaliados e registrados |
| I6 | 05C | Papéis completos por modo, apelidos no escopo e validação | Papel ausente reprova a geração; as medições M1 a M3 passam a dar o resultado certo |
| I7 | 05C | Papéis de tempo, regras globais com escopo opcional | O caminho atual não muda; o novo não altera nada fora do escopo |
| I8 | 05D | Estados comuns aos dois adaptadores e receitas das peças restantes do ciclo | Uma só receita por peça serve a Vue e React |
| I9 | 05E | Pacotes neutros (feitos) e fachadas `@syntelnet/*` (adiadas até o nome, E6) | Instalação neutra sem marca e fachada com diferença visual zero, conferidas fora do monorepo |
| I10 | 05F | Demais famílias, em lotes | Inventário fechado por lote, sem peça em dois arranjos |
| I11 | 05G a 05J | Dados, impressão, documentos, documentação e qualidade | Os critérios de cada fase no roteiro |
| I12 | 05K | Candidato local | Instalações limpas em Vue e React, com versões e integridade conferidas |

I3 a I8 acontecem dentro dos pacotes atuais, como acréscimo. Só o I9 cria pacotes, quando já se sabe o que vai dentro.

## Hipóteses abertas

Os requisitos genéricos da fase 03 ainda não foram revisados e **não foram usados aqui**. O que depende deles está
suposto, com uma saída barata se a suposição cair.

| # | Hipótese | Decisões afetadas | Por que é reversível |
|---|---|---|---|
| H1 | Claro e escuro bastam como modos no primeiro ciclo. Bastaram na 05C | D03 | A conferência só aceita os dois. Acrescentar outro muda o contrato, e não os nomes atuais |
| H2 | Densidade cabe em receitas e papéis de medida, sem ser um eixo próprio. **Revista na 05C:** virou um eixo, limitado a duas medidas (altura do controle e recuo lateral) | D03, D05 | O eixo é um atributo a mais no escopo. Sem ele, nada muda |
| H3 | Botão, campo, entrada de texto e janela bastam para revelar as partes que faltam | D05 | As partes só são declaradas preview, uma peça por vez |
| H4 | As receitas atuais, com valores neutros, servem de ponto de partida para outra identidade | D06 | A receita padrão pode mudar no framework, e a fachada fixa a atual |
| H5 | Um papel de ícone por função cobre a troca de família de ícones. Ainda sem prova: a 05D mudou o lugar do ícone, não a família | D05 | Papel novo é acréscimo |
| H6 | Duas famílias tipográficas, texto e título, cobrem a maioria das identidades. Bastaram nas identidades fictícias; tamanho de texto ainda não é papel | D03 | Papel novo é acréscimo |

Se a revisão da 03 contrariar uma delas, a mudança entra antes da parada da 05B.

## Escolhas humanas antes de congelar a API

Ordenadas por quando passam a impedir o trabalho. Cada uma tem recomendação para que o silêncio não vire decisão.

| # | Escolha | Recomendação | Necessária até |
|---|---|---|---|
| E1 | Aceitar a combinação da D01 como hipótese a testar | Aceitar | I3 |
| E2 | Revisar os requisitos genéricos da fase 03 e dizer quais podem ser usados | Revisar antes da parada da 05B | Parada |
| E3 | Onde guardar a referência visual congelada | Resumos conferíveis no Git e imagens num artefato durável, fora do histórico | I1 |
| E4 | Continuar com o Tailwind 3 | Manter nos `@syntelnet/*`; no framework, decidir depois de o 4 ser compilado no I2. Situação na 05C: a entrada neutra existe para os dois, e a do 3 usa o mesmo código do preset atual | I6 |
| E5 | Prefixo nas variáveis CSS, hoje sem nenhum (`--border`, `--input`) | Manter os nomes neste ciclo. É a última janela barata para mudar. Situação na 05C: nomes mantidos, e 12 novos sem prefixo; ainda dá para mudar, porque a entrada é experimental | I6 |
| E6 | Nome e escopo npm do framework, e se os pacotes novos são três | Três. O nome fica com a mantenedora. `@framework` é de outra organização no npm; as alternativas, com custo e volta, estão em [RELEASE.md](../distribution/RELEASE.md#nome-as-alternativas). **Em aberto: é o que bloqueia a publicação dos neutros** | I9 |
| E7 | Kit como entrada do adaptador, ou como pacote à parte | Entrada agora; pacote quando houver dependência ou responsável próprios. Situação na 05L: é como está (12 linhas do [catálogo](../inventory/CATALOG.md)), e a [visão](../VISION.md#quem-decide-o-quê) foi ajustada. Voltar atrás é mover a entrada e manter o caminho antigo | I9 |
| E8 | Idioma e fonte da base neutra | Português, como hoje, e fonte do sistema | I9 |
| E9 | Quanto de reka-ui e Ark UI faz parte do contrato (`VUE-06`, `REA-03`) | Só os nomes, propriedades e estados do Genesi. Situação na 05L: em aberto; os dois adaptadores ainda repassam o que a biblioteca aceita | I9 |
| E10 | Fechar os curingas que publicam pastas internas (`VUE-03`, `REA-01`) | Não levar ao framework; manter nas fachadas. Situação na 05L: feito nos neutros, que só têm entradas declaradas; nos `@syntelnet/*`, os curingas continuam | I9 |
| E11 | Navegadores suportados | As duas últimas versões de Chrome, Edge, Firefox e Safari, depois de testados | I12 |
| E12 | Prazo de `SyntelCredit`, `BrainRed` e do nome antigo das propriedades | Só depois da 06C, pelos critérios do roteiro. Situação na 05L: nenhum prazo marcado. Cada nome tem substituto, aviso, dono e volta em [deprecations.json](deprecations.json), e o critério 4 segue em aberto | 05L |
| E13 | Quem passa a publicar `@syntelnet/brand` | O repositório do Design System da Syntel. Situação na 05L: em aberto; quem publica continua sendo este repositório | 06A |
| E14 | Identidade visual da documentação do Genesi. | Resolvida na 05K: identidade própria, e a mantenedora só no crédito do rodapé ([D14](decisions.md#d14--marca-na-documentação)) | I9 |
| E15 | O que a versão 1.0 promete | Os cinco contratos, com dois consumidores externos em uso | Depois da 07A |
