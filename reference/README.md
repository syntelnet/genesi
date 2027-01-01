# Referência do comportamento publicado

O que o Genesi. publica hoje, escrito como teste. Serve para mudar a organização dos pacotes (fases 05B em diante) e
provar que quem já usa não percebe, ou para nomear cada diferença.

A base é a revisão `10c99db` (29/12/2026): brand e tokens 0.4.0, recipes 0.3.0, core 0.1.1, ui-vue 0.5.0 e ui-react
0.2.1, com o mesmo conteúdo que está no npm. Aqui ficam só os programas e as cenas, neutros. O resultado gravado, os tarballs, as fotos e
tudo o que é da marca ficam numa **pasta de artefatos** fora do repositório, com manifesto e instruções próprias
(`LEIA.md`, `manifesto.json`). Nada daqui é publicado nem entra no workspace do pnpm.

## O que está coberto

| Programa | O que confere |
|---|---|
| `surface.mjs` | Entradas, nomes exportados, tipos, propriedades CSS (claro e escuro) e mensagens (português e inglês) dos seis pacotes. Perder reprova; ganhar só se anota |
| `contract.mjs` | No navegador, em consumidores de fora: estrutura, atributos, foco, eventos, nomes antigos e estilos computados de botão, campo com erro, diálogo, moldura com e sem crédito, tabela, gráfico, impressão, animação e idioma |
| `server.mjs` | O que cada adaptador faz ao desenhar no servidor, com as falhas conhecidas |
| `install.mjs` | Instalação só com os tarballs: uma versão de cada pacote, todas da origem certa |
| `photos.mjs` | Todas as histórias dos dois Storybooks, nos dois temas |
| `negative.mjs` | Quebra cada proteção numa cópia descartável e exige que ela acuse |

São quatro consumidores (`consumers/`): Vue e React, cada um com Tailwind 3 e com Tailwind 4.

Dentro do repositório, em cada `pnpm test`, uma parte menor vale para o código em desenvolvimento:
`packages/ui-vue/test/published-contract.test.js`, `packages/ui-react/test/published-contract.test.tsx` e os nomes
antigos em `packages/ui-vue/test/deprecated-names.test.js`.

## Usar

Com o Node do `.nvmrc`. `~/genesi-referencia` é a pasta de artefatos; um caminho dentro de um workspace é recusado.

```sh
export GENESI_REFERENCE=~/genesi-referencia PLAYWRIGHT_BROWSERS_PATH=~/genesi-referencia/navegadores
node reference/check.mjs             # tudo, menos as fotos
node reference/negative.mjs          # as proteções acusam
node reference/freeze.mjs --verify   # os artefatos são os mesmos do manifesto
node reference/photos.mjs --out tmp/repeticao --against fotos
```

Os `@syntelnet/*` dos consumidores apontam para um endereço que não responde: um pacote interno que falte entre os
tarballs derruba a instalação, em vez de vir do npm sem aviso.

## Montar de novo

Só para uma revisão nova, em pasta nova. Na pasta, um clone limpo em `checkout/`, com `pnpm install
--frozen-lockfile`, `pnpm build` e os dois Storybooks montados; depois, nesta ordem: `pack.mjs`, `install.mjs`,
`check.mjs --record`, `photos.mjs`, `freeze.mjs --repository <repositório>`.

**Uma referência não se regrava.** Os programas gravam só o que ainda não existe. Se uma mudança for de propósito, ela
se declara no Changeset e na comparação, e a referência antiga continua como está.

## Falhas que a base já tem

Estão gravadas como são, para que a correção delas apareça como mudança. Nenhuma foi corrigida nesta fase.

- **Vue no servidor:** `TextLink` externo (`window is not defined`) e `Lightbox` (`document is not defined`) falham. Em
  produção o erro só vai para o registro, e o HTML sai incompleto. A contagem de camadas passa de um pedido para outro.
- **Importar direto no Node, sem empacotador:** falha nos dois adaptadores.
- **`DialogContent` do Vue:** não repassa `id` nem `data-*` à janela, e ela sai sem `aria-modal`. No React, os dois saem.
- **Gráfico só com valores negativos:** aparece como vazio.
- **Fonte do gráfico:** ele desenha uma vez e não refaz o texto quando a Inter chega depois. Com a fonte ainda em
  carregamento, fica na de reserva (15 de 16 aberturas do Storybook, com cinco páginas em paralelo). As fotos montam o gráfico de novo com
  a fonte pronta.
- **Tipos:** os componentes do Vue não têm.

Entre o Tailwind 3 e o 4, as cenas só diferem em três pontos: o cursor do botão (`pointer` no 3, `default` no 4), a lista de
fontes de reserva e a forma como a sombra é escrita.

## O que os dois adaptadores já têm em comum

O roteiro das cenas é escrito uma vez e roda nos dois. As 15 leituras de foco, eventos, ordem da tabela e formas de
fechar a janela são iguais no Vue e no React, sem exceção por adaptador. É a hipótese da decisão
[D07](../architecture/decisions.md), conferida até aqui em botão, campo, diálogo, menu da moldura e tabela.

## O que não está coberto

Firefox e Safari, leitor de tela, hidratação do HTML do servidor, medidas de desempenho e tamanho, e os componentes sem
cena própria, que têm só a foto e a superfície. As fotos se comparam byte a byte, na mesma máquina e no mesmo
navegador, e uma que difira é repetida até cinco vezes: mudança real se repete, suavização de borda não. Em outro sistema, a renderização das letras muda e é preciso outra série. A história `ProgressBar, Animado`
tem relógio próprio e fica fora da comparação.

## Desfazer

Apague `reference/`, os dois `published-contract.test.*` e os dois `published-surface.json`, e volte
`deprecated-names.test.js` à versão do Git. Nenhum pacote muda.
