# Visão do Genesi. Framework

**A promessa:** uma equipe constrói e mantém o próprio design system sobre o Genesi., em React ou em Vue, com a identidade dela e sem manter uma cópia modificada do
framework.

O nome se escreve **Genesi.**, com o ponto ([a grafia](CONTRIBUTING.md#o-nome-genesi)). Vem da palavra italiana para gênese: a origem.

## O problema

Com apoio de IA, quem conhece o negócio leva um problema real a um protótipo funcional. Sem uma base comum, cada protótipo inventa as próprias convenções de
interface, interação e acessibilidade, e a engenharia refaz tudo para chegar a um produto. O Genesi. quer um caminho consistente desde a primeira ideia, sem tirar a
autonomia de quem experimenta.

## Para quem

| Quem | Uma tarefa | O sucesso que se observa |
|---|---|---|
| Mantém um design system | Publicar a identidade da organização e acompanhar as versões do framework | A identidade entra e a versão sobe sem nenhum arquivo do framework copiado |
| Cria interfaces | Montar um formulário com erro, espera e confirmação | A tela funciona só com o teclado, sem código próprio de foco |
| Desenha componentes | Dispor as partes de um botão ou de uma janela de outro modo | O novo desenho passa nos mesmos testes de comportamento |
| Prepara conteúdo | Levar o mesmo fato para a tela e para o papel | Valor, unidade, data e fonte são iguais nos dois |
| Usa IA para gerar telas | Pedir uma tela com as peças da organização | O código gerado compila e só usa nomes que existem na API pública |

## Quem decide o quê

```
Genesi. Framework  →  Design System da organização  →  Produto
```

Cada parte depende só das que estão à esquerda. O framework não conhece nenhum design system construído sobre ele.

| Assunto | Framework | Design System da organização | Produto |
|---|---|---|---|
| Comportamento acessível | Semântica, teclado, foco e avisos, com testes | Contraste e foco visível na sua identidade | Ordem da tarefa e textos alternativos |
| Linguagem visual | Papéis, pontos de troca e uma identidade neutra | Cor, tipografia, forma, densidade e ritmo | Usa a da organização |
| Anatomia | Partes disponíveis e o que as liga | Disposição, partes visíveis e ícones | Escolhe entre as opções oferecidas |
| Dados | Formas de representar e alternativa acessível | Formatos, cores de série e regras editoriais | Cálculo, unidade, fonte e decisão |
| Conteúdo | Textos fixos traduzíveis | Tom de voz e vocabulário | O que a tela diz |

Um caso de cada lado:

- **Vidro numa superfície.** O framework oferece o material e mantém o texto legível. A organização decide se usa e onde.
- **Foco visível.** O framework garante que o foco existe, segue a ordem e volta ao lugar. A organização desenha o indicador.
- **Movimento reduzido.** O framework respeita o pedido do sistema e entrega a mesma informação parada. A organização define o ritmo para quem aceita movimento.

## Princípios de engenharia

1. **O contrato vem antes da aparência.** *Quero o ícone acima do texto do botão.* Aceito: teclado, nome e estados não mudam. *Quero um bloco clicável no lugar do botão.*
   Recusado: o contrato se perde.
2. **A identidade entra de fora.** Nova fonte ou cor de alguém vai para o design system de quem a escolheu.
3. **Estender não exige copiar.** Um componente copiado por um projeto é lacuna do framework, e não erro do projeto.
4. **A acessibilidade não é opção de tema.** O contorno de foco pode ser redesenhado, não retirado.
5. **React e Vue têm o mesmo contrato, cada um no seu jeito.** O que só existe em um deles não chega a estável.
6. **O formato não muda o dado.** Um gráfico que não comporta todas as séries avisa o que ficou de fora.
7. **Só se anuncia o que se instala.** O que existe apenas na documentação se chama exemplo.

Os princípios de interface estão no Storybook, em Introdução › Princípios.

## Admissão e maturidade

| Estágio | Onde vive | O que se promete | Para entrar |
|---|---|---|---|
| Protótipo | Fora dos pacotes | Nada; pode ser descartado | Um caso real a responder |
| `preview` | No pacote | Pode usar; a interface pode mudar em versão menor | React e Vue; acessibilidade conferida; documentação |
| `stable` | No pacote | Muda só com aviso | Testes de comportamento nos dois adaptadores e uso por um projeto de fora |
| `deprecated` | No pacote | Funciona até a versão de saída anunciada | Substituto e guia de migração |

**O que se pergunta antes de aceitar**

1. Que tarefa real falha hoje, e em quais projetos?
2. Serve a identidades diferentes, sem condição especial para uma delas?
3. Há um comportamento difícil de acertar, que vale resolver uma vez?
4. Dá para explicar quando usar e quando não usar?
5. Quem mantém nos dois adaptadores, com quais dependências e peso?

**Quando recusar:** só um projeto precisa, e consegue com a API pública; a diferença é gosto visual; a abstração esconde duas necessidades que só se parecem; contém regra
de negócio, cálculo ou integração; não há caminho razoável no outro adaptador; ninguém assume a manutenção. Uma recusa pode ser revista com um caso novo.

Quem mantém o repositório decide o que entra e registra o motivo.

## Limites

- O Genesi. não traz regra de negócio, cálculo de dados, integração nem segurança da aplicação.
- Usar o framework não torna um produto acessível por si só: conteúdo, ordem da tarefa e identidade também contam.
