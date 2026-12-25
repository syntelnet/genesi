<script setup>
import { Container } from '../../components/container'
import { renamed } from '../../lib/deprecate.js'

/**
 * Abertura de uma página de site: chamada, título, explicação e ações, com imagem ao lado ou mídia ao fundo.
 *
 * <Hero eyebrow="Engenharia de software" title="Software sob medida" description="…">
 * <template #actions><Button size="lg">Fale conosco</Button></template>
 * <template #media><img src="…" alt="…" class="aspect-[4/3] w-full object-cover" /></template>
 * </Hero>
 *
 * #media: imagem ou vídeo ao lado do texto (abaixo dele no celular). #background: foto ou vídeo atrás de tudo;
 * uma película do fundo do tema cobre a mídia do lado do texto, para o texto manter o contraste. Com mídia escura
 * ao fundo, ponha a classe dark no Hero: o trecho todo vira o tema escuro, também na página clara.
 * #meta: abaixo das ações (etiquetas, indicadores). offset: começa embaixo de um SiteHeader position="fixed".
 * fill: ocupa quase a altura da tela, para a abertura com mídia ao fundo. Uma por página, com o único h1 (headingLevel muda o nível).
 */
const props = defineProps({
  title: { type: String, required: true },
  eyebrow: { type: String, default: '' },
  description: { type: String, default: '' },
  headingLevel: { type: Number, default: 1, validator: (value) => value >= 1 && value <= 6 },
  /** Descontinuado: use headingLevel */
  as: { type: String, default: undefined },
  align: { type: String, default: 'start', validator: (value) => ['start', 'center'].includes(value) },
  offset: { type: Boolean, default: false },
  fill: { type: Boolean, default: false },
  size: { type: String, default: 'default' },
})
const level = renamed(props, 'as', 'headingLevel', 'Hero', (tag) => Number(tag.slice(1)) || 1)
</script>

<template>
  <section class="relative isolate overflow-hidden bg-background text-foreground" :class="fill && 'flex min-h-[min(88svh,56rem)] items-center'">
    <template v-if="$slots.background">
      <div class="absolute inset-0 -z-20" aria-hidden="true"><slot name="background" /></div>
      <!-- Película de legibilidade: o fundo do tema cobre a mídia do lado do texto e no pé da abertura -->
      <div class="absolute inset-0 -z-10 bg-gradient-to-t from-background via-transparent to-transparent" aria-hidden="true" />
      <div
        class="absolute inset-0 -z-10 from-background"
        :class="props.align === 'center' ? 'bg-background/70' : 'bg-gradient-to-r via-background/80 to-background/10'"
        aria-hidden="true"
      />
    </template>

    <Container
      :size="size"
      class="relative w-full"
      :class="[offset ? 'pb-16 pt-32 lg:pb-24 lg:pt-40' : 'py-16 lg:py-24', $slots.media && 'grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-14']"
    >
      <div class="flex flex-col" :class="props.align === 'center' ? 'mx-auto max-w-3xl items-center text-center' : 'items-start'">
        <slot name="eyebrow">
          <p v-if="eyebrow" class="mb-4 text-sm font-medium text-link">{{ eyebrow }}</p>
        </slot>
        <component :is="`h${level}`" class="max-w-[18ch] text-balance font-heading text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">{{ title }}</component>
        <p v-if="description" class="mt-5 max-w-xl text-pretty text-lg text-muted-foreground">{{ description }}</p>
        <div v-if="$slots.actions" class="mt-8 flex w-full flex-wrap gap-3 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none" :class="props.align === 'center' && 'justify-center'">
          <slot name="actions" />
        </div>
        <div v-if="$slots.meta" class="mt-8"><slot name="meta" /></div>
      </div>
      <div v-if="$slots.media" class="min-w-0"><slot name="media" /></div>
    </Container>
  </section>
</template>
