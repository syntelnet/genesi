import React from 'react'
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, ChevronRight, CircleAlert, CircleCheck, Copy, Download, EllipsisVertical,
  ExternalLink, Eye, FileSpreadsheet, Filter, Info, LogOut, Menu, Pencil, Plus, RefreshCw, Search, Settings,
  SlidersHorizontal, Trash2, TriangleAlert, Upload, X,
} from 'lucide-react'
import { figure } from '#figures'

export default {
  // Figuras da página Fundamentos/Ícones; não aparecem sozinhas no menu
  title: 'Interno/Fundamentos/Ícones',
  tags: ['!autodocs', '!dev'],
}

const actions = [
  [Plus, 'Plus', 'Cadastrar, adicionar'],
  [Eye, 'Eye', 'Ver detalhes'],
  [Pencil, 'Pencil', 'Editar'],
  [Trash2, 'Trash2', 'Remover (sempre por último, com confirmação)'],
  [Download, 'Download', 'Baixar arquivo ou planilha'],
  [Upload, 'Upload', 'Importar, enviar arquivo'],
  [FileSpreadsheet, 'FileSpreadsheet', 'Planilha'],
  [Search, 'Search', 'Buscar'],
  [SlidersHorizontal, 'SlidersHorizontal', 'Filtros'],
  [Filter, 'Filter', 'Filtro em uso (na coluna)'],
  [EllipsisVertical, 'EllipsisVertical', 'Mais ações da linha'],
  [Copy, 'Copy', 'Copiar'],
  [RefreshCw, 'RefreshCw', 'Tentar de novo, atualizar'],
  [ExternalLink, 'ExternalLink', 'Abre outro site, em nova aba'],
  [ArrowLeft, 'ArrowLeft', 'Voltar'],
  [ArrowRight, 'ArrowRight', 'Seguir, ver mais (link de site)'],
  [ChevronRight, 'ChevronRight', 'Próximo (com ChevronLeft, anterior), na galeria'],
  [Menu, 'Menu', 'Abrir o menu no celular'],
  [ChevronDown, 'ChevronDown', 'Abrir lista ou seção'],
  [X, 'X', 'Fechar, limpar'],
  [Check, 'Check', 'Escolhido'],
  [Settings, 'Settings', 'Configurações'],
  [LogOut, 'LogOut', 'Sair'],
]
const status = [
  [CircleCheck, 'CircleCheck', 'Deu certo', 'text-success'],
  [Info, 'Info', 'Informação', 'text-info'],
  [TriangleAlert, 'TriangleAlert', 'Atenção', 'text-warning'],
  [CircleAlert, 'CircleAlert', 'Erro', 'text-error'],
]

const Actions = () => (
  <ul className="grid max-w-4xl border-l border-t border-border sm:grid-cols-2 lg:grid-cols-3">
    {actions.map(([Icon, name, use]) => (
      <li key={name} className="flex items-center gap-3 border-b border-r border-border p-3">
        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="min-w-0"><span className="block text-sm">{use}</span><code className="text-xs text-muted-foreground">{name}</code></span>
      </li>
    ))}
  </ul>
)

const Status = () => (
  <ul className="flex flex-wrap gap-6">
    {status.map(([Icon, name, use, color]) => <li key={name} className="flex items-center gap-2 text-sm"><Icon className={`h-4 w-4 ${color}`} aria-hidden="true" />{`${use} `}<code className="text-xs text-muted-foreground">{name}</code></li>)}
  </ul>
)

const sizes = [['h-4 w-4', '16 px · texto e botões'], ['h-5 w-5', '20 px · menu e cabeçalho'], ['h-6 w-6', '24 px · destaque, lista vazia']]
const Sizes = () => (
  <div className="flex items-end gap-8 text-sm">
    {sizes.map(([size, text]) => <div key={size} className="text-center"><Search className={`mx-auto ${size}`} aria-hidden="true" /><p className="mt-2 text-xs text-muted-foreground">{text}</p></div>)}
  </div>
)

export const Acoes = { name: 'Ações', render: figure(Actions) }
export const Situacao = {
  name: 'Situação',
  parameters: { docs: { description: { story: 'Cor e forma juntas: quem não distingue cores reconhece pela figura. A palavra vem sempre ao lado.' } } },
  render: figure(Status),
}
export const Tamanhos = { render: figure(Sizes) }
