import {
  ArrowLeft, ArrowRight, Check, ChevronDown, ChevronRight, CircleAlert, CircleCheck, Copy, Download, EllipsisVertical,
  ExternalLink, Eye, FileSpreadsheet, Filter, Info, LogOut, Menu, Pencil, Plus, RefreshCw, Search, Settings,
  SlidersHorizontal, Trash2, TriangleAlert, Upload, X,
} from 'lucide-vue-next'

export default {
  // Exemplos da página Fundamentos/Ícones (Icones.mdx); não aparecem sozinhos no menu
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

export const Acoes = {
  name: 'Ações',
  render: () => ({
    setup: () => ({ actions }),
    template: `
      <ul class="grid max-w-4xl border-l border-t border-border sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="[icon, name, use] in actions" :key="name" class="flex items-center gap-3 border-b border-r border-border p-3">
          <component :is="icon" class="h-5 w-5 shrink-0" aria-hidden="true" />
          <span class="min-w-0"><span class="block text-sm">{{ use }}</span><code class="text-xs text-muted-foreground">{{ name }}</code></span>
        </li>
      </ul>`,
  }),
}

export const Situacao = {
  name: 'Situação',
  parameters: { docs: { description: { story: 'Cor e forma juntas: quem não distingue cores reconhece pela figura. A palavra vem sempre ao lado.' } } },
  render: () => ({
    setup: () => ({ status }),
    template: `
      <ul class="flex flex-wrap gap-6">
        <li v-for="[icon, name, use, color] in status" :key="name" class="flex items-center gap-2 text-sm"><component :is="icon" :class="['h-4 w-4', color]" aria-hidden="true" />{{ use }} <code class="text-xs text-muted-foreground">{{ name }}</code></li>
      </ul>`,
  }),
}

export const Tamanhos = {
  render: () => ({
    components: { Search },
    template: `
      <div class="flex items-end gap-8 text-sm">
        <div class="text-center"><Search class="mx-auto h-4 w-4" aria-hidden="true" /><p class="mt-2 text-xs text-muted-foreground">16 px · texto e botões</p></div>
        <div class="text-center"><Search class="mx-auto h-5 w-5" aria-hidden="true" /><p class="mt-2 text-xs text-muted-foreground">20 px · menu e cabeçalho</p></div>
        <div class="text-center"><Search class="mx-auto h-6 w-6" aria-hidden="true" /><p class="mt-2 text-xs text-muted-foreground">24 px · destaque, lista vazia</p></div>
      </div>`,
  }),
}
