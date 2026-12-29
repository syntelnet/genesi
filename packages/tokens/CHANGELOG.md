# @syntelnet/tokens

## 0.4.0

### Minor Changes

- 5a03988: O canto passa a ter um papel, e o tema de cada projeto decide o valor: `--corner-control` (botão, campo, etiqueta),
  `--corner-surface` (cartão, lista que abre) e `--corner-window` (janela), com as classes `rounded-control`,
  `rounded-surface` e `rounded-window`. No Genesi valem zero: os cantos continuam retos e nada muda para quem não os
  define. Com canto arredondado, `--field-outline: 1px` dá ao campo o contorno inteiro, no lugar da linha embaixo.

## 0.3.0

### Minor Changes

- Instalação em um comando e uma linha de CSS: `npm install @syntelnet/ui-vue` traz junto os tokens, as receitas, a marca, as fontes, o reka-ui, o Lucide e o VueUse, e `@import '@syntelnet/ui-vue/styles.css'`, depois do Tailwind 4, liga o tema, as fontes, os plugins e as pastas que ele precisa ler. Novas entradas: `@syntelnet/ui-vue/styles.css`, `@syntelnet/tokens/fonts.css` e `@syntelnet/recipes/source.css`.
  
  O `theme.css` do Tailwind 4 passa a carregar os mesmos plugins do preset do Tailwind 3 (campos, texto longo e as entradas e saídas das janelas) e as classes que faltavam (`prose-genesi`, `sortable-dragging`, `loading-bar` e a abertura do acordeão). Antes, com o Tailwind 4, as janelas abriam sem animação e o `Prose` ficava sem estilo.
  
  **Ação no projeto (opcional):** no Tailwind 4, troque o `@import '@syntelnet/tokens/theme.css'`, os `@source` e os `@import` das fontes por `@import '@syntelnet/ui-vue/styles.css'`. As dependências `reka-ui`, `lucide-vue-next`, `@vueuse/core`, `@syntelnet/tokens`, `@syntelnet/recipes` e as fontes podem sair do `package.json` do projeto, se ele não as usar direto.

## 0.2.2

### Patch Changes

- Os pacotes passam a sair no npm público, sem token nem `.npmrc`: `pnpm add @syntelnet/ui-vue`. Cada um ganha um README. As versões anteriores continuam no GitHub Packages, que não recebe as novas.
  
  **Ação no projeto:** tire a linha `@syntelnet:registry=https://npm.pkg.github.com` (e o token do GitHub Packages) do `.npmrc`.

## 0.2.1

### Patch Changes

- b643c21: Licença MIT em `tokens`, `recipes` e `ui-vue`. O `brand` (nome, logotipos e Brain-Red da Syntel) segue com todos os direitos reservados, com uso permitido para identificar a Syntel: veja `packages/brand/LICENSE`.

## 0.2.0

### Minor Changes

- `ChartPanel`: gráfico de linha, área ou barras com título, período, carregando, erro, vazio e "Ver como tabela", em `@syntelnet/ui-vue/chart-panel`. Usa o Chart.js (licença MIT), que o projeto instala.
  
  - Cores de gráfico novas (`chart-1` a `chart-5`): vermelho, ciano, laranja, roxo e verde-azulado, conferidas para daltonismo, contraste e distância entre vizinhas, nos dois temas. Nenhuma é cor de situação (erro, aviso).
  - Paleta com mais cinco tons: `cyan-50`, `purple-50`, `teal-50`, `orange-50` e `orange-60`.
- Impressão: toda tela sai no papel só com o conteúdo, no tema claro.
  
  - Regras de impressão no preset e no `tokens.css`: tema escuro volta ao claro, fundo da página branco, margens da folha, títulos presos ao texto seguinte, linhas, imagens e citações sem partir, cabeçalho da tabela em cada folha, vidro fosco sólido e animações paradas.
  - Classes `print-url` (link mostra o endereço; já vale no `TextLink` externo e no `Prose`) e `print-color-exact` (imprime a cor de fundo).
  - Casca do app, cabeçalho do site, avisos rápidos, paginação, barra da lista, ações da linha, botões de formulário, carrossel e botão de copiar somem do papel; avisos, cartões, painéis e números não se dividem entre folhas, e o `MetricGroup` mantém as colunas do computador.
  - `PrintButton`, em `@syntelnet/ui-vue/print-button`: abre a impressão do navegador e some do papel; `before` espera algo antes de abrir.
  - Página Fundamentos/Impressão.
- Paleta, Tailwind 4 e tipos.
  
  - Nível de paleta (`palette.json`, os tons do Carbon): cada papel aponta para um tom, e o tema de um projeto parte dele. A saída CSS não mudou.
  - `dist/theme.css` para o Tailwind 4 (`@import '@syntelnet/tokens/theme.css'`), com as mesmas cores, fontes, cantos, sombras e utilitários do preset do Tailwind 3.
  - Novos papéis: `overlay` (a película escura sob uma janela) e `on-color` (texto e linha sobre cor sólida), no lugar de `black` e `white` nas classes.
  - `dist/tokens.d.ts`, com os nomes de cada token e de cada tom.
  - Vidro fosco: `--glass`, `--glass-blur` e a classe `material-frosted`.
  - Trecho escuro dentro de página clara (classe `dark` num elemento) usa os tokens derivados do tema escuro.
  - `muted`, `secondary`, `input` e os outros nomes vindos do shadcn ficam como apelidos dos nomes do Carbon.

## 0.1.0

### Minor Changes

- Tokens do Genesi nos temas claro e escuro, a partir de um JSON no formato do W3C: variáveis CSS (`dist/tokens.css`), objeto JavaScript (`dist/tokens.js`) e preset do Tailwind 3 (`@syntelnet/tokens/tailwind`).
- Forma do IBM Carbon (cantos retos, linhas finas, cinzas da escala Gray), com o carmim da Syntel como cor da marca na interface.
