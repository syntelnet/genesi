# Registros de decisão

Parte da [proposta de arquitetura](README.md). Onde há resultado, ele vem do
[experimento da 05B à 05D](../experiments/identity/README.md); o resto está na situação **proposta**. As marcadas como *provisória*
dependem também de uma [hipótese aberta](README.md#hipóteses-abertas). "M1" a "M7" são as
[medições](README.md#o-que-foi-medido). O código mostrado é pseudocódigo.

| # | Decisão | Situação | Confirmada em |
|---|---|---|---|
| [D01](#d01--abordagem) | Receitas substituíveis, partes para a anatomia, geração só do esqueleto | Sustentada pela 05B e pela 06B; falta o aceite da mantenedora | 05B |
| [D02](#d02--pacotes-e-direção-das-dependências) | Três pacotes neutros; os atuais viram fachada | Sustentada na separação, com a fachada adiada; nomes escolhidos, `@genesi/*` | 05E e 05K; fachada depois da publicação |
| [D03](#d03--tokens-e-modos) | Papéis em variáveis CSS, completos em cada modo | Sustentada pela 05C, com dois ajustes | 05C |
| [D04](#d04--escopo-e-herança) | Escopo por atributo, com os atributos repetidos em cada portal | Sustentada em todas as camadas: janela, painel, menu, submenu, popover, lista e dica | 05B e 05L |
| [D05](#d05--anatomia-e-slots) | Partes com nome, só onde um caso pede | Sustentada no campo e no botão; papéis de ícone não testados | 05B, 05D |
| [D06](#d06--estilos-e-precedência) | A receita da identidade substitui a padrão; a classe do uso vence | Sustentada, com um ajuste para CSS comum | 05B, 05D |
| [D07](#d07--comportamento) | Contrato do Genesi. sobre reka-ui e Ark UI | Sustentada, com exceções [listadas](../inventory/CATALOG.md#exceções); estados em comum em sete peças; a espera guarda o foco | 05B, 05D, 05F, 05L |
| [D08](#d08--tipos) | Tipos próprios, gerados também para o Vue | Em parte: tipos da receita e do React. Variantes próprias e Vue não começaram | 05D; o resto na 05F |
| [D09](#d09--react-e-vue) | O mesmo contrato, cada framework no seu jeito, com SSR testado | Paridade sustentada; servidor provado no catálogo e em projetos com Next.js e Nuxt | 05D, 05J e 05K |
| [D10](#d10--configuração-do-app-e-estado-global) | Configuração por contexto, sem estado de módulo | Sustentada em idioma, fuso, textos, ícones e identidade. Tema, avisos e preferências guardadas ainda são da página | 05D e 05L |
| [D11](#d11--impressão) | Papel claro garantido; página e margem opcionais | Sustentada no Chromium, com PDF conferido em duas identidades | 05G |
| [D12](#d12--motion) | Tempos e curvas viram papéis; espera funcional não | Sustentada em botão, campo, janela e cena explicativa | 05C e 05G; demais peças na 05F |
| [D13](#d13--coexistência) | Fachadas compatíveis e retirada só na 05L | Contrato mantido, sem fachada ainda; migração e volta ensaiadas em projetos sintéticos | 05E e 06C |
| [D14](#d14--marca-na-documentação) | Documentação com a identidade do Genesi.; a mantenedora só no crédito do rodapé | Sustentada no site público. Substitui a de antes da 05K | 05K |

## D01 · Abordagem

**Decisão.** Tema com receitas substituíveis é o caminho comum. Partes com comportamento cobrem mudança de ordem ou de
elemento. A geração de código cria só o esqueleto de um design system novo e telas de exemplo.

**Por quê.** As receitas já são funções puras usadas pelos dois adaptadores (`REC-01`), e as bibliotecas de
comportamento já trabalham em partes. Falta abrir os dois pontos a quem está de fora.

**Descartadas.**
- *Só tema:* não muda a ordem do erro num campo nem o lugar da espera num botão.
- *Só primitivas:* cada organização refaria dezenas de peças, duas vezes se usar os dois frameworks.
- *Só código gerado:* correção de acessibilidade não chega às cópias, o que contraria o
  [princípio 3](../VISION.md#princípios-de-engenharia).

**Consequências.** Há dois níveis a documentar e a dúvida de quando descer. O framework assume manter nomes de parte
como API.

**Hipótese falsificável.** Duas identidades com anatomias distintas constroem botão, campo, entrada de texto e janela
sem copiar código do framework.
**Teste.** Na 05B, contar arquivos copiados e imports internos: o esperado é zero. A decisão cai se mais de uma das
quatro peças precisar de cópia, ou se a versão por partes exigir que a identidade escreva `aria-*` ou controle o foco.
**Resultado (05B).** Nenhum arquivo copiado, nenhum import interno, nenhum `aria-*` escrito pela identidade, em Vue e React.
Uma identidade resolveu tudo com receitas; a outra precisou de partes só no campo.
**Resultado (06B).** A identidade de um design system de fora, no lugar de uma fictícia, também não copiou arquivo nem importou nada interno.
**Reversão.** Receitas e partes são entradas acrescentadas em preview. Retirá-las não toca os componentes atuais.

## D02 · Pacotes e direção das dependências

**Decisão.** Três pacotes neutros: base, Vue e React. Kits são entradas dos adaptadores. Os `@syntelnet/*` atuais
passam a reexportar os novos. O nome dos neutros ficou em aberto até 1/1/2027: são os `@genesi/*`.

**Por quê.** `ui-vue` e `ui-react` declaram `@syntelnet/brand` como dependência direta (`UI-06`), e o npm não oferece
instalação parcial.

**Descartadas.**
- *Tirar a marca dos pacotes atuais numa versão nova:* quebra quem usa `SyntelCredit` e `BrainRed` ao atualizar.
- *Marca como dependência opcional:* o import falharia só na hora, em quem já usa.
- *Neutro como versão maior dos mesmos nomes:* as duas linhas não ficam lado a lado no mesmo projeto, e isso impede
  ensaiar a migração e a volta.
- *Um pacote por conceito (tokens, receitas, comportamento, ícones):* mais versões a combinar, sem consumidor que as
  use em separado.

**Consequências.** Uma fachada a manter durante a coexistência. Se o projeto instalar duas versões do framework, o
contexto de uma não alcança a outra: a fachada precisa aceitar a mesma versão. A prova do candidato reprova duas cópias.

**Hipótese falsificável.** Uma instalação do pacote neutro não traz `@syntelnet/*`, fonte nem logotipo.
**Teste.** Na 05E, instalar os `.tgz` fora do monorepo e listar a árvore; procurar imports proibidos no código; montar o
grafo dos manifestos e reprovar ciclo.
**Resultado (05E).** Sustentada em Vue e React, com Tailwind 3 e 4: quem pede um pacote neutro recebe de 62 a 181 pacotes, nenhum de
marca, de fonte ou com imagem, e a página só pede o próprio código. A mesma conferência acusa a marca nos pacotes de hoje e em 24
plantios de uma marca fictícia ([distribution](../distribution/README.md)). Dois ajustes:
1. *A direção ainda não inverteu.* Os neutros são montados a partir do código dos pacotes atuais, em vez de estes reexportarem os
   novos. A fachada, testada, perdia 42% do CSS no Tailwind 3 e dependeria de um nome não escolhido. O motivo e o que falta estão na
   [migração](migration.md#a-ordem-mudou-na-05e).
2. *O kit é só entrada*, como na E7: casca, animação, vídeo e horário não vêm no caminho principal da neutra.
**Reversão.** Até o I9 nada foi separado. Depois, e antes de publicar, basta voltar o código às pastas atuais, porque as
fachadas têm as mesmas entradas.

## D03 · Tokens e modos

*Dependia de H1, H2 e H6.*

**Decisão.** O contrato em execução são as variáveis CSS com nome de papel, os mesmos de hoje. Uma identidade declara
**todos** os papéis de base em **cada** modo. Os apelidos (`--card-foreground`, `--field`) são do framework. O JSON atual
continua como formato interno, e o gerador é uma ferramenta opcional: quem preferir escreve o CSS à mão. A base neutra
não declara fonte de marca nem papel de marca.

**Por quê.** Os nomes por papel já separam uso de valor (`TOK-01`). A falta de um papel hoje não dá erro: o valor vem de
onde estiver mais perto (M3). O gerador também lê só seis dígitos do hexadecimal e descarta a transparência sem avisar.

**Descartadas.**
- *Adotar o DTCG já como formato interno:* nenhum consumidor pediu troca de arquivos. Fica como saída possível do
  gerador.
- *Variáveis em cor completa (`oklch`), no lugar de canais:* mais limpo e com mais gama, mas quebra quem redefine
  `--primary: 0 84 120`. Está nos [conflitos](migration.md#conflitos-que-exigem-mudança-incompatível).
- *Tokens por componente (`--button-bg`):* multiplicam nomes públicos, e a receita já resolve.

**Consequências.** Identidade escrita à mão fica mais longa. Em troca, nada é herdado por acidente. `--brand-symbol` e os
tons carmins ficam só na fachada.

**Hipótese falsificável.** Todo papel que os componentes usam é declarado ou derivado; não há valor vindo de fora.
**Teste.** Validação que compara os papéis usados nas classes com os declarados em cada modo: ausência, sobra, valor
inválido ou transparência perdida reprovam. Uma identidade com valores inconfundíveis não mostra nenhum valor da base.
**Resultado (05C).** Sustentada. O contrato tem 74 papéis: 62 das 63 variáveis publicadas (`--brand-symbol` ficou de fora) e 12
novos. Os valores da Syntel, escritos como identidade, dão as mesmas variáveis publicadas. Com valores inconfundíveis na
página, nada dela apareceu nos trechos, no tema atual e na entrada neutra. Dois ajustes:
1. *Completo não é declarar tudo.* São 14 papéis obrigatórios por modo. Os outros têm um padrão tirado da própria identidade,
   e a folha do framework escreve um ponto de partida para todos em cada escopo. O que falta nunca vem da página.
2. *O gerador deixou de ser opcional na prática.* Escrever o CSS à mão continua possível, mas só os dados são conferidos.

O defeito do hexadecimal foi corrigido também no gerador atual: valor inválido agora impede a geração. O
[DTCG](../packages/tokens/experimental/README.md#troca-com-outras-ferramentas) entrou como troca, num subconjunto, e
não como formato interno.
**Reversão.** A validação pode virar aviso sem mudar o CSS. Nenhum nome atual é trocado.

## D04 · Escopo e herança

**Decisão.** Um componente de escopo recebe a identidade e o modo. Ele:
1. escreve `data-genesi-scope` e `data-genesi-mode` na sua raiz, sempre os dois, com o modo do escopo de fora quando
   não recebe um;
2. entrega receitas, ícones e textos por contexto;
3. mantém um recipiente de portal no fim da página, com os mesmos atributos, idioma e direção.

A folha do framework repete os apelidos em `[data-genesi-scope]` e aplica ali cor e fonte do texto. Nenhuma regra olha o
modo de um antepassado. Sem escopo, vale o app inteiro, como hoje.

**Por quê.** M1 a M3. O atributo leva o nome do projeto porque o Ark UI já escreve `data-scope` e `data-part` nas partes
dele. O reka-ui instalado (2.12.0) aceita um destino comum para os portais (`teleportTo`), e o `Portal` do Ark aceita um
recipiente. A faixa declarada hoje no `ui-vue` começa em 2.5.0, e não foi conferido desde quando a opção existe.

**Descartadas.**
- *Portal dentro do escopo:* herda as variáveis, mas `overflow` e `transform` de um elemento acima cortam ou deslocam a
  janela.
- *Shadow DOM:* isola tudo, inclusive o CSS do Tailwind, os rótulos e as fontes do projeto.
- *Copiar as variáveis calculadas para o portal:* fica velho quando o modo muda.
- *Só a classe `.dark`:* não distingue identidade e depende do antepassado.

**Consequências.** Três componentes usam `dark:` (`Stepper`, `RichTextEditor` e `SyntelCredit`), que olha o antepassado:
os dois primeiros precisam de um papel. O `ChartPanel` observa a classe do `<html>` para se redesenhar e passa a observar o
próprio escopo. Os portais mudam de lugar no documento só para quem usar escopo. A fila de camadas segue única na página.

**Hipótese falsificável.** Com duas identidades em modos opostos, uma dentro da outra ou lado a lado, cada componente e
cada portal mostra só os valores da sua.
**Teste.** Repetir M1 a M3 como teste no navegador, com janela, lista, menu e dica abertos em cada escopo; trocar o modo
com a janela aberta; abrir a janela de um escopo sobre a do outro e fechar com Esc, uma por vez.
**Resultado (05B).** Sustentada, com uma troca: em vez de um recipiente único por escopo, cada portal põe em volta do próprio
conteúdo um elemento sem caixa (`display: contents`) com os atributos. Não há nada para criar antes de a janela abrir, e uma
janela que já nasce aberta sai certa. Oito combinações de tema e página, janela sobre janela e troca com a janela aberta
passaram sem vazamento. Só o `DialogContent` faz isso hoje: lista, menu, dica, painel lateral e `DialogScrollContent` ainda
saem do escopo sem a identidade.
**Resultado (05C).** O escopo ganhou um terceiro atributo, `data-genesi-density`, herdado como o modo. As regras do campo dentro
de uma camada seguem o modo do escopo, e não o `.dark` da página. Continuam olhando a página o `Stepper`, o `RichTextEditor` e o
`ChartPanel`.
**Resultado (05L).** Sustentada em todas as camadas: janela, janela com rolagem, painel, menu, submenu, popover, lista e dica, também uma dentro da
outra. O elemento com os atributos deixou de ser fixo em volta do conteúdo: ficando na página, ele era escondido do leitor de tela quando outra janela abria, e a
lista aberta dentro dela sumia junto. Agora ele é o destino do portal, entra com o conteúdo e sai quando fica vazio. `Stepper`, `RichTextEditor` e
`ChartPanel` leem o modo do próprio escopo. Dentro do escopo ou fora dele, a fila de camadas continua uma só.
**Reversão.** O escopo é opcional. Se falhar, o suporte recua para uma identidade por página, sem mudar API existente.

## D05 · Anatomia e slots

*Provisória: H2, H3 e H5.*

**Decisão.** Cada peça publica a lista das suas partes, com o mesmo nome no Vue e no React. A parte serve a duas coisas:
é a chave da receita (`dialog.overlay`) e, onde um caso pedir, um componente que se compõe. O componente pronto é montado
com as mesmas partes. Ícones embutidos passam a papéis: fechar, marcado, parcial, abrir, espera e erro.

| Peça do primeiro ciclo | Partes propostas |
|---|---|
| Botão | raiz, espera |
| Campo | raiz, rótulo, ajuda, erro, controle, contador |
| Entrada de texto | raiz |
| Janela | raiz, gatilho, fundo, conteúdo, cabeçalho, título, corpo, rodapé, fechar |

**Por quê.** Hoje o fundo da janela não aceita classe, a espera do botão tem lugar fixo e o campo fixa a ordem. Trocar o
Lucide não é possível (`UI-21`).

**Descartadas.**
- *Um slot para cada canto:* o número de slots cresce com cada pedido, e a ordem continua do framework.
- *Propriedade de posição (`iconPosition`, `errorPosition`):* cada identidade acrescentaria uma opção que as outras não
  usam.
- *Abrir as partes de todas as peças de uma vez:* congelaria nomes que ninguém testou.

**Consequências.** Nome de parte vira API. Quem compõe pode montar errado: em desenvolvimento, falta de título na janela
ou de rótulo no campo dá aviso no console. `icons` já é o nome da lista do `IconPicker` em `genesi()`; os papéis de ícone
ficam dentro da identidade para não se confundirem.

**Hipótese falsificável.** O componente pronto e uma montagem por partes têm a mesma árvore de acessibilidade.
**Teste.** Os mesmos testes de teclado, foco e nome acessível rodam sobre as duas montagens, nos dois frameworks.
**Resultado (05B).** Bastaram quatro partes no campo: raiz, rótulo, ajuda e erro. A parte "controle" não foi preciso: a raiz
entrega `field`, como o `FormField`. As partes da janela já eram públicas e serviram para levar as ações ao alto. O contador
e os papéis de ícone não foram testados.
**Resultado (05D).** O botão ganhou raiz e espera, e o campo, o contador. O `Button` é montado com as mesmas partes, e um teste compara
as duas árvores. A entrada de texto precisou de duas partes a mais, ícone e recuo: sem o recuo, mudar o ícone de lado punha o
texto por baixo dele. O campo em partes tinha um defeito: sem `FieldLabel`, ficava sem nome, e sem `FieldDescription`, apontava para um
id que não existia. Agora cada parte se registra na raiz. Os papéis de ícone continuam sem prova: o X da janela e o círculo do
erro são do Lucide.
**Reversão.** Partes entram como preview e podem mudar em versão menor até a 05F.

## D06 · Estilos e precedência

*Provisória: H4.*

**Decisão.** Uma receita é uma função que recebe variantes e devolve nomes de classe. Não importa como a organização os
produz: `cva`, Tailwind ou CSS comum. A ordem é uma só:

1. estrutura mínima, do framework: o que a peça precisa para funcionar, como a posição da janela e o texto só para
   leitor de tela;
2. receita da parte: a da identidade **substitui** a padrão, sem somar;
3. `class` ou `className` no uso, que vence por último.

Quem quer somar importa a receita padrão e a chama. As receitas padrão da base neutra são as atuais, com valores neutros.

**Por quê.** Substituir evita disputa de especificidade: o que não se quer não chega à página. As receitas atuais só citam
papéis, então a diferença visual da Syntel deve estar nos valores e nas fontes. Assim, a fachada não precisa de receitas
próprias.

**Descartadas.**
- *Somar sempre a receita da identidade à padrão:* depende do `tailwind-merge`, que só entende classes do Tailwind.
- *Camadas do CSS (`@layer`) em tudo:* o CSS sem camada do projeto passaria a vencer sempre. É mudança visível para quem
  já usa. Serve só à folha neutra nova.
- *CSS em execução:* custo no navegador e no servidor, e folha a mais para sincronizar.
- *Outro motor de estilos (vanilla-extract, Panda):* troca a ferramenta de todos sem resolver a anatomia.

**Consequências.** Tamanho e espaço escritos no componente (`UI-28`) precisam ir para receitas. Uma receita que substitui
a padrão perde o contorno de foco se não o declarar: a conferência de identidade reprova isso. A classe de estrutura vira
compromisso do framework e deve ser pequena.

**Hipótese falsificável.** A mesma função de receita serve ao Vue e ao React, e uma receita sem Tailwind funciona nas
quatro peças.
**Teste.** Na 05B, uma das duas identidades escreve as suas receitas em CSS comum. Sem identidade, a comparação visual dá
diferença zero.
**Resultado (05B).** Sustentada: uma identidade soma classes do Tailwind, a outra só usa CSS comum, e a mesma função serve aos
dois adaptadores. Sem identidade, nenhuma diferença. Três atritos: a margem da janela está repetida em quatro receitas
(conteúdo, cabeçalho, corpo e rodapé); o `@tailwindcss/forms` estiliza todo `input`, e quem escreve CSS comum precisa declarar
o próprio foco; a fonte de título estava fixa em todo `h1` a `h3`, o que pediu os papéis `--font-heading*`.
**Resultado (05D).** A ordem não valia para CSS comum: com a folha importada pelo JavaScript, `px-10` no uso perdia para o
`padding` da identidade, sem aviso. O CSS da identidade passa a entrar em `@layer components`, dentro do arquivo do Tailwind. É só o da
identidade: o CSS do projeto continua fora de camadas, como quer a alternativa descartada acima. Com isso, uma classe utilitária da estrutura vence a
regra da identidade, o que protege a função. No Tailwind 3, a camada só guarda a classe que encontra escrita, e nome montado aos pedaços se
perde. Tamanho e espaço das peças do ciclo saíram dos componentes, e um teste reprova a volta. O contorno retirado por classe é aviso na
conferência; o retirado em CSS só se vê no navegador, e o roteiro o procura.
**Reversão.** Se o contexto custar caro ou atrapalhar os tipos, a mesma receita entra por fábrica
(`createButton({ recipe })`), sem mudar a sua assinatura.

## D07 · Comportamento

**Decisão.** O contrato do Genesi. são os nomes de parte, as propriedades documentadas, o teclado, o foco e os estados. reka-ui e Ark UI
continuam por baixo, um em cada adaptador. O que a biblioteca aceitar a mais continua passando, mas é específico do
adaptador e sem garantia. Os estados que uma receita pode usar formam uma lista comum: aberto ou fechado, marcado,
parcial, desativado, inválido, foco visível e em espera. O adaptador completa o atributo que a biblioteca não escreve.

**Por quê.** Hoje a mesma caixa de seleção precisa de classes diferentes em cada lado: `aria-[invalid=true]` e `disabled:`
no Vue, `data-[invalid]` e `data-[disabled]` no React. Enquanto for assim, uma receita não serve aos dois.

**Descartadas.**
- *Escrever o comportamento do zero:* foco e leitores de tela são o que há de mais caro para acertar.
- *Ark UI também no Vue:* ele existe e daria o mesmo motor aos dois, mas troca a API que o `ui-vue` herdou do reka-ui.
  Com o contrato próprio, a troca vira uma opção futura e interna.
- *Expor as bibliotecas como contrato:* uma versão maior delas viraria versão maior do Genesi.

**Consequências.** Nas janelas, algumas propriedades diferem entre os adaptadores (`UI-02`): a diferença é documentada
primeiro e unificada só se um caso pedir.

**Hipótese falsificável.** Um mesmo roteiro de teclado e foco, escrito uma vez, passa nos dois adaptadores.
**Teste.** Roteiros por peça na 05A, executados nos dois Storybooks. Derruba a decisão se mais de um passo por peça
precisar de exceção.
**Resultado (05B).** O mesmo roteiro passou nos dois, com duas anatomias. Uma exceção na janela, dentro do limite: escolher o
foco inicial é `initialFocusEl` no React e o evento `openAutoFocus` no Vue. Falha anterior confirmada nos dois: o botão em
espera fica `disabled` e perde o foco; o Tab seguinte volta à janela.
**Resultado (05D).** As partes, as variantes e os estados viraram dados (`experimental-check.js`), com o seletor de cada estado. Botão,
entrada de texto e janela respondem aos mesmos seletores nos dois adaptadores. A caixa de seleção continua com atributos diferentes
no Vue e no React e fica para a 05F.
**Resultado (05F, lote 1).** Caixa, opção e chave mostram os estados pelos mesmos atributos nos dois. O adaptador do Vue acrescenta
`data-invalid` e `data-focus-visible`, e a opção inteira ganha `data-state`. O mesmo roteiro de teclado, ponteiro e nome passa nos dois,
com uma exceção: num grupo ainda sem escolha, o Tab para em cada opção no React ([E01](../inventory/CATALOG.md#exceções)).
**Resultado (05L).** Corrigida a falha da 05B: o botão em espera continua com o foco e no Tab, diz `aria-disabled` e `aria-busy`, e ignora clique, Enter e
Espaço. `disabled` continua sendo de quem usa, e tira o foco. Vale em botão, formulário em janela, mensagem, editor e menu da conta, conferido no Chromium e no
WebKit ([prova](../experiments/behavior/README.md)). Fica em aberto o controle que se desativa por chegar ao limite, como a seta da última página: ele ainda perde o foco.
**Reversão.** O contrato é uma camada fina sobre o que existe; sem ela, os componentes continuam iguais.

## D08 · Tipos

**Decisão.** As propriedades próprias do Genesi. e as do elemento HTML da raiz formam o tipo público. As variantes saem do
tipo da receita, para a organização acrescentar as suas sem mudar o framework. O Vue passa a publicar declarações geradas
do código atual, sem exigir migração para TypeScript.

```ts
// pseudocódigo: a organização reexporta o botão com as variantes dela; em execução é o mesmo componente
export const Button = withVariants<typeof norte.recipes.button.root>(BaseButton)
```

**Por quê.** Os componentes Vue não têm tipos (`VUE-05`), e parte dos React herda centenas de propriedades da biblioteca
(`REA-03`).

**Descartadas.**
- *Ampliar o tipo global (`declare module`):* duas identidades no mesmo projeto brigariam pelos nomes.
- *Reescrever os componentes Vue em TypeScript:* mudança grande que não melhora o contrato.
- *Variante como texto livre:* perde o erro de digitação, que é o que o tipo deve pegar.

**Consequências.** Tipos publicados passam a ser API. Os componentes atuais mantêm a herança; só entradas novas nascem
enxutas.

**Hipótese falsificável.** As declarações geradas no Vue acusam variante inexistente e aceitam todos os exemplos do
catálogo.
**Teste.** Compilar os exemplos das quatro peças num projeto externo, com casos que devem falhar.
**Resultado (05D).** Peça, parte e variante inexistentes na receita reprovam no `tsc` de um projeto externo, e a conferência em
JavaScript diz o mesmo a quem não usa TypeScript. `withVariants` não foi feito: nenhuma das duas identidades precisou de variante nova.
As declarações do Vue também não.
**Situação (05L).** Não mudou. Os dois continuam pendentes, e a API em texto é o que existe hoje para quem usa Vue com TypeScript.
**Reversão.** Retirar as declarações geradas devolve o estado de hoje.

## D09 · React e Vue

**Decisão.** Um só contrato por peça: partes, variantes, estados, teclado e textos. A forma de usar é a de cada framework:
`v-model` e slots no Vue, `value`/`onValueChange` e `children` no React. Uma peça só passa a estável com os dois. A
comparação entre eles, que hoje só relata, reprova nas peças já migradas.

Nada lê `window`, `document` ou `localStorage` ao carregar ou montar. O React distribui arquivos que o Node consegue
importar. O Vue distribui `.vue`: a 05K mediu a alternativa e não achou ganho para quem usa empacotador.

**Por quê.** M4 a M6.

**Descartadas.**
- *API idêntica nos dois:* contraria o hábito de cada comunidade e não melhora o resultado.
- *Um adaptador principal e outro derivado:* o segundo sempre atrasaria.
- *Web Components para ambos:* formulários, SSR e estilos ficariam mais difíceis nos dois.
- *Gerar um a partir do outro:* o gerador viraria mais um produto a manter.

**Consequências.** Botão e outras peças simples do React passam a ler contexto e a exigir `'use client'`. Continuam
podendo ser usadas a partir de um componente de servidor.

**Hipótese falsificável.** As quatro peças renderizam no servidor e hidratam sem aviso, nos dois frameworks.
**Teste.** Projeto externo com servidor: renderizar, hidratar e comparar; dez pedidos seguidos dão o mesmo resultado.
**Resultado (05D).** Em teste, campo, botão e superfície em partes saem do servidor já ligados e montam no navegador sem aviso, nos
dois. Falta o projeto com servidor de verdade.
**Resultado (05J).** Sustentada no catálogo inteiro, com o código deste checkout: cada história é desenhada no Node, sem DOM, junto com as outras, e hidratada.
Antes, 52 falhas no Vue e 24 no React. A comparação entre os dois passou a reprovar em toda história, e não só nas peças migradas. Os
arquivos do React ainda não são importáveis direto no Node.
**Resultado (05K).** Sustentada em projetos instalados de fora, só com os tarballs: Next.js 16 e Nuxt 4 respondem dez pedidos iguais, montam sem aviso, e a
janela abre e devolve o foco. Dois achados: o React só abria com empacotador, corrigido no build; e o Nuxt compila e responde 500 sem
`build.transpile`, porque o Node não abre `.vue`, o que ficou escrito no guia ([distribution/RELEASE.md](../distribution/RELEASE.md)).
**Reversão.** SSR segue marcado como experimental, por framework, se um deles falhar.

## D10 · Configuração do app e estado global

**Decisão.** Textos, idioma, fuso, navegação, ícones, identidade e destino de portal vêm do mesmo contexto. Funções puras
recebem idioma e fuso por parâmetro. O que hoje é do módulo continua funcionando na fachada e deixa de ser usado pelos
componentes. Preferência guardada no navegador leva prefixo e lê a chave antiga.

**Por quê.** Textos e navegação já são por app, mas idioma das datas e fuso são do módulo (`COR-02`, `UI-15`): no servidor,
um pedido em inglês mudaria a data de outro. Oito componentes ignoram o idioma ao formatar números (`UI-20`).

**Descartadas.** *Manter o estado do módulo e documentar:* o defeito aparece só sob carga e em produção. *Um contexto por
assunto:* mais componentes em volta do app, sem ganho.

**Consequências.** Números passam a seguir o idioma configurado, o que muda o que se vê para quem já trocou o idioma.
É correção, mas precisa ser anunciada.

**Hipótese falsificável.** Dois apps, ou dois pedidos simultâneos, com idiomas diferentes nunca misturam formatos.
**Teste.** Duas renderizações intercaladas no servidor e dois apps na mesma página.
**Resultado (05J).** Em parte. A mesma história desenhada ao mesmo tempo em dois idiomas não mistura mais formatos: o `MessageThread` usava o idioma
do módulo. O fuso continuava do módulo, e dois pedidos em fusos diferentes ainda se misturariam.
**Resultado (05L).** Sustentada em idioma, fuso, textos, números e lista de ícones, em três desenhos seguidos no servidor e em dois apps na mesma página. As
funções de data recebem idioma e fuso; `useDates()` entrega as do app. Criar um app não muda mais nada no módulo. Continuam da página inteira, de propósito ou por
falta de caso: o tema (é a classe do `<html>`), a fila de avisos rápidos, a de camadas e as chaves guardadas no navegador, que seguem sem prefixo.
**Reversão.** `configureDates` e as demais funções globais continuam valendo para quem as chama, como padrão quando o contexto não informa.

## D11 · Impressão

**Decisão.** O framework garante três coisas: papel claro, blocos que não se partem e endereço visível nos links que o
pedirem. Os valores escuros de uma identidade ficam em `@media screen`, e assim o papel já nasce claro (M7). Tamanho e
margem da página saem da folha principal e vão para uma folha de impressão opcional, com valores da organização.

**Por quê.** `@page` vale para o documento inteiro (`TOK-12`) e não respeita escopo.

**Descartadas.** *Repetir os valores claros dentro de `@media print`, como hoje:* funciona, mas cada identidade teria de
repeti-los. *Páginas nomeadas para dar escopo à margem:* suporte desigual entre navegadores; o experimento da 05H está no resultado.

**Consequências.** Quem instala a folha neutra e quer a margem atual importa a folha de impressão. A fachada mantém tudo.

**Hipótese falsificável.** A mesma tela, em modo escuro e com duas identidades, imprime sem fundo escuro e sem texto claro.
**Teste.** Gerar o PDF nos dois modos e comparar as cores e o número de páginas.
**Resultado (05G).** Sustentada: nas duas identidades, claro, escuro, janela estreita e larga dão a mesma folha, em Vue e em React. Faltava
o que não é CSS: o canvas do gráfico guardava as cores da tela, e o `ChartPanel` passou a se redesenhar para o papel. A margem e o número da
folha ficaram com o projeto, em [`page.css`](../experiments/planning/shared/page.css). As garantias ganharam uma quarta: o que mostra um estado
(caixa marcada, chave ligada) não some sem os fundos.
**Resultado (05H).** Páginas nomeadas funcionam no Chromium: slides 16:9 e memorando A4 saem [no mesmo PDF](../experiments/formats/README.md), cada
um no seu papel, sem mudar quem não as usa. Um `@page` sem nome numa folha de estilo posterior as vence, e por isso levam `!important`. Continuam com o projeto. Firefox e Safari não foram testados, e o número da folha conta o documento
inteiro.
**Reversão.** O bloco atual de impressão permanece na fachada e pode voltar à folha neutra.

## D12 · Motion

**Decisão.** Durações e curvas de transição viram papéis (rápida, normal, ênfase, entrada, saída), com os valores atuais.
As receitas citam o papel. O estado aberto ou fechado dispara a animação, e a biblioteca de comportamento espera a saída
terminar. Movimento reduzido é garantia do framework, não opção da identidade. Tempo com função (aviso que some, busca que
espera a digitação) é propriedade do componente, e não papel visual. Animação explicativa é kit.

**Por quê.** A mesma curva está escrita em três arquivos (`TOK-13`), e tempos de estética e de função estão misturados
(`UI-22`).

**Descartadas.** *Biblioteca de animação como dependência:* peso para todos por um efeito que o CSS resolve. *Animação por
JavaScript nas receitas:* a receita deixaria de ser só uma função que devolve classes.

**Consequências.** As animações do acordeão dependem hoje de uma variável com o nome do reka-ui; o Vue passa a preencher
uma variável do Genesi. Duração zero precisa funcionar: nada pode depender do evento de fim de animação para fechar.

**Hipótese falsificável.** Com todos os papéis em zero, janelas e listas abrem, fecham e devolvem o foco.
**Teste.** Rodar os roteiros da D07 com duração zero e com movimento reduzido.
**Resultado (05C).** Sustentada na janela: com os tempos em zero, ela abre, fecha e devolve o foco nos dois adaptadores. Bastaram
dois tempos (rápido e normal) e três curvas (padrão, entrada e saída); "ênfase" não teve uso. O valor atual da janela é 150 ms, e
não os 200 ms escritos na receita, que perdiam para outra classe. A curva escrita como valor solto não era gerada no
Tailwind 3; com nome, é. O acordeão não mudou.
**Resultado (05G).** Vale também para a animação explicativa: a [cena de exemplo](../experiments/planning/README.md) tem a cronologia no
projeto e lê as curvas da identidade. Com movimento reduzido, o quadro muda sem percurso, e a versão parada diz o mesmo.
**Reversão.** Os papéis têm os valores atuais: voltar é escrever o número de novo na receita.

## D13 · Coexistência

**Decisão.** Os `@syntelnet/*` continuam publicados, com as mesmas entradas, CSS, tipos e marca. Nada sai neste ciclo.
A retirada só é proposta na 05L. O detalhe está em [migration.md](migration.md).

**Por quê.** Há consumidores instalados, e nomes antigos já passaram do prazo anunciado sem sair (`REG-06`): a regra atual
não é cumprida e precisa de critério, e não de pressa.

**Descartadas.** *Ramo de manutenção separado para o legado:* duas bases para corrigir. *Ferramenta que migra o código
automaticamente:* pode vir depois da 06C, se o ensaio mostrar volume. *Aviso já na primeira versão da fachada:* cobraria uma
mudança que ainda não tem destino.

**Consequências.** Toda correção passa pelo framework e chega à fachada na mesma leva de versões.

**Hipótese falsificável.** Um projeto atual troca `ui-vue` 0.5.0 pela fachada sem mudar código e sem diferença visual, e
consegue voltar.
**Resultado (05E).** Nada saiu: as entradas, os nomes, os tipos e o CSS são os de antes, e as cenas da referência deram iguais nas oito
instalações externas. A troca pela fachada e a volta ficam para a 06C, porque a fachada ainda não existe.
**Resultado (06C).** Ensaiada pela mantenedora num repositório à parte, com projetos sintéticos: das versões publicadas antes para o design system dela, montado
sobre os pacotes neutros, e de volta, em Vue e React. Na volta, os arquivos montados foram iguais aos do começo. Não é a fachada, que continua sem existir, nem um
produto em uso. O quadro está na [migração](migration.md#o-retorno-da-06a-à-06c).
**Teste.** Atualização e volta em projetos externos (06C), com a referência da 05A.
**Reversão.** Os pacotes publicados não mudam: reinstalar a versão anterior desfaz a troca.

## D14 · Marca na documentação

**Decisão vigente, desde a 05K.** A documentação se apresenta como o Genesi., com nome, ícone, cores e exemplos dele. Quem o mantém aparece numa
linha de crédito, em texto, no rodapé das páginas. A licença, a autoria, o nome dos pacotes e o histórico continuam citando a mantenedora.

**Decisão anterior, substituída.** A moldura da documentação podia ter a marca da mantenedora, com exemplos na base neutra. Páginas de
logotipo e paleta iriam para o Design System da Syntel; a origem do nome Genesi. ficava.

**Por quê.** A documentação não é distribuída, e a licença da marca acompanha os arquivos (`DOC-05`). O problema está em o
exemplo ensinar uma identidade como se fosse o padrão (`DOC-01`).

**Descartadas.** *Documentação sem nenhuma marca:* esconde quem mantém o projeto. *Exemplos com a identidade da Syntel:*
quem copia leva a marca junto.

**Consequências.** As fotos do catálogo mudam quando os exemplos ficarem neutros. A referência da 05A precisa vir antes, e
a conferência da identidade atual passa a ser feita na fachada e, depois, no repositório da Syntel.

**Hipótese falsificável.** Nenhum exemplo copiável cita `@syntelnet/brand`, `SyntelCredit` ou `BrainRed`.
**Teste.** Procura nos exemplos publicados, junto do teste de vocabulário que já existe.
**Resultado (05E).** Em parte. Nenhum guia nem comentário de uso da casca neutra cita a marca, e o Playground mostra a casca neutra. As
histórias `AppLayout`, `AuthLayout` e os modelos de tela ainda usam o crédito: trocá-las muda as fotos da referência, que hoje provam a
rota antiga.
**Resultado (05I).** Sustentada no que se copia: os [exemplos](../examples/README.md), os tutoriais e os guias não citam a marca, e a conferência da
documentação reprova o exemplo que a cite. As histórias da casca publicada continuam com o crédito, porque é o que ela faz por padrão hoje. Mudam quando a
marca sair do pacote, na 06C, junto com as fotos.
**Resultado (05K).** Sustentada no site inteiro. As páginas e as histórias da marca saíram dele e só abrem na conferência de compatibilidade, que não se publica. A
conferência `site` reprova logotipo, fonte ou nome da mantenedora fora do crédito.
**Reversão.** A identidade do site é uma opção da documentação, e trocar de volta não toca pacotes.
