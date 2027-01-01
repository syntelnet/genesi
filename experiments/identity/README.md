# Duas identidades, a mesma tarefa

Prova da [arquitetura](../../architecture/README.md) com um fluxo pequeno: editar o nome de uma pessoa numa janela, com
campo, erro, espera e volta do foco. As duas identidades são fictícias, usam a mesma lógica e aparecem juntas na página.
A 05B provou as peças; a 05C passou os valores para dados, conferidos e gerados pelo pacote; a 05D separou a forma do comportamento.

| | Norte | Sul |
|---|---|---|
| Forma | Compacta (botão de 32 px), cantos retos, sem serifa | Espaçosa (48 px), arredondada, com serifa |
| Ações | No rodapé | No alto, uma de cada lado do título |
| Ajuda do campo | Embaixo, trocada pelo erro | Acima do controle, continua à vista com o erro |
| Fechar | X e Cancelar | Só Cancelar |
| Como escreve a forma | Soma classes do Tailwind às receitas padrão | Substitui as receitas por CSS comum |
| Partes do campo | Não precisa: usa o `FormField` | `FieldRoot`, `FieldLabel`, `FieldDescription`, `FieldError` |
| Ícone do campo e espera do botão | À esquerda | À direita; a espera vem depois do texto (`SulButton`) |
| Opção de um grupo | Círculo à esquerda | Cartão, com o círculo à direita e o foco em volta de tudo |
| Chave | Reta | Pílula larga |
| Superfícies | Retas, linha fina | Painel com sombra, camada em vidro fosco |

**É um experimento.** As entradas `./experimental` podem mudar ou sair em qualquer versão, e nada aqui é publicado.

Para ver sem instalar, abra **Framework Playground** no Storybook: usa estes mesmos arquivos, e lá se mudam os valores na hora.

## O que se escreve

A identidade é um arquivo de dados e um de receitas, os mesmos para Vue e React (`shared/`):

```json
{ "name": "norte", "palette": { "petroleo": "#005478" }, "modes": { "light": { "primary": "{palette.petroleo}" } } }
```

```js
export const norte = { name: 'norte', recipes: { button: { root: (variants) => `${recipes.button.root(variants)} px-3` } } }
```

`shared/identities.mjs` confere os dados e gera o CSS em cada consumidor, com o pacote instalado. O formato, as regras e um
exemplo mínimo estão no [guia da entrada](../../packages/tokens/experimental/README.md); as receitas, no
[guia das receitas](../../packages/recipes/README.md#experimental-a-forma-de-uma-identidade). Em `norte.css` e `sul.css` ficou só o que
não é papel: o tamanho do texto e a forma do Sul, importados dentro do arquivo do Tailwind.

`shared/policies.test.mjs` é a suíte de cada identidade: "Norte não tem sombra fora da janela", "Sul não tem nada reto". Roda no
consumidor, com o pacote instalado. É o modelo para uma organização conferir as próprias preferências fora daqui.

A tela usa os componentes de sempre:

```vue
<!-- Vue -->
<GenesiScope :identity="norte" mode="dark" density="touch"><NorteEdit /></GenesiScope>
```

```tsx
// React
<GenesiScope identity={norte} mode="dark" density="touch"><NorteEdit /></GenesiScope>
```

Só quem muda a **ordem** desce às partes. A ligação entre rótulo, ajuda, erro e controle continua pronta:

```vue
<FieldRoot :label="label" :description="description" :error="error" v-slot="{ field }">
  <FieldLabel /><FieldDescription /><FieldError />
  <Input v-bind="field" />
</FieldRoot>
```

```tsx
<FieldRoot label={label} description={description} error={error}>
  {(field) => <><FieldLabel /><FieldDescription /><FieldError /><Input {...field} /></>}
</FieldRoot>
```

## As peças, uma a uma

Com `?pecas` no endereço, o consumidor mostra botão, campo e superfície em todas as variantes, quatro vezes: receita padrão, a que
soma (Norte), a que substitui (Sul) e sem identidade. No fim de cada identidade há uma composição que não existe no Genesi.
(`Approval`): ajuda antes do campo, rótulo depois, ícone do erro à direita e a espera no lugar do ícone.

## Rodar

O exemplo é instalado fora do repositório, a partir de tarballs deste checkout, com Tailwind 3 e 4. Cada consumidor é montado
sobre duas bases: `atual`, o tema de hoje, e `neutra`, sem cor nem fonte da Syntel, em que a página também é uma identidade em
dados (`neutro.json`).

```sh
corepack pnpm build
node experiments/identity/install.mjs --out ~/ensaio                   # quatro consumidores
node experiments/identity/install.mjs --out ~/ensaio --serve vue-tw3   # abre um: vue-tw3, vue-tw4, react-tw3, react-tw4
node experiments/identity/install.mjs --out ~/ensaio --serve vue-tw3 --base neutra
node experiments/identity/check.mjs --out ~/ensaio                     # o roteiro, igual para os quatro e as duas bases
node experiments/identity/measure.mjs                                  # custo e exceções
node experiments/identity/install.mjs --minimum --out ~/minimos        # com a menor versão aceita de cada biblioteca
node experiments/identity/check.mjs --minimum --out ~/minimos
```

O roteiro precisa do Chromium do Playwright 1.66.1. O `--serve` só monta de novo se o consumidor ainda não existir.

## O que o experimento mostrou

**Antes.** Com os pacotes publicados e as variáveis num trecho da página, a janela saía com o fundo, o canto e a fonte da
página; todo título vinha na Archivo; a ajuda sumia com o erro; e não havia como pôr o erro antes do campo.

**Depois.** Nas oito combinações de tema (cada identidade clara ou escura, página clara ou escura), com todos os papéis de cor da
página trocados por magenta, nenhum elemento dos trechos ou das janelas mostrou valor de fora. O tema e a identidade trocam na hora, sem
perder o que foi digitado.

| Medida | Norte | Sul |
|---|---|---|
| Dados, em linhas | 63 | 52 |
| Papéis declarados | 24 | 18 |
| CSS gerado, em bytes com gzip | 738 | 582 |
| CSS à mão, em linhas | 2 | 68 |
| Regras de classe próprias | 0 | 60 |
| Receitas, em linhas | 26 | 42 |
| Tela em Vue / React, em linhas | 33 / 34 | 37 / 36, mais 11 / 10 do campo e 8 / 6 do botão |

| Exceção | Quantas |
|---|---|
| `!important`, cópia de componente, import interno, seletor de fora da identidade | 0 |
| `aria-*`, `role` ou `id` escritos pela identidade | 0 |
| Diferença entre adaptadores | 1: escolher o foco inicial da janela (`initialFocusEl` no React, `@open-auto-focus` no Vue) |

Para quem não usa identidade, o JavaScript cresce de 0,3 a 0,9 KB com gzip, o CSS, de 0,1 a 0,3 KB, e o visual é o mesmo, byte a byte, nas fotos da
[referência](../../reference/README.md).

### O que os dados mudaram (05C)

| Situação | Com os pacotes da 05B | Agora |
|---|---|---|
| Campo sobre o fundo da página, no Norte escuro | Branco: a regra olhava o `.dark` da página | O tom escuro da identidade |
| Link e situação que a identidade não declarou | A cor da página, em silêncio | O link usa a cor principal; a situação fica sem cor, com aviso na geração |
| Curva da entrada da janela no Tailwind 3 | Não era gerada; valia `ease` | A curva do papel, igual ao Tailwind 4 |
| Tempo da janela e do botão | Fixo na receita | Papel da identidade; com zero, a janela abre, fecha e devolve o foco |
| Densidade | Uma classe na receita | `density="touch"`, também na janela |

Eram 11 cenas em cada consumidor e em cada base. O roteiro também compara, papel por papel, o que os dados
dizem com o que o navegador calculou. Dez defeitos plantados nas cópias instaladas foram todos acusados.

Uma versão intermediária punha os papéis de altura e tempo no botão de todo projeto. Com as peças novas e os tokens
antigos, ele perdia os 40 px. Agora, fora de um `GenesiScope`, a peça usa as classes publicadas, sem exceção. A
bateria da referência passa também com essa mistura de versões.

### O que as receitas mudaram (05D)

Medido antes e depois, com os pacotes instalados, em Vue e em React:

| Situação | Com os pacotes da 05C | Agora |
|---|---|---|
| `px-10` num botão do Sul | 24 px: o CSS da identidade vencia o uso, sem aviso | 40 px |
| Ícone no campo do Sul | O texto começava embaixo do ícone | Ícone à direita, com recuo próprio |
| Campo em partes sem `FieldLabel` | Sem nome nenhum | O texto do rótulo vira `aria-label` |
| Campo em partes sem ajuda ou erro na tela | Apontava para um id que não existia | Só aponta para o que está na tela; erro sem lugar dá aviso |
| `button: { rot }` ou `surface: {…}` na identidade | Ignorados em silêncio | O primeiro é erro, com sugestão; o segundo funciona |

O roteiro passou a 30 cenas em cada consumidor e em cada base: 240. As 19 novas estão em `check-pieces.mjs`. Oito conferem as peças: nome,
rótulo à vista e descrição de cada controle, como o navegador os entrega; contorno de foco com 2 px e contraste de 3:1 em cada parada
do Tab; precedência; ícone fora do texto; estados; classe de receita sem CSS no arquivo de produção; a composição de fora; e as
regras do axe. As outras onze plantam um defeito cada e exigem que ele seja acusado.

Na montagem também: sem as receitas em `content`, o roteiro acusou 42 classes sem CSS no Tailwind 3; sem a camada, a classe do uso
perdendo, no Tailwind 4. No Tailwind 3, importar dentro do arquivo do Tailwind já basta para a ordem.

### O que o lote 1 da 05F mudou

Caixa de seleção, opção de um grupo e chave passaram a ler receitas. As três entraram no conjunto de peças dos quatro consumidores,
no bloco `data-part="choice"`. O Norte troca a forma da chave só com receita. O Sul desenha cada opção como cartão, com CSS comum.

O roteiro foi a 34 cenas em cada consumidor e em cada base: 272. Das quatro novas, uma percorre as três peças pelo teclado e pelo
ponteiro, e três plantam um defeito nelas. A matriz do catálogo, os defeitos corrigidos e as exceções estão em
[`inventory/CATALOG.md`](../../inventory/CATALOG.md).

### O que a 05G acrescentou

Cinco cores de gráfico em cada identidade e um segundo exemplo, com gráfico, cena e folha A4: [planejamento](../planning/README.md). O
`install.mjs` o leva aos mesmos consumidores e roda os testes dele antes de montar.

### O que a 05H acrescentou

Um terceiro exemplo nos mesmos consumidores: [três slides e um memorando](../formats/README.md), com os dados do planejamento.

### Fronteiras corrigidas na 05B

1. **Portal.** A janela sai da árvore e perdia as variáveis. O portal agora repete os atributos do escopo.
2. **Apelidos.** `--field: var(--layer)` se resolve onde é declarado. A folha `experimental.css` os repete no trecho.
3. **Fonte de título.** Estava fixa na regra de todo `h1` a `h3`. Virou papel, `--font-heading*`. No Tailwind 4, o papel ainda
   era gravado no lugar do valor; o roteiro acusou, e ele saiu do `@theme inline`.
4. **Tipos.** A receita exigia o texto exato da padrão. Só apareceu no consumidor de fora.

### O que incomoda

- A margem da janela está em quatro receitas: conteúdo, cabeçalho, corpo e rodapé. Mudar uma obriga a mudar as outras.
- O `@tailwindcss/forms` estiliza todo `input`. Quem escreve CSS comum precisa declarar o próprio foco e importar o CSS depois.
- Tempo e altura só valem nas peças que leem receitas. As outras têm os seus fixos.
- Os tamanhos `sm` e `lg` têm altura fixa. No Norte, o botão pequeno saía mais alto que o normal, e a receita dele corrige.
- O nome da classe precisa estar inteiro no arquivo. Montado com `${variant}`, o Tailwind 3 apaga a regra.
- Tamanho de texto não é papel. O Norte e o Sul o escrevem no próprio CSS.
- No Tailwind 4, fundo, cor e fonte do elemento do escopo vencem um utilitário posto nele mesmo, porque a folha fica fora das
  camadas. Ponha o utilitário num elemento de dentro.
- Em espera, o botão fica `disabled` e perde o foco. É de antes: o Tab seguinte volta à janela.
- A cena `shell` da [bateria](../../reference/README.md) mede a margem no meio da animação e às vezes acusa `256px` no lugar de
  `0px`. Acontece também com os pacotes publicados. A bateria está congelada; até ela mudar de versão, repita a cena.

### O que falta

- **Outros portais.** Só o `DialogContent` leva a identidade. Lista, menu, dica, painel lateral e `DialogScrollContent` ainda não.
- **Outras peças.** Só botão, entrada de texto, campo, superfície, janela, caixa de seleção, grupo de opções e chave leem receitas.
- **Peças que olham a página.** `Stepper` e `RichTextEditor` usam a variante `dark:`. Num escopo de modo diferente do da página, elas
  erram. O `ChartPanel` errava, e foi corrigido na 05G.
- **Arquivos de fonte.** Aqui, os pacotes da Inter e da Archivo ainda são instalados com `@syntelnet/tokens`. Sem eles, só na
  [distribuição neutra](../../distribution/README.md), da 05E.
- **Ícones e variantes próprias.** O X da janela e o círculo do erro no `FormField` são fixos. Variante que não existe na peça não entra.
- **Não testado:** Firefox, Safari, leitor de tela, projeto com servidor (só em teste). O PDF do trecho escuro foi conferido na 05G.

## Desfazer

A 05D se apoia na 05C, e ela, na 05B. O que segue desfaz as três. Desfaça antes a [05E](../../distribution/README.md#desfazer):

1. Apague `experiments/`, o Framework Playground (`apps/docs/src/playground/`, `apps/docs-react/src/` e
   `apps/docs/scripts/playground.mjs`), `packages/tokens/experimental/`, `packages/tokens/scripts/fixtures/`, os testes
   `identity.test.mjs` e `dtcg.test.mjs`, as pastas `src/experimental` e os testes `experimental.test.*` dos dois adaptadores,
   `packages/recipes/src/experimental*.js`, `packages/recipes/test/`, `packages/core/src/utils.test.js` e o changeset `identidade-experimental`.
2. Volte pelo Git `apps/docs`, `apps/docs-react`, o `pnpm-lock.yaml`, os componentes, os `package.json`, `packages/tokens`,
   `packages/recipes` (`README.md` e `package.json`), `packages/core/src/utils.js` e os testes `design-rules.test` dos dois adaptadores.
3. Rode `corepack pnpm build`.

Nenhum consumidor atual depende deles.
