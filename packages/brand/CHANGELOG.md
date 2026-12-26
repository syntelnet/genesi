# @syntelnet/brand

## 0.4.0

### Minor Changes

- cc0465c: Circuitos do Brain-Red desenhados como num circuito impresso, para o símbolo grande. Nenhuma trilha cruza ou encosta
  em outra: duas do lado direito se cruzavam e duas do lado esquerdo corriam coladas, e um teste agora confere a folga.
  A ponta de cada trilha é um anel vazado (o pad), na proporção dos nós do próprio cérebro, alinhado ao fio, que chega
  pela borda sem entrar no furo. O anel aparece também com o símbolo parado e acende quando a faísca chega. Cada
  trilha ganha `pad`, o centro do anel, e o desenho exporta `PAD_RADIUS` e `PAD_WIDTH`.

## 0.3.1

### Patch Changes

- Os pacotes passam a sair no npm público, sem token nem `.npmrc`: `pnpm add @syntelnet/ui-vue`. Cada um ganha um README. As versões anteriores continuam no GitHub Packages, que não recebe as novas.
  
  **Ação no projeto:** tire a linha `@syntelnet:registry=https://npm.pkg.github.com` (e o token do GitHub Packages) do `.npmrc`.

## 0.3.0

### Minor Changes

- b643c21: Saem as cópias com nomes em português dos logotipos (`syntel-simbolo*.svg`, `syntel-assinatura*.svg`), descontinuadas na 0.2.0. Use `syntel-symbol*.svg` e `syntel-signature*.svg`. O pacote cai de 137 KB para 82 KB.

### Patch Changes

- b643c21: Licença MIT em `tokens`, `recipes` e `ui-vue`. O `brand` (nome, logotipos e Brain-Red da Syntel) segue com todos os direitos reservados, com uso permitido para identificar a Syntel: veja `packages/brand/LICENSE`.

## 0.2.0

### Minor Changes

- Arquivos e funções da marca em inglês, como o resto da API, e tipos.
  
  - SVGs: `syntel-symbol.svg`, `syntel-symbol-white.svg`, `syntel-symbol-black.svg`, `syntel-signature.svg`, `syntel-signature-white.svg` e `syntel-signature-black.svg`. Os nomes em português (`syntel-simbolo-branco.svg`…) continuam, como cópias, até a próxima versão.
  - Brain-Red: `drawing.js`, `animation.js` e `colors.js`, com nomes em inglês (`TRACKS`, `randomFiring`, `BRAND_COLORS`, `lightLayers`…). Os módulos e nomes em português (`desenho.js`, `sortearDisparo`, `CORES_DA_MARCA`…) continuam até a próxima versão, com os mesmos valores.
  - Tipos (`.d.ts`) dos dados da marca e do Brain-Red.

## 0.1.0

### Minor Changes

- Marca da Syntel sem framework: o símbolo (Brain-Red) e a assinatura em SVG, em cor, branca e preta, gerados dos originais e já otimizados.
- Cores da identidade (`colors`: Brain Red, Carmine, Carbon Black) e os neutros da escala Gray do Carbon (`neutrals`).
- `syntelUrl`, o endereço do site com a origem da visita, para o crédito nos rodapés.
- Brain-Red animado (`@syntelnet/brand/brain-red`): o desenho, o tempo de cada disparo e as cores, para cada plataforma desenhar com o que tem.
