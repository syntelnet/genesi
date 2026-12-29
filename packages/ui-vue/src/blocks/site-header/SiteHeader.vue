<script setup>
import { computed, nextTick, ref, useId, watch } from 'vue'
import { useMediaQuery, useWindowScroll } from '@vueuse/core'
import { Menu, X } from 'lucide-vue-next'
import { Button } from '../../components/button'
import { Container } from '../../components/container'
import { useNavigation } from '../../lib/navigation.js'
import { message } from '../../lib/messages.js'

const navigation = useNavigation()

/**
 * Cabeçalho de site (institucional, vitrine, catálogo): marca, navegação principal e ações. No computador, os links
 * ficam na barra; abaixo de 1024 px, num painel que o botão de menu abre logo abaixo da barra.
 *
 * <SiteHeader :items="links" material="frosted" position="fixed">
 * <template #brand><a href="/" aria-label="Início"><img src="/logo.svg" alt="" /></a></template>
 * <template #actions><Button size="sm">Fale conosco</Button></template>
 * </SiteHeader>
 *
 * items: [{ label, href, current }]. O atual leva aria-current e a linha embaixo, como as abas.
 * material: solid (fundo do tema) ou frosted (vidro fosco: a página passa por trás, desfocada; o texto segue nítido).
 * position: sticky (padrão), fixed (sobre a abertura da página: o Hero com offset reserva a altura) ou static.
 * A linha de baixo aparece quando a página rola (data-scrolled) ou com bordered, separando a barra do conteúdo; no vidro,
 * fica sempre.
 * As ações vão na barra a partir de 640 px; abaixo disso, no fim do painel do menu, em toda a largura.
 * #top: faixa estreita acima da navegação (contato, idioma, aviso curto), na mesma superfície; só a partir de
 * 1024 px, como os links. O que ela traz e precisa existir no celular vai também no painel do menu (#panel).
 * #panel: conteúdo extra no fim do painel do menu, abaixo dos links.
 * Telas de sistema usam o cabeçalho do layout do app: este é para páginas de site.
 */
const props = defineProps({
  items: { type: Array, required: true },
  label: { type: String, default: message('siteHeader.label') },
  material: { type: String, default: 'solid', validator: (value) => ['solid', 'frosted'].includes(value) },
  position: { type: String, default: 'sticky', validator: (value) => ['sticky', 'fixed', 'static'].includes(value) },
  size: { type: String, default: 'default' },
  bordered: { type: Boolean, default: false },
  // Fundo da marca (gradiente, textura) na barra e no painel do menu
  surfaceClass: { type: String, default: '' },
  // Quantos pixels de rolagem até a linha de baixo aparecer
  threshold: { type: Number, default: 8 },
  openLabel: { type: String, default: message('siteHeader.open') },
  closeLabel: { type: String, default: message('siteHeader.close') },
})

const open = ref(false)
const toggle = ref(null)
const panelId = useId()
const { y } = useWindowScroll()
const scrolled = computed(() => y.value > props.threshold)
const desktop = useMediaQuery('(min-width: 1024px)')
watch(desktop, (now) => { if (now) open.value = false })

const surface = computed(() => [props.material === 'frosted' ? 'material-frosted' : 'bg-background', props.surfaceClass])
// No vidro, a linha fica sempre: é a borda da placa, com a página passando por trás desde o alto
const line = computed(() => props.bordered || props.material === 'frosted' || scrolled.value || open.value)
const positions = { sticky: 'sticky top-0', fixed: 'fixed inset-x-0 top-0', static: 'relative' }

// Âncora na própria página e endereço de outro site são links comuns; o resto passa pelo link do app
const plain = (href) => href.startsWith('#') || /^(https?:|mailto:|tel:)/.test(href)
const linkOf = (item) => (plain(item.href) ? 'a' : navigation.link)

function close({ focus = false } = {}) {
  open.value = false
  if (focus) nextTick(() => toggle.value?.$el?.focus())
}
const onKeydown = (event) => {
  if (event.key === 'Escape' && open.value) close({ focus: true })
}
</script>

<template>
  <header
    :class="[positions[position], 'z-40 w-full text-foreground print:!static']"
    :data-scrolled="scrolled || undefined"
    :data-material="material"
    @keydown="onKeydown"
  >
    <div :class="[surface, 'border-b transition-colors duration-200', line ? 'border-border' : 'border-transparent']">
      <div v-if="$slots.top" class="hidden border-b border-border lg:block" data-top>
        <Container :size="size" class="flex h-9 items-center justify-between gap-6 text-xs text-muted-foreground"><slot name="top" /></Container>
      </div>
      <Container :size="size" class="flex h-16 items-center gap-4 xl:gap-8">
        <div class="flex shrink-0 items-center"><slot name="brand" /></div>

        <nav :aria-label="label" class="hidden h-full min-w-0 flex-1 lg:block print:!hidden">
          <ul class="flex h-full items-stretch">
            <li v-for="item in items" :key="item.href" class="flex">
              <component
                :is="linkOf(item)"
                :href="item.href"
                :aria-current="item.current ? 'page' : undefined"
                class="inline-flex items-center whitespace-nowrap border-b-2 px-2 pt-0.5 xl:px-3 text-sm transition-colors duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                :class="item.current ? 'border-link font-semibold text-foreground' : 'border-transparent text-muted-foreground hover:border-border-strong hover:text-foreground'"
              >
                {{ item.label }}
              </component>
            </li>
          </ul>
        </nav>

        <div class="ml-auto flex shrink-0 items-center gap-2 print:!hidden">
          <div v-if="$slots.actions" class="hidden items-center gap-2 sm:flex"><slot name="actions" /></div>
          <Button
            ref="toggle"
            variant="ghost"
            icon-only
            class="lg:hidden"
            :aria-expanded="open"
            :aria-controls="panelId"
            :aria-label="open ? closeLabel : openLabel"
            @click="open = !open"
          >
            <X v-if="open" aria-hidden="true" />
            <Menu v-else aria-hidden="true" />
          </Button>
        </div>
      </Container>
    </div>

    <div v-show="open" :id="panelId" :class="[surface, 'border-b border-border lg:hidden print:!hidden']" data-panel>
      <Container :size="size" class="max-h-[calc(100dvh-4rem)] overflow-y-auto py-3">
        <nav :aria-label="label">
          <ul class="flex flex-col">
            <li v-for="item in items" :key="item.href">
              <component
                :is="linkOf(item)"
                :href="item.href"
                :aria-current="item.current ? 'page' : undefined"
                class="flex min-h-12 items-center border-l-2 px-3 text-base transition-colors duration-100 hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                :class="item.current ? 'border-link font-semibold text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'"
                @click="close()"
              >
                {{ item.label }}
              </component>
            </li>
          </ul>
        </nav>
        <div v-if="$slots.actions" class="mt-3 flex flex-col gap-2 pb-1 sm:hidden [&>*]:w-full"><slot name="actions" /></div>
        <div v-if="$slots.panel" class="mt-3 border-t border-border pt-3"><slot name="panel" /></div>
      </Container>
    </div>
  </header>
</template>
