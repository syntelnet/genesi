// Dados inventados das histórias da casca e dos modelos de tela: menu, conta e organizações. Não entra no pacote.
import { BarChart3, Building2, FileSpreadsheet, Folder, FolderOpen, HelpCircle, LayoutDashboard, Settings, Tags, User, Users } from 'lucide-react'
import type { MenuItem } from './AppMenu'
import type { AccountLink } from './AccountMenu'

export const menu = (active = 'Projetos'): MenuItem[] => {
  const link = (name: string, icon: MenuItem['icon']) => ({ name, href: '#', icon, active: name === active })
  return [
    link('Início', LayoutDashboard),
    { key: 'records', name: 'Cadastros', icon: FolderOpen, children: [link('Projetos', Folder), link('Categorias', Tags), link('Importações', FileSpreadsheet)] },
    link('Pessoas', Users),
    link('Relatórios', BarChart3),
    { key: 'settings', name: 'Ajustes', icon: Settings, children: [link('Organização', Building2), link('Perguntas frequentes', HelpCircle)] },
  ]
}

export const user = { name: 'Ana Souza', email: 'ana.souza@example.com', photo: '' }
export const context = { name: 'Acme Co.', detail: 'Administradora' }
export const accountLinks: AccountLink[] = [
  { label: 'Meu perfil', icon: User, href: '#' },
  { label: 'Configurações da organização', icon: Settings, href: '#' },
]
export const organizations = ['Acme Norte', 'Acme Sul', 'Acme Leste', 'Acme Oeste', 'Acme Centro', 'Vale Engenharia', 'Norte Logística', 'Ponte Consultoria', 'Rio Claro Design', 'Serra Tecnologia']
  .map((name, index) => ({ id: index + 1, name, detail: index < 5 ? 'Escritório' : 'Parceira' }))
