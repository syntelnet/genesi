<script setup>
/**
 * Catálogo de exemplo, de uma biblioteca fictícia, feito só com o que o Genesi oferece em público: fileiras,
 * filtro por tipo e janela de detalhe; a abertura fica sempre no tema escuro. O conteúdo fica em content.js.
 * O CSS próprio desta página é zero.
 */
import { computed, ref } from 'vue'
import { usePreferredReducedMotion } from '@vueuse/core'
import { ArrowUp, ArrowUpRight, Check, Play, SearchX } from 'lucide-vue-next'
import { Button } from '@syntelnet/ui-vue/button'
import { Card } from '@syntelnet/ui-vue/card'
import { Container } from '@syntelnet/ui-vue/container'
import { Surface } from '@syntelnet/ui-vue/surface'
import { ContentSwitcher } from '@syntelnet/ui-vue/content-switcher'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@syntelnet/ui-vue/dialog'
import { SiteHeader } from '@syntelnet/ui-vue/site-header'
import { Hero } from '@syntelnet/ui-vue/hero'
import { Carousel } from '@syntelnet/ui-vue/carousel'
import { DetailList } from '@syntelnet/ui-vue/detail-list'
import { EmptyState } from '@syntelnet/ui-vue/empty-state'
import { Lightbox } from '@syntelnet/ui-vue/lightbox'
import { Tag } from '@syntelnet/ui-vue/tag'
import { brand, collections, filters, items, nav } from './content.js'

const filter = ref('all')
const rows = computed(() =>
  collections
    .filter((row) => !row.featured || filter.value === 'all')
    .map((row) => ({ ...row, items: items.filter((item) => (row.featured ? item.featured : item.type === row.type) && (filter.value === 'all' || item.type === filter.value)) }))
    .filter((row) => row.items.length),
)

// Imagem da abertura. Endereço em variável: escrito direto no template, o Vite o trataria como arquivo do projeto
const backdrop = './exemplos/noite.svg'
const reduced = usePreferredReducedMotion()

const detail = ref(null)
const open = (item, event) => {
  if (!item.detail) return
  event.preventDefault()
  zoom.value = null
  detail.value = item
}
// Imagem ampliada a partir da galeria do detalhe: o Lightbox abre por cima da janela e volta a ela ao fechar
const zoom = ref(null)
const zoomImages = computed(() => detail.value?.gallery.map((src, index) => ({ src, name: `${detail.value.title}, imagem ${index + 1}`, alt: detail.value.title })) ?? [])
const detailRows = computed(() => detail.value?.meta.map(([label, value]) => ({ key: label, label, value })) ?? [])
const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduced.value === 'reduce' ? 'auto' : 'smooth' })
</script>

<template>
  <div id="topo" class="min-h-screen bg-background text-foreground">
    <SiteHeader :items="nav" material="frosted" position="fixed" size="full" label="Seções do catálogo">
      <template #brand>
        <a href="#topo" class="flex items-center gap-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring" :aria-label="`${brand.name} ${brand.section}, início`">
          <img :src="brand.logo" alt="" width="24" height="24" class="dark:hidden" /><img :src="brand.logoWhite" alt="" width="24" height="24" class="hidden dark:block" />
          <span class="font-heading text-lg font-semibold uppercase tracking-wider">{{ brand.name }} <span class="text-link">{{ brand.section }}</span></span>
        </a>
      </template>
    </SiteHeader>

    <main>
      <Hero
        class="dark"
        fill
        offset
        size="full"
        eyebrow="Biblioteca"
        title="Modelos, guias e ferramentas para o dia a dia"
        description="Tudo o que a equipe usa para planejar, acompanhar e apresentar projetos, pronto para baixar."
      >
        <template #background>
          <img :src="backdrop" alt="" class="h-full w-full object-cover object-[70%_50%]" />
        </template>
        <template #actions>
          <Button size="lg" variant="default" @click="scrollTo('catalogo')"><Play aria-hidden="true" /> Explorar</Button>
          <Button size="lg" variant="outline" @click="scrollTo('sobre')">Saiba mais</Button>
        </template>
      </Hero>

      <!-- Filtro por tipo, de vidro, preso logo abaixo do cabeçalho enquanto o catálogo rola -->
      <Surface material="frosted" class="sticky top-16 z-30 border-b border-border">
        <Container size="full" class="py-3">
          <ContentSwitcher v-model="filter" label="Filtrar por tipo" :options="filters" size="sm" />
        </Container>
      </Surface>

      <div id="catalogo" class="scroll-mt-32 py-10">
        <EmptyState v-if="!rows.length" :icon="SearchX" title="Nada encontrado" description="Nenhum conteúdo corresponde a esse filtro.">
          <Button @click="filter = 'all'">Limpar filtro</Button>
        </EmptyState>
        <!-- O Carousel já é a região com o nome da fileira; aqui fica só a âncora do menu -->
        <div v-for="row in rows" :id="row.id" :key="row.id" class="scroll-mt-32 pb-10">
          <Carousel :label="row.title" track-class="gap-4 px-4 pb-1 scroll-px-4 sm:px-6 sm:scroll-px-6 lg:px-8 lg:scroll-px-8">
            <template #header>
              <h2 class="pl-4 font-heading text-2xl font-semibold sm:pl-6 lg:pl-8">{{ row.title }}</h2>
            </template>
            <Card
              v-for="item in row.items"
              :key="item.id"
              :href="item.url"
              class="group flex w-72 flex-col overflow-hidden sm:w-80"
              @click="open(item, $event)"
            >
              <div class="relative aspect-video overflow-hidden bg-layer">
                <img :src="item.cover" alt="" loading="lazy" width="640" height="360" class="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]" />
                <Tag v-if="item.badge" tone="brand" class="absolute right-2 top-2">{{ item.badge }}</Tag>
              </div>
              <div class="flex flex-1 flex-col p-4">
                <Tag class="self-start">{{ item.typeLabel }}</Tag>
                <h3 class="mt-3 font-semibold leading-snug">{{ item.title }}</h3>
                <p class="mt-1.5 line-clamp-3 flex-1 text-sm text-muted-foreground">{{ item.description }}</p>
                <span class="mt-4 inline-flex items-center gap-1 text-sm font-semibold">
                  {{ item.detail ? 'Ver detalhes' : 'Abrir' }}<ArrowUpRight v-if="!item.detail" class="size-4" aria-hidden="true" />
                </span>
              </div>
            </Card>
          </Carousel>
        </div>
      </div>
    </main>

    <footer id="sobre" class="border-t border-border">
      <Container size="full" class="flex flex-col gap-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p class="flex flex-wrap items-center gap-2.5">
          <img :src="brand.logo" alt="" width="18" height="18" class="dark:hidden" /><img :src="brand.logoWhite" alt="" width="18" height="18" class="hidden dark:block" />
          {{ brand.name }} {{ brand.section }} © 2026, modelos e ferramentas para equipes.
          <a href="#site" class="text-foreground underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">Site da {{ brand.name }}</a>
        </p>
        <Button variant="ghost" size="sm" class="self-start sm:self-auto" @click="scrollTo('topo')">Voltar ao topo <ArrowUp aria-hidden="true" /></Button>
      </Container>
    </footer>

    <Dialog :open="!!detail" @update:open="(value) => !value && (detail = null)">
      <DialogContent v-if="detail" size="lg" class="max-w-5xl gap-0 p-0 md:grid-cols-[minmax(0,1.35fr)_minmax(16rem,22rem)]">
        <!-- Galeria: uma imagem por vez, com contador; clicar amplia. No celular, os controles saem do canto do X -->
        <div class="min-w-0 bg-layer p-4 pr-16 md:pr-4">
          <Carousel :label="`Imagens de ${detail.title}`" counter track-class="gap-4">
            <button
              v-for="(src, index) in detail.gallery"
              :key="src"
              type="button"
              class="flex w-full cursor-zoom-in items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              :aria-label="`Ampliar a imagem ${index + 1} de ${detail.gallery.length}`"
              @click="zoom = index"
            >
              <img :src="src" :alt="detail.title" class="h-[40vh] w-full object-contain md:h-[60vh]" />
            </button>
          </Carousel>
        </div>
        <div class="flex flex-col gap-4 border-t border-border p-6 md:border-l md:border-t-0">
          <div class="pr-8">
            <Tag>{{ detail.typeLabel }}</Tag>
            <DialogTitle class="mt-3 font-heading text-2xl font-semibold leading-tight">{{ detail.title }}</DialogTitle>
          </div>
          <DialogDescription class="space-y-3 text-sm text-muted-foreground">
            <span v-for="paragraph in detail.body" :key="paragraph" class="block">{{ paragraph }}</span>
          </DialogDescription>
          <ul v-if="detail.highlights" class="space-y-2 text-sm">
            <li v-for="text in detail.highlights" :key="text" class="flex gap-2"><Check class="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />{{ text }}</li>
          </ul>
          <DetailList :items="detailRows" rows />
          <Button as="a" :href="detail.url" target="_blank" rel="noopener noreferrer" class="mt-auto self-start">{{ detail.cta }} <ArrowUpRight aria-hidden="true" /></Button>
        </div>
      </DialogContent>
    </Dialog>
    <Lightbox v-model:index="zoom" :images="zoomImages" />
  </div>
</template>
