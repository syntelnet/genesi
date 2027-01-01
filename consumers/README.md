# Projetos de fora

Quatro projetos (Vue e React, Tailwind 3 e 4) que instalam os pacotes por arquivo, fora do workspace, com duas identidades fictícias. Servem para duas coisas: provar o que só
aparece num projeto instalado e num navegador de verdade, e mostrar como se escreve uma identidade inteira.

```sh
corepack pnpm build
node consumers/identity/install.mjs --out ~/ensaio          # monta os quatro
node consumers/identity/check.mjs --out ~/ensaio            # identidade, janela, tema, densidade, cada peça com receita
node consumers/behavior/check.mjs --out ~/ensaio            # formulário, camadas, espera e dois apps; --browser webkit ou firefox
node consumers/planning/check.mjs --out ~/ensaio            # gráfico, tabela, cena e folha A4
node consumers/formats/check.mjs --out ~/ensaio             # slides e memorando
node consumers/identity/measure.mjs                         # quanto cada identidade escreve
node consumers/identity/install.mjs --out ~/ensaio --serve vue-tw4   # abre um no navegador
```

`--only vue-tw3` reduz a um projeto, e `--packages ~/genesi-pacotes` usa os arquivos de [`pack.mjs`](../distribution/README.md). O roteiro precisa do Chromium do Playwright.
Para ver sem instalar, abra **Framework Playground** no Storybook: usa estes mesmos arquivos.

## As duas identidades

Norte e Sul fazem a mesma tarefa, com a mesma lógica, e aparecem juntas na página. Em `identity/shared`, cada uma é um arquivo de dados e um de receitas, iguais para Vue e React.

| | Norte | Sul |
|---|---|---|
| Forma | Compacta (botão de 32 px), cantos retos, sem serifa | Espaçosa (48 px), arredondada, com serifa |
| Como escreve a forma | Soma classes do Tailwind às receitas padrão | Substitui as receitas por CSS comum |
| Ações da janela | No rodapé | No alto, uma de cada lado do título |
| Ajuda do campo | Embaixo, trocada pelo erro | Acima do controle, continua à vista com o erro |
| Campo | `FormField`, pronto | `FieldRoot`, `FieldLabel`, `FieldDescription`, `FieldError`, em outra ordem |
| Opção de um grupo | Círculo à esquerda | Cartão, com o círculo à direita |
| Gosto conferido por teste | "Nada tem sombra fora da janela" | "Nada é reto" |

Só quem muda a **ordem** desce às partes. A ligação entre rótulo, ajuda, erro e controle continua pronta. Nenhuma das duas usa `!important`, copia componente, importa arquivo
interno nem escreve `aria-*`, `role` ou `id`. O gosto de cada uma é uma suíte dela, em `identity/shared/policies.test.mjs`: é o modelo para conferir as preferências de uma
organização.

## Comportamento

| Cena | O que se confere |
|---|---|
| Formulário | O que o navegador envia com a caixa parcial, depois de marcar pelo teclado e pelo rótulo, e depois de limpar |
| Camadas | Janela, painel, menu, submenu, popover, lista e dica abertos num trecho com identidade seguem os valores, o modo e a densidade dele, e continuam na árvore de acessibilidade |
| Espera | O foco fica no botão do começo ao fim, com mouse, Enter e Espaço; uma ação por tentativa |
| Dois apps | Idioma, fuso e números de cada app na mesma página, em qualquer ordem de montagem |

## Um prazo que muda, em cada saída

Um item atrasa, e a mesma informação aparece no gráfico, na tabela, numa cena curta, no leitor de tela, numa folha A4, em três slides e num memorando. O registro está só em
`planning/shared/content.js`: as saídas recebem texto pronto.

| Assunto | De quem é |
|---|---|
| Item, datas, desvio, unidade e a escrita deles | Do projeto |
| O que cada formato diz, e em que ordem; tamanho e margem da página | Do projeto |
| Cores das séries e curvas de movimento | Da identidade: `chart-1` a `chart-5` e `curve-*` |
| Traço, ponto e trama de cada série; redesenho do gráfico no papel | Do framework |

- **Marca não colore dado.** Um teste recusa série com a cor `primary`, e série com a cor de uma situação.
- **Risco é um nome e um ícone.** A cor só reforça.
- **Cada formato tem a própria escala.** O slide é medido em 1/60 da largura e cresce inteiro; o memorando vai de 9 a 18 pt. Nenhum dos dois é a foto de uma tela.

Os valores esperados estão escritos à mão nos roteiros, em português e inglês, e o PDF é lido página a página. Os casos difíceis entram também: sem previsão, desvio zero, 40
itens, título comprido, fonte que falta, daltonismo, cinza e movimento reduzido.

Slides, memorando, navegação por teclado e páginas nomeadas são **exemplo**: copie e adapte. Não há PPTX nem DOCX.

## Limites

- O WebKit do Playwright não é o Safari. Nenhuma cena usa leitor de tela: o que se lê é a árvore de acessibilidade do navegador.
- PDF e páginas nomeadas são do Chromium. Um `@page` sem nome, numa folha posterior, vence o nomeado: por isso o tamanho e a margem levam `!important`.
- Um gráfico com mais de uns 380 px de altura pode não caber numa folha deitada. Acima de umas 40 barras, imprima a tabela.
- Dentro de uma grade, o Chromium ignora `break-after: avoid`, e o título pode ficar só no pé da folha. No papel, use bloco comum.
- O número da folha conta o documento inteiro: imprima o memorando separado dos slides.
