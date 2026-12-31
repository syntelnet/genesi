// Casca do app: layout com cabeçalho, menu e rodapé, e a tela de entrada. Tudo vem do projeto por propriedades
// (itens do menu, conta, logotipo, assinatura, fundo); nada vem pronto. O link é o do GenesiProvider.
export { AppLayout, type AppLayoutProps } from '../shell/AppLayout'
export { AppHeader, type AppHeaderProps } from '../shell/AppHeader'
export { AppSidebar } from '../shell/AppSidebar'
export { AppMenu, type MenuGroup, type MenuItem, type MenuLink } from '../shell/AppMenu'
export { AccountMenu, type AccountContext, type AccountLink, type AccountOption, type AccountUser } from '../shell/AccountMenu'
export { AuthLayout } from '../shell/AuthLayout'
