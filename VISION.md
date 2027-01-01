# Visão do Genesi. Framework

**A promessa:** uma equipe constrói e mantém o próprio design system sobre o Genesi., em React ou em Vue, com a
identidade dela e sem manter uma cópia modificada do framework.

Essa promessa ainda não está cumprida. Os pacotes que se instalam hoje do npm trazem o tema da Syntel Soluções, com cores,
cantos e fontes configuráveis; os pacotes sem marca só existem como [candidato local](distribution/RELEASE.md). Esta página separa as duas coisas: o que o framework pretende ser e
[o que já existe](#o-que-existe-hoje). O caminho entre elas está no [ROADMAP.md](ROADMAP.md); como usar os pacotes
atuais, no [README.md](README.md).

## Origem do nome

O nome se escreve **Genesi.**, com o ponto ([a grafia](CONTRIBUTING.md#o-nome-genesi)). Vem da palavra italiana para gênese:
a origem, a centelha que transforma uma ideia em algo concreto. Nasceu
com a identidade da Syntel Soluções, em cujo símbolo convergem raízes, circuitos e sinapses (a história completa está
em [Origem](apps/docs/src/brand/Origin.mdx)). Essa história explica a primeira implementação. Cada organização que usar
o framework conta a sua, com linguagem própria.

## O problema

Com apoio de IA, quem conhece o negócio leva um problema real a um protótipo funcional. Sem uma base comum, cada
protótipo inventa as próprias convenções de interface, interação e acessibilidade, e a engenharia precisa reconstruir
essas decisões para levá-lo a um produto. O Genesi. quer um caminho consistente desde a primeira ideia, sem tirar a
autonomia de quem experimenta.

## Para quem

| Quem | Uma tarefa | O que atrapalha hoje | Sucesso que se observa |
|---|---|---|---|
| Mantém um design system | Publicar a identidade da organização e acompanhar as versões do framework | A instalação traz a marca e as fontes da Syntel | A identidade entra e a versão sobe sem nenhum arquivo do framework copiado |
| Cria interfaces | Montar um formulário com erro, espera e confirmação | Parte dos contratos não está descrita em testes, e os componentes Vue não têm tipos | A tela funciona só com o teclado, sem código próprio de foco |
| Desenha componentes | Dispor as partes de um botão ou de uma janela de outro modo | A disposição está escrita dentro dos componentes | O novo desenho passa nos mesmos testes de comportamento |
| Prepara conteúdo | Levar o mesmo fato para a tela e para o papel | Cada formato é montado à parte | Valor, unidade, data e fonte são iguais nos dois |
| Usa IA para gerar telas | Pedir uma tela com as peças da organização | Não há material feito para agentes | O código gerado compila e só usa nomes que existem na API pública |

## Quem decide o quê

```
Genesi. Framework  →  kit opcional  →  Design System da organização  →  Produto
```

Cada parte depende só das que estão à esquerda, e o kit pode faltar. O framework não depende de nenhum design system
construído sobre ele, nem do da Syntel Soluções.

| Assunto | Framework | Kit opcional | Design System da organização | Produto |
|---|---|---|---|---|
| Comportamento acessível | Semântica, teclado, foco e avisos, com testes | O mesmo, nas peças que traz | Contraste e foco visível na sua identidade | Ordem da tarefa e textos alternativos |
| Linguagem visual | Pontos de personalização e uma base neutra | Nenhuma identidade própria | Cor, tipografia, forma, densidade e ritmo | Usa a da organização |
| Anatomia | Partes disponíveis e o que as liga | Partes das suas peças | Disposição, partes visíveis e ícones | Escolhe entre as opções oferecidas |
| Padrões de uso | Comportamentos comuns a muitas tarefas | Soluções para um tipo de projeto | Quando usar cada peça | O fluxo da tarefa |
| Convenções de dados | Formas de representar e alternativa acessível | Integrações com bibliotecas | Formatos, cores de série e regras editoriais | Cálculo, unidade, fonte e decisão |
| Conteúdo | Textos fixos traduzíveis | Textos fixos traduzíveis | Tom de voz e vocabulário | O que a tela diz |

O **kit opcional** fica à parte, para o que serve a alguns projetos e não a todos. A casca de aplicação, a
integração com um roteador e a animação explicativa são candidatas. Hoje são entradas próprias dos pacotes de componentes: quem não importa não leva. Virar
pacote é escolha em aberto ([E7](architecture/README.md#escolhas-humanas-antes-de-congelar-a-api)).

## Cinco decisões de exemplo

| Caso | Framework | Organização | Produto |
|---|---|---|---|
| **Vidro numa superfície** | Oferece o material e mantém o texto legível; sem suporte ou com menos transparência, fica opaco | Decide se usa vidro e onde | Escolhe o conteúdo que vai sobre ele |
| **Foco visível** | Garante que o foco existe, segue a ordem e volta ao lugar ao fechar uma janela | Desenha o indicador, com contraste suficiente em cada tema | Define a ordem dos campos |
| **Variantes de botão** | Mantém nome, teclado, espera e bloqueio em qualquer variante | Define quais variantes existem, a aparência e o lugar do ícone | Escolhe a ação principal e quando ela fica disponível |
| **Tabela** | Liga cabeçalho e célula, anuncia a ordem e dá nome à tabela | Define densidade, alinhamento e formato dos números | Escolhe colunas, ordem inicial e origem dos dados |
| **Movimento reduzido** | Respeita o pedido do sistema e entrega a mesma informação parada | Define ritmo e curvas para quem aceita movimento | Decide qual fato merece animação |

## Princípios de engenharia

Cada princípio vem com um caso que ele resolve. Os [princípios de interface](apps/docs/src/docs/Principles.mdx) do
design system atual continuam no Storybook.

1. **O contrato vem antes da aparência.** *Uma organização quer o ícone acima do texto do botão.* Aceito: teclado, nome
   e estados não mudam. *Quer trocar o botão por um bloco clicável.* Recusado: o contrato se perde.
2. **A identidade entra de fora.** *Alguém propõe uma nova fonte padrão.* Ela vai para o design system de quem a
   escolheu; o framework oferece o lugar para declará-la.
3. **Estender não exige copiar.** *Um consumidor copia um componente para mudá-lo.* É uma lacuna do framework, que se
   registra e se analisa, e não um erro do consumidor.
4. **A acessibilidade não é opção de tema.** *Uma identidade quer remover o contorno de foco.* Pode redesenhá-lo, não
   retirá-lo.
5. **React e Vue têm o mesmo contrato, cada um no seu jeito.** *Uma capacidade fica pronta só em um deles.* Não chega a
   estável, e a documentação diz onde ela falta.
6. **O formato não muda o dado.** *Um gráfico não comporta todas as séries.* Ele avisa o que ficou de fora; nunca omite
   em silêncio.
7. **Só se anuncia o que se instala.** *Algo funciona no Storybook, mas não está em nenhum pacote.* A documentação o
   chama de exemplo, não de recurso.
8. **Toda mudança tem volta.** *Uma propriedade troca de nome.* O nome antigo continua valendo com aviso, e o caminho de
   volta é testado antes de ele sair.

## O que existe hoje

Levantado por leitura na revisão `10c99db`, sem executar os testes: é o ponto de partida, e não a situação de agora, que está no
[roteiro](ROADMAP.md#situação) e em [O que instalar hoje](apps/docs/src/docs/Install.mdx). O estágio é o da etiqueta atual do catálogo; onde não
há etiqueta, é uma leitura pela [escala de maturidade](#maturidade). A última coluna diz até onde vai o primeiro ciclo,
que termina na fase 05K.

| Capacidade | Estágio | O que há | Primeiro ciclo |
|---|---|---|---|
| Componentes e padrões | Preview e estável | Pacotes [Vue](packages/ui-vue) e [React](packages/ui-react), sobre [tokens](packages/tokens), [receitas](packages/recipes) e [regras comuns](packages/core); no Vue, 82 arquivos de histórias com `stable` e 17 com `preview` | Quatro peças provam o contrato antes das demais |
| Personalização | Cores e cantos: preview. Anatomia: hipótese | Papéis por variável CSS ([light.json](packages/tokens/src/light.json)); fontes e tempos não têm token | Duas identidades com anatomias distintas |
| Instalação neutra | Hipótese | Os pacotes de componentes dependem de [`brand`](packages/brand/LICENSE), com licença própria, e das fontes Inter e Archivo | Obrigatória |
| Dados | Tabela: estável. Gráfico: preview | `DataTable`; `ChartPanel`, com tabela equivalente e resumo para o leitor de tela | Corrigir omissões do gráfico; nenhum tipo novo |
| Movimento | Preview | `MotionPlayer`, com legendas, teclado e movimento reduzido | Preservar o contrato; nenhuma cena nova |
| Impressão | Preview | Regras nos tokens e `PrintButton`; nenhuma folha é conferida por teste | Uma folha conferida |
| Documentos | Protótipo | Um [exemplo no Storybook](apps/docs/src/demos/Documents.stories.js), só em Vue, e um [memorando A4](experiments/formats/README.md), em Vue e React | Só a folha acima |
| Slides | Protótipo | [Três slides de exemplo](experiments/formats/README.md), em HTML e PDF. Nada no framework | Só o experimento da fase 05H |
| Suporte a agentes | Hipótese | Nada dedicado; o catálogo é o Storybook | Exemplos que compilam |

**O que a [conferência](.github/workflows/ci.yml) cobre.** Testes, build e acessibilidade automática reprovam a
execução quando falham. A comparação entre React e Vue só relata. A comparação visual com a `main` existe apenas em pull
request e ainda não foi exercitada. Não há teste de instalação fora do repositório nem com o Tailwind 4, embora ele seja
o caminho indicado no README.

## Primeiro resultado utilizável

Uma pessoa de fora instala o pacote, monta uma tela e imprime uma folha, com uma identidade que não é a da Syntel.

- **Um contrato, dois adaptadores.** Botão, campo de formulário, entrada de texto e janela passam nos mesmos casos de
  comportamento em React e em Vue.
- **Um pacote instalável.** Os arquivos gerados funcionam em projetos novos, fora do monorepo, sem ativos de marca.
- **Uma tela.** A alteração do prazo de um pedido fictício: formulário numa janela, com erro, espera e confirmação.
- **Uma folha.** O comprovante da mesma alteração, com os mesmos valores, datas e fonte.
- **Duas identidades.** A atual e uma neutra, com as partes dispostas de outro modo.

Ele reúne provas das fases 05B, 05E, 05G e 05K. As outras fases do roteiro seguem o próprio critério: esta prova não
depende de slides, novas animações, novos gráficos, casca de aplicação nem do restante do catálogo.

## Como medir

| Medida | Como coletar | Referência atual | Meta do primeiro ciclo |
|---|---|---|---|
| 1. Instalação externa | Instalar os pacotes gerados em projetos vazios, um por adaptador e versão suportada do Tailwind; registrar se compila e abre | Não medido | Todas as combinações anunciadas |
| 2. Identidade na instalação neutra | Contar pacotes, fontes e arquivos de marca na árvore de dependências e no resultado compilado | Um pacote de marca e duas fontes | Zero |
| 3. Contrato entre identidades | Rodar os mesmos casos de teclado, foco, estados e nomes em cada adaptador e identidade; registrar casos aprovados sobre o total | Casos comuns ainda não existem | Todos, nas quatro peças |
| 4. Extensão sem cópia | Contar, no repositório do consumidor, arquivos copiados, importações internas e regras que forçam o estilo; cada ocorrência vira um registro | Não medido | Zero arquivos copiados |
| 5. Primeiro uso sem ajuda | Observar pessoas novas seguindo só a documentação, com roteiro fixo; anotar tempo, pontos de parada e número de sessões | Com pessoas, não medido. [Um agente](experiments/adoption/README.md) concluiu a tarefa em 31/12/2026, uma vez | Definir a referência, com pessoas |

## Admissão e maturidade

Proposta inicial, sujeita à confirmação da mantenedora.

### Maturidade

| Estágio | Onde vive | O que se promete | Para entrar |
|---|---|---|---|
| Hipótese | Documento ou discussão | Nada | Problema, público e modo de verificar descritos |
| Protótipo | Exemplo ou experimento, fora dos pacotes publicados | Nada; pode ser descartado | Um caso real a responder |
| Preview (`preview`) | Pacote publicado | Pode usar; a interface pode mudar em versão menor | React e Vue, ou a lacuna declarada; acessibilidade conferida; documentação |
| Estável (`stable`) | Pacote publicado | Muda só com aviso | Testes de comportamento nos dois adaptadores, uso real por um consumidor externo e responsável definido |
| Descontinuado (`deprecated`) | Pacote publicado | Continua funcionando até a versão de saída anunciada | Substituto, guia de migração e período de coexistência |

As etiquetas atuais do catálogo seguem valendo. Elas nasceram antes desta escala: parte das peças `stable` ainda não tem
teste próprio. A revisão acontece por lotes, na fase 05F, e não rebaixa nada sem aviso.

### O que se pergunta antes de aceitar

1. **Necessidade:** que tarefa real falha hoje, e em quais consumidores?
2. **Reutilização:** serve a identidades diferentes sem condição especial para uma delas?
3. **Acessibilidade:** há um comportamento difícil de acertar, que vale resolver uma vez?
4. **Lugar:** é do núcleo, de um kit opcional ou do projeto que pediu?
5. **Documentação:** dá para explicar quando usar e quando não usar?
6. **Custo:** quem mantém nos dois adaptadores, com quais dependências e peso no pacote?

### Quem responde

- **Quem propõe** descreve a necessidade e traz o caso.
- **A mantenedora**, Syntel Soluções, aceita, recusa ou pede um protótipo, e registra o motivo.
- **O responsável pela capacidade**, com nome definido a partir de `preview`, cuida de defeitos, documentação e saída.

### Quando recusar

- Só um consumidor precisa, e ele consegue fazer com a API pública.
- A diferença é gosto visual: ela pertence ao design system da organização.
- A abstração esconde duas necessidades que só se parecem.
- Contém regra de negócio, cálculo ou integração.
- Funciona em um framework e não há caminho razoável no outro.
- Ninguém assume a manutenção.

Uma recusa pode ser revista quando surgir um caso novo.

## Limites do produto

- O Genesi. não traz regras de negócio, cálculo de dados, integrações nem segurança da aplicação. A engenharia do produto
  continua responsável por elas.
- Usar o framework não torna um produto acessível por si só: conteúdo, ordem da tarefa e identidade também contam.

## Hipóteses

- Uma mesma base suporta identidades com anatomias distintas sem exigir uma cópia modificada.
- Um protótipo feito sobre o design system da organização chega à engenharia com menos retrabalho.
- O mesmo fato pode aparecer numa tela, numa animação, num slide e num documento com significado, dados e identidade
  coerentes, cada formato com a sua composição.
- Um catálogo fiel à API real melhora o resultado de ferramentas de IA que geram interfaces.

## Decisões tomadas

- **Este repositório evolui para o framework.** A Syntel Soluções continua como mantenedora.
- **O Design System da Syntel Soluções será um projeto à parte**, em outro repositório, com documentação, testes e
  evolução próprios. Será o primeiro consumidor externo.
- **Cada organização constrói diretamente sobre a API pública.** Nenhuma precisa instalar o design system da Syntel.
- **A generalidade será testada** por uma segunda implementação independente e, depois, por uma terceira identidade.
- **Os consumidores atuais são preservados durante a transição.** Contratos antigos só saem depois dos
  [critérios do roteiro](ROADMAP.md#critérios-para-retirar-contratos-antigos). Autoria, licenças e histórico ficam.

## Questões abertas

- Nomes de novos pacotes, estrutura de pastas e quais kits opcionais existirão.
- Motor de estilos e a combinação entre tema, composição, primitivas e geração de código (avaliada na fase 04 e testada
  na 05B).
- Formato interno dos tokens e API de extensão. O formato DTCG é candidato ao intercâmbio, se resolver uma necessidade
  verificável.
- Destino de cada API e ativo hoje ligado à marca (fase 02).
- Versões do Tailwind suportadas pelo framework e tipos para os componentes Vue.
- Critérios e momento de uma versão 1.0.
