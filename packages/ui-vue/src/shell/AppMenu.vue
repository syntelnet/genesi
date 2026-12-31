<script setup>
import { watch } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { useBrowserValue } from '../lib/hydration.js'
import { ChevronDown, LayoutDashboard } from 'lucide-vue-next'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '../components/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../components/tooltip'
import { useMessages } from '../lib/messages.js'
import { useNavigation } from '../lib/navigation.js'

/**
 * Menu principal, o mesmo no computador e no celular. Só desenha: os itens chegam prontos do projeto, já filtrados
 * pelo que a pessoa pode abrir e com o ativo marcado.
 *
 *   items: [
 *     { name: 'Início', href: '/', icon: LayoutDashboard, active: true },
 *     { key: 'records', name: 'Cadastros', icon: FolderOpen, children: [{ name: 'Projetos', href: '/projetos', icon: Folder }] },
 *   ]
 *
 * Grupo (children) abre e fecha no lugar, e a escolha fica guardada no navegador; o grupo da tela atual abre ao
 * chegar nela. Minimizado (collapsed), só os ícones: o nome aparece na dica, e o grupo abre a lista ao lado.
 * Cada item e cada grupo precisa de um ícone próprio, porque minimizado só ele aparece.
 */
const props = defineProps({
  items: { type: Array, default: () => [] },
  collapsed: { type: Boolean, default: false },
  label: { type: String, default: undefined },
})
const emit = defineEmits(['navigate'])

const m = useMessages()
const navigation = useNavigation()

const groupKey = (group) => group.key ?? group.name
const opened = useLocalStorage('sidebar-groups', {})
const kept = useBrowserValue(() => opened.value, {})
const isOpen = (group) => kept.value[groupKey(group)] ?? group.children.some((child) => child.active)
const toggle = (group) => (opened.value = { ...opened.value, [groupKey(group)]: !isOpen(group) })
const activeGroups = () => props.items.filter((item) => item.children?.some((child) => child.active)).map(groupKey)
watch(activeGroups, (keys) => keys.length && (opened.value = { ...opened.value, ...Object.fromEntries(keys.map((key) => [key, true])) }), { immediate: true })

const row = 'flex h-[52px] w-full items-center gap-4 whitespace-nowrap px-[22px] font-heading text-lg font-medium transition-colors duration-100 focus-visible:outline focus-visible:outline-2'
const idle = 'text-muted-foreground hover:bg-layer hover:text-foreground focus-visible:-outline-offset-2 focus-visible:outline-ring'
// Sobre o fundo cheio do item atual, o contorno do foco usa a cor do texto: a do foco não teria contraste ali
const tone = (active) => (active ? 'bg-primary text-primary-foreground focus-visible:-outline-offset-4 focus-visible:outline-primary-foreground' : idle)
const groupActive = (group) => group.children.some((child) => child.active)
</script>

<template>
  <nav :aria-label="label ?? m.appShell.mainMenu">
    <TooltipProvider :delay-duration="0" :skip-delay-duration="0">
      <ul>
        <li v-for="item in items" :key="groupKey(item)">
          <!-- Link -->
          <Tooltip v-if="!item.children" :disabled="!collapsed">
            <TooltipTrigger as-child>
              <component :is="navigation.link" :href="item.href" :aria-current="item.active ? 'page' : undefined" :class="[row, tone(item.active)]" @click="emit('navigate')">
                <component :is="item.icon ?? LayoutDashboard" class="h-5 w-5 shrink-0" :stroke-width="1.75" aria-hidden="true" />
                <span :class="collapsed && 'sr-only'">{{ item.name }}</span>
              </component>
            </TooltipTrigger>
            <TooltipContent side="right" :side-offset="8">{{ item.name }}</TooltipContent>
          </Tooltip>

          <!-- Grupo, com o menu minimizado: o ícone abre a lista dos itens ao lado, com o nome do grupo no alto -->
          <DropdownMenu v-else-if="collapsed">
            <DropdownMenuTrigger as-child>
              <button type="button" :class="[row, tone(groupActive(item))]" :aria-label="item.name">
                <component :is="item.icon ?? LayoutDashboard" class="h-5 w-5 shrink-0" :stroke-width="1.75" aria-hidden="true" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="start" :side-offset="0" class="w-56">
              <DropdownMenuLabel>{{ item.name }}</DropdownMenuLabel>
              <DropdownMenuItem v-for="child in item.children" :key="child.name" as-child>
                <component :is="navigation.link" :href="child.href" :aria-current="child.active ? 'page' : undefined" :class="child.active && 'font-semibold text-link'" @click="emit('navigate')">
                  <component :is="child.icon" v-if="child.icon" aria-hidden="true" /> {{ child.name }}
                </component>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <!-- Grupo, com o menu aberto: abre e fecha no lugar -->
          <template v-else>
            <button
              type="button"
              :class="[row, idle, groupActive(item) && !isOpen(item) && 'relative text-foreground before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-primary']"
              :aria-expanded="isOpen(item)"
              :aria-controls="`menu-${groupKey(item)}`"
              @click="toggle(item)"
            >
              <component :is="item.icon ?? LayoutDashboard" class="h-5 w-5 shrink-0" :stroke-width="1.75" aria-hidden="true" />
              <span class="flex-1 text-left">{{ item.name }}</span>
              <ChevronDown class="h-4 w-4 shrink-0 transition-transform duration-150" :class="isOpen(item) && 'rotate-180'" aria-hidden="true" />
            </button>
            <ul v-show="isOpen(item)" :id="`menu-${groupKey(item)}`">
              <li v-for="child in item.children" :key="child.name">
                <component
                  :is="navigation.link"
                  :href="child.href"
                  :aria-current="child.active ? 'page' : undefined"
                  class="flex h-11 items-center whitespace-nowrap pl-[58px] pr-[22px] font-heading text-base font-medium transition-colors duration-100 focus-visible:outline focus-visible:outline-2"
                  :class="tone(child.active)"
                  @click="emit('navigate')"
                >
                  {{ child.name }}
                </component>
              </li>
            </ul>
          </template>
        </li>
      </ul>
    </TooltipProvider>
  </nav>
</template>
