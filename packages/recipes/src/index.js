/** Receitas do Genesi: a forma de cada componente com variação (variantes, tamanhos, tons), em funções que
 * devolvem classes do Tailwind. Servem ao Vue e ao React: o componente é uma casca fina sobre a receita.
 * Ícones, textos e comportamento ficam no componente; aqui, só as classes. */
export { buttonVariants } from './button.js'
export { badgeVariants } from './badge.js'
export { avatarVariants } from './avatar.js'
export { sheetVariants } from './sheet.js'
export { toastVariants } from './toast.js'
export { fieldBase, fieldVariants, searchFieldVariants, searchClearVariants } from './field.js'
export { containerVariants } from './container.js'
export { surfaceVariants } from './surface.js'
export { tagVariants } from './tag.js'
export { statusColor, noticeVariants, inlineLoadingIconVariants } from './status.js'
export { metricGroupVariants } from './metric-group.js'
export { contentSwitcherItemVariants } from './content-switcher.js'
export { proseVariants } from './prose.js'
export { dialogWidth } from './dialog.js'
export { attachmentThumbnailVariants } from './attachment.js'
export { codeSnippetVariants } from './code-snippet.js'
export { iconTileVariants } from './icon-tile.js'
export {
  timelineItemVariants,
  timelineContentVariants,
  timelineTitleVariants,
  timelinePeriodVariants,
  timelineInlineVariants,
  timelineSubtitleVariants,
  timelineBodyVariants,
  timelineTagsVariants,
  timelineMarkerVariants,
} from './timeline.js'
// As receitas por parte, que uma identidade substitui, e o que cada peça precisa para funcionar
export { recipes, recipesOf, structure } from './recipes.js'
/** @typedef {import('./recipes.js').Identity} Identity */
/** @typedef {import('./recipes.js').Recipes} Recipes */
/** @typedef {import('./recipes.js').ButtonVariant} ButtonVariant */
