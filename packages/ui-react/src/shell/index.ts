// Casca do app: layout com cabeçalho, menu e rodapé, e a tela de entrada. Tudo vem do projeto por propriedades
// (itens do menu, conta, logotipo, fundo); o link é o do GenesiProvider.
export { AppLayout } from '../legacy/AppLayout'
export { AppHeader } from '../legacy/AppHeader'
export type { AppHeaderProps } from './AppHeader'
export { AppSidebar } from './AppSidebar'
export { AppMenu, type MenuGroup, type MenuItem, type MenuLink } from './AppMenu'
export { AccountMenu, type AccountContext, type AccountLink, type AccountOption, type AccountUser } from './AccountMenu'
export { AuthLayout } from './AuthLayout'
