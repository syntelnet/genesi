// Casca do app: layout com cabeçalho, menu e rodapé, e a tela de entrada. Tudo vem do projeto por propriedades
// (itens do menu, conta, logotipo, assinatura, fundo); nada vem pronto. O link é o do GenesiProvider.
export { AppLayout, type AppLayoutProps } from './AppLayout'
export { AppHeader, type AppHeaderProps } from './AppHeader'
export { AppSidebar } from './AppSidebar'
export { AppMenu, type MenuGroup, type MenuItem, type MenuLink } from './AppMenu'
export { AccountMenu, type AccountContext, type AccountLink, type AccountOption, type AccountUser } from './AccountMenu'
export { AuthLayout } from './AuthLayout'
