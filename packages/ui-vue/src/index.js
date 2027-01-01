// Componentes e padrões do Genesi em Vue. Importe daqui ou de cada pasta: @syntelnet/ui-vue/button,
// @syntelnet/ui-vue/notice, @syntelnet/ui-vue/explainer. Os componentes com dependência opcional (editor, calendário) ficam fora daqui:
// importe pela pasta, para o projeto que não usa não precisar instalar.
export * from './neutral/index.js'
// Conjuntos que na distribuição neutra só têm entrada própria
export { default as BusinessHoursField } from './blocks/business-hours-field/BusinessHoursField.vue'
export { default as BusinessHoursSummary } from './blocks/business-hours-summary/BusinessHoursSummary.vue'
export { default as MotionPlayer } from './explainer/MotionPlayer.vue'
export { default as VideoPreview } from './blocks/video-preview/VideoPreview.vue'
export * from './shell/index.js'
// A caixa parcial que vai no envio do formulário: só na rota de transição
export { Checkbox } from './components/checkbox/index.js'
// Marca da Syntel: só aqui, na rota de transição
export { ColorPicker } from './components/color-picker/index.js'
export * from './components/brain-red/index.js'
export * from './components/syntel-credit/index.js'
