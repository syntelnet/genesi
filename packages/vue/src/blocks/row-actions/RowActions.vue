<script setup>
import { computed } from 'vue'
import { useMessages } from '../../lib/messages.js'
import { useNavigation } from '../../lib/navigation.js'
import { EllipsisVertical } from '@lucide/vue'
import { Button } from '../../components/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../../components/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../components/tooltip'

const m = useMessages()
const navigation = useNavigation()

/**
 * Ações de uma linha da lista. Na tabela, a partir de 1280 px, um botão por
 * ação, com o nome ao passar o mouse. Abaixo disso (tabela apertada pelo menu
 * lateral) e nos cartões do celular, o menu ⋯ com os nomes escritos, porque
 * ícone solto é ambíguo no toque.
 *
 * <template #cell-actions="{ row, mobile }">
 * <RowActions :subject="row.name" :mobile="mobile" :actions="[
 * { label: 'Ver', icon: Eye, href: `/clientes/${row.id}` },
 * { label: 'Abrir no Drive', icon: ExternalLink, href: material.url, external: true },
 * { label: 'Editar', icon: Pencil, href: `/clientes/${row.id}/editar`, hidden: !canEdit },
 * { label: 'Remover', icon: Trash2, onClick: () => askDelete(row), danger: true, hidden: !canDelete },
 * ]" />
 * </template>
 *
 * external: o link sai do painel e abre numa aba nova (o nome lido ganha "(abre em nova aba)").
 * Sempre na mesma ordem: ver, editar, as outras, remover por último.
 * Botões e menu ⋯ têm borda, e os botões ficam colados, dividindo a linha entre eles.
 */
const props = defineProps({
  actions: { type: Array, required: true }, // [{ label, icon, href?, external?, onClick?, danger?, hidden? }]
  subject: { type: String, required: true }, // nome da linha, para o leitor de tela: "Editar Acme Co."
  mobile: { type: Boolean, default: false },
})

const visible = computed(() => props.actions.filter((action) => !action.hidden))
const run = (action) => {
  if (action.external) window.open(action.href, '_blank', 'noopener')
  else if (action.href) navigation.visit(action.href)
  else action.onClick?.()
}
const tag = (action) => (action.external ? 'a' : action.href ? navigation.link : 'button')
const spoken = (action) => `${action.label} ${props.subject}${action.external ? ` ${m.common.newTab}` : ''}`
</script>

<template>
  <DropdownMenu v-if="visible.length">
    <DropdownMenuTrigger as-child>
      <Button variant="outline" icon-only class="rounded-none text-muted-foreground hover:text-foreground print:!hidden" :class="!mobile && '-my-2 xl:hidden'" :aria-label="m.rowActions.label(subject)"><EllipsisVertical /></Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" class="w-48">
      <DropdownMenuItem v-for="action in visible" :key="action.label" :class="action.danger && 'text-error'" @select="run(action)">
        <component :is="action.icon" /> {{ action.label }}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>

  <TooltipProvider v-if="!mobile && visible.length" :delay-duration="300">
    <div class="-my-2 hidden items-center justify-end xl:flex print:!hidden">
      <Tooltip v-for="action in visible" :key="action.label">
        <TooltipTrigger as-child>
          <Button
            :as="tag(action)"
            :href="action.href"
            :type="action.href ? undefined : 'button'"
            :target="action.external ? '_blank' : undefined"
            :rel="action.external ? 'noopener noreferrer' : undefined"
            variant="outline"
            icon-only
            class="relative rounded-none [&:not(:first-child)]:-ml-px hover:z-10 focus-visible:z-20"
            :class="action.danger ? 'text-muted-foreground hover:border-destructive hover:bg-destructive hover:text-destructive-foreground' : 'text-muted-foreground hover:text-foreground'"
            :aria-label="spoken(action)"
            @click="!action.href && action.onClick?.()"
          >
            <component :is="action.icon" aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">{{ action.label }}</TooltipContent>
      </Tooltip>
    </div>
  </TooltipProvider>
</template>
