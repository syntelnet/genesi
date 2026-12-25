/**
 * O Brain-Red animado, sem framework: o desenho (caminhos do símbolo e trilhas do processador), o tempo de cada
 * disparo e as cores. Cada plataforma desenha com o que tem: BrainRed.vue (@syntelnet/ui-vue/brain-red) na web;
 * no React Native, um renderizador com o Reanimated, sobre estas mesmas funções.
 */
export * from './drawing.js'
export * from './animation.js'
export * from './colors.js'
// Descontinuados: os nomes em português (desenho.js, animacao.js, cores.js) saem na próxima versão
export * from './desenho.js'
export * from './animacao.js'
export * from './cores.js'
