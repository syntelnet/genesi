# Um prazo que muda, em cada saída

Prova da fase 05G: a identidade serve também para gráfico, animação e papel. Um item atrasa, e a mesma informação aparece num gráfico, numa
tabela, numa cena curta, no leitor de tela e numa folha A4, com as identidades [Norte e Sul](../identity/README.md), em Vue e em React. Tudo é
fictício e tem data fixa. No Storybook: **Framework Playground → Planejamento**.

| Folha do Norte | Folha do Sul | Cinco séries, em cinza |
|---|---|---|
| ![Folha A4 do Norte](captures/norte.png) | ![Folha A4 do Sul](captures/sul.png) | ![Gráficos de cinco séries em cinza](captures/cinza.png) |

## Quem decide o quê

| Assunto | Onde | De quem é |
|---|---|---|
| Item, instante, prazo original, nova previsão, unidade, desvio, ação | [`shared/content.js`](shared/content.js) | Do projeto. A conta e a escrita ficam só aqui: as saídas recebem texto pronto |
| Ordem e tempo da cena | [`shared/scene.js`](shared/scene.js) | Do projeto. Não cita cor nem curva |
| Fundo do palco e desenho dos marcadores | [`shared/looks.js`](shared/looks.js) | De cada identidade |
| Cores das séries e curvas | `chart-1` a `chart-5` e `ease-*`, nos dados da identidade | De cada identidade |
| Traço, ponto e trama das séries; redesenho no papel | `ChartPanel` | Do framework |
| Tamanho e margem da folha | [`shared/page.css`](shared/page.css) | Do projeto: `@page` vale para o documento inteiro |

Quatro coisas que costumam se misturar ficam separadas:

- **Marca** (`primary`) não colore dado. Um teste recusa série com a cor da marca.
- **Séries** (`chart-1` a `chart-5`) distinguem, e não avaliam. Um teste recusa série com a cor de uma situação.
- **Escala**: o framework não tem papel para cor em gradação. Aqui, o tamanho do desvio está no comprimento e no lado da barra.
- **Risco** é um nome e um ícone, com regra em `riskOf`. A cor só reforça: o Sul nem declara verde e amarelo, e nada se perde.

## Rodar

```sh
corepack pnpm build
node experiments/identity/install.mjs --out ~/ensaio     # os quatro consumidores, fora do workspace, com as duas bases
node experiments/planning/check.mjs --out ~/ensaio       # --only vue-tw3 e --base neutra reduzem; --cost mede só os imports
```

Para ver no navegador, `install.mjs --out ~/ensaio --serve vue-tw3` e, no endereço, `?planejamento&id=sul&modo=dark&idioma=en-US&caso=longa&folha`
(`caso`: `exemplo`, `no-prazo`, `sem-previsao`, `titulo-longo` ou `longa`; `previsao=2027-03-25` troca o registro) ou `?planejamento&id=sul&series`. Capturas e PDFs ficam em `~/ensaio/evidencias`. O
PDF é lido com o `pdfjs-dist` 6.5.438, instalado na pasta do ensaio: este repositório não ganhou dependência.

## O que é conferido

São 21 conferências por consumidor e base (168) e 4 de peso por framework (8). Os valores esperados estão escritos à mão no roteiro.

| Pedido | Como se confere |
|---|---|
| Mesmo valor e unidade | Texto escrito no canvas, tabela do gráfico, resumo para o leitor de tela, tabela, quadros e PDF, em português e inglês |
| Ausente, zero e texto comprido | Três casos à parte. Sem previsão nunca vira zero, e zero não vira "sem dados" |
| Daltonismo | Distância entre séries vizinhas em três simulações; e traço, ponto ou trama em cada uma |
| Cinza | Todo texto com 4,5:1 sobre o papel. O contraste é conta de luminosidade: vale igual sem cor |
| Teclado e pausa | Tocar, pausar, capítulos, começo e fim. A cena não começa sozinha |
| Movimento reduzido | O marcador só existe nas pontas do caminho. Sem a preferência, passa por mais de dez lugares |
| Alternativa parada | "Ver quadro a quadro": quatro desenhos com o mesmo texto da legenda. No papel, ela toma o lugar da animação |
| A4 | Tamanho, margens, número da folha, cabeçalho da tabela em todas, nenhuma linha partida, nenhum título só no pé |
| O que some | Botões e player não vão ao papel; caixa marcada e desmarcada continuam diferentes |
| Mesma folha | Tema escuro, janela de 390 ou 1400 px e a visualização dão o mesmo texto e o mesmo número de folhas |

Com cinco defeitos plantados na cópia do ensaio (zero como ausente, cor da marca na série, player no papel, largura e proporção do gráfico),
16 das 25 conferências falharam. Um valor trocado em `content.js` nem chega ao navegador: os testes de conteúdo param a montagem.

## Quanto pesa cada import

Projeto só com aquele import, minificado e comprimido, sem contar Vue ou React:

| Import | Vue | React |
|---|---|---|
| `Button`, da raiz | 27,7 kB | 21,4 kB |
| `Button`, da entrada própria | 21,8 kB | 21,4 kB |
| `ChartPanel`, com o Chart.js | 140,6 kB | 143,4 kB |
| `MotionPlayer` e palco | 29,1 kB | 25 kB |

Quem só usa o `Button` não leva gráfico nem animação, nem importando da raiz.

## Defeitos do framework que o exemplo mostrou

Corrigidos nesta fase, em Vue e em React. O que muda para quem já usa está em `.changeset/graficos-e-papel.md`.

1. Série só de zeros ou de negativos aparecia como "sem registros".
2. Valor ausente virava zero na tabela, e a sexta série sumia do desenho sem aviso.
3. Impresso a partir do tema escuro, o gráfico perdia a legenda (texto claro no papel) e era cortado à direita.
4. O Chromium conta as folhas antes de o gráfico se redesenhar. De uma janela estreita, sobrava uma folha em branco. A proporção do papel
   está agora no CSS.
5. O navegador não divide um canvas: um gráfico mais alto que a folha saía partido, com folhas quase vazias. Agora cabe sempre em uma, em pé.
6. Numa grade, o gráfico não encolhia com a janela e empurrava a página: 976 px numa tela de 390.
7. No papel, caixa, opção e chave ficavam iguais ligadas ou desligadas (exceção `E04` do [catálogo](../../inventory/CATALOG.md)).
8. O gráfico não se redesenhava quando mudava só o tema do `GenesiScope`.

## Limites

- **Folha deitada:** o limite de altura do gráfico é o da A4 em pé. Deitada, um gráfico com mais de uns 380 px de altura pode não caber.
- **Muitas barras:** até umas 40 por folha. Acima disso, imprima a tabela.
- **Escalas de cor** sequencial e divergente não são papéis. Um mapa de calor hoje traria as próprias cores.
- **`MotionPlayer`:** "de" (em "0:05 de 0:18") e "vídeo" ainda não são traduzíveis (`UI-19`). A página em inglês os lê em português.
- **Dentro de uma grade**, o Chromium ignora `break-after: avoid`, e o título pode ficar só no pé da folha. No papel, use bloco comum.
- **Não testado:** Firefox, Safari, leitor de tela de verdade e impressora. O PDF é do Chromium.

## Desfazer

Os [slides e o memorando](../formats/README.md) usam estes dados: desfaça-os antes. Depois, o exemplo sai apagando `experiments/planning`, a página Planejamento do Playground (Vue e React) e as linhas que a citam em `install.mjs`,
nas duas páginas dos consumidores e na configuração dos dois Storybooks. As correções do framework são independentes dele.
