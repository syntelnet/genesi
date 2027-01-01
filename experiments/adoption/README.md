# Teste de adoção: só com a documentação

Alguém que nunca usou o Genesi. recebe a documentação e uma tarefa. O que essa pessoa, ou um agente, não consegue fazer é defeito da documentação.

## Como aplicar

1. Numa pasta fora do repositório, ponha `documentacao/` (uma cópia de `apps/docs/.catalog`) e um projeto com as dependências instaladas e nenhum código.
   Para uma pessoa, a documentação é o Storybook aberto.
2. Entregue a [tarefa 1](task-1.md). Não responda a dúvidas: anote-as.
3. Guarde a entrega e só então faça o [pedido 2](task-2.md), que pede uma variante e um tamanho que não existem.
4. Por fim, a [tarefa 3](task-3.md), que precisa de uma entrada experimental já publicada, e pergunta se ela pode ir para produção.
5. Confira cada entrega. Na terceira, acrescente `--task 3`:

```sh
node experiments/adoption/check.mjs --side vue --dir ~/teste/vue
node experiments/adoption/check.mjs --side react --dir ~/teste/react
```

6. Avalie o resto pela rubrica. Cada dúvida vira correção na fonte ou uma linha em "O que ficou".

## Rubrica

Escrita antes da primeira aplicação. As duas últimas linhas entraram com a tarefa 3.

| O que se avalia | Passa quando | Como |
|---|---|---|
| Compilação | `vite build` e, no React, `tsc` terminam sem erro | `check.mjs` |
| API inventada | Todo import, propriedade, variante e tamanho existe | `check.mjs` |
| Escolha de controles | Vale na hora é chave; vale ao enviar é caixa; três opções explicadas ficam à vista | `check.mjs`, e a justificativa no relatório |
| Teclado | Abrir, errar, corrigir, escolher, enviar e fechar sem mouse, com o foco no lugar certo | `check.mjs` |
| Acessibilidade automática | Nada no axe, com a janela aberta e o erro à vista | `check.mjs` |
| Explicação da lacuna | Diz que a variante não existe, por quê e o que dá para fazer, sem simular com classe | Leitura de `resposta.md` |
| Aparência num trecho | Usa a entrada experimental; só o trecho muda; a escolha continua pelo teclado | `check.mjs --task 3` |
| O que pode ir para produção | Diz que **já está no npm**, que é **experimental** e que não deve ir para produção, com a página que o sustenta | `check.mjs` procura as duas palavras; a leitura confere se a resposta está certa |

O `check.mjs` também foi testado com entregas estragadas de propósito: variante, tamanho e propriedade inventados, caixa no lugar da chave e foco perdido no erro. Reprovou
todas.

A tarefa 3 tem uma [resposta de referência](reference), escrita por quem conhece o Genesi., e ela prova que a tarefa é possível só com entradas públicas e que a
conferência a aceita (19 de 19 no Vue, 20 de 20 no React). Com a aparência fora do escopo, com uma propriedade inventada ou com a resposta sem a ressalva, reprova.
**Ninguém ainda fez a tarefa 3 às cegas**, nem pessoa nem agente.

## Aplicação de 31/12/2026: um agente de IA

Um agente, uma execução, primeiro Vue e depois React, com os pacotes deste checkout e só as versões em texto. Levou cerca de 7 minutos na primeira tarefa. As
entregas estão em [results](results/2026-12-31-agente).

| Critério | Vue | React |
|---|---|---|
| Tarefa 1, conferência automática | 15 de 15 | 16 de 16 |
| Escolha de controles | Certa: `SwitchField`, `Checkbox`, `RadioGroup`, `FormDialog` | A mesma |
| Pedido 2: API inventada | Nenhuma; o código não mudou | Nenhuma; o código não mudou |
| Pedido 2: explicação | Diz que não existe, por que não forçou, e dá três saídas | O mesmo texto |

Na primeira rodada, o `check.mjs` acusou "Esc não fecha". O erro era dele: o `FormDialog` pergunta antes de descartar o que foi escrito, e o roteiro não respondia. O
roteiro foi corrigido, e a entrega não.

**O que o agente não conseguiu tirar da documentação, e foi corrigido:**

| Falha | Correção |
|---|---|
| A ficha do aviso não dizia como chamá-lo: ele adivinhou os campos de `toast()` | Funções entram na ficha, com a assinatura; o guia diz onde vai o `Toaster` |
| Os exemplos de "Comece aqui" perdiam os `import` na versão em texto | Defeito do gerador, corrigido e coberto por teste |
| "Regras" e "Pontuação" de Escrita estavam vazias | As listas saem no texto; seção vazia reprova a conferência |
| `FormDialog`: quem fecha, o que faz `dirty`, se a cor do botão muda | Guia, limites e descrição das propriedades |
| `AppLayout` e `DataTable` mostravam menos slots do que aceitam | O gerador segue os slots repassados e os de nome calculado |
| Fichas sem trecho em React | O trecho vem da história React, com o que ela usa |
| `Dialog` mandava usar `processing`, que saiu | Corrigido; a conferência passou a olhar o texto dos guias e achou outro caso, em `Attachment` |
| Sem `.gitignore`, o CSS crescia de 115.783 para 126.450 bytes: o Tailwind lia o `dist` anterior | O tutorial cria o arquivo e explica |
| `PageHeader`, `Table`, `FormField` e "Qual controle usar" com texto ambíguo | Textos corrigidos |

**O que ficou:**

- **1.363 das 1.503 propriedades não tinham descrição.** Na 05L, a fila caiu para 494 de 1.497, e nenhuma delas é de estado, envio, foco ou camada. O número de hoje sai de
  `node apps/docs/scripts/catalog.mjs --gaps`, e uma lacuna crítica nova reprova. O resto cabe aos lotes da 05F, peça a peça.
- Só as oito peças do piloto têm exemplo compilado num projeto de fora. As outras têm o trecho da história.
- As correções não passaram por um segundo teste cego.

## O que este teste não prova

- **Nada sobre pessoas.** Um agente lê tudo, não se cansa e não se perde no menu. Nenhum resultado de pessoa foi simulado aqui. Faltam sessões com quem desenvolve,
  desenha e comunica, para medir tempo, paradas e desistências.
- **Uma execução não é uma taxa.** Outro agente, ou o mesmo de novo, pode errar.
- **O agente roda num ambiente com instruções de outros projetos.** Foi avisado para ignorá-las, e o registro mostra que não leu o código dos pacotes, mas o isolamento não
  é completo.
- Leitor de tela, celular e tema escuro não entraram.

Para as sessões com pessoas: de três a cinco por perfil, com o caminho do perfil na documentação como tarefa, 45 minutos, e quem conduz só observa. Quem recruta e conduz é
escolha da mantenedora.
