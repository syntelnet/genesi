// Componentes e padrões do Genesi em React. Importe daqui ou de cada pasta: @syntelnet/ui-react/button,
// @syntelnet/ui-react/notice, @syntelnet/ui-react/explainer. Os componentes com dependência opcional (editor, tabela,
// gráfico, lista ordenável) ficam fora daqui: importe pela pasta, para o projeto que não usa não precisar instalar.
export * from './neutral'
// Conjuntos que na distribuição neutra só têm entrada própria
export * from './blocks/business-hours-field'
export * from './blocks/business-hours-summary'
export * from './blocks/video-preview'
export { MotionPlayer, type MotionAudio, type MotionCaption, type MotionChapter } from './explainer'
export * from './shell'
// Marca da Syntel: só aqui, na rota de transição
export { ColorPicker } from './components/color-picker'
export * from './components/brain-red'
export * from './components/syntel-credit'
