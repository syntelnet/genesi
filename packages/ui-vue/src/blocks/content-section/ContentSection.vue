<script setup>
import { useId } from 'vue'
import { Container } from '../../components/container'
import { renamed } from '../../lib/deprecate.js'

/**
 * Parte de uma página de site, de ponta a ponta: chamada, título, explicação e o conteúdo (grade de cards,
 * números, texto com imagem, perguntas frequentes, chamada para ação).
 *
 * <ContentSection eyebrow="Como ajudamos" title="Da ideia à produção" description="…">
 * <div class="grid gap-4 md:grid-cols-3">…</div>
 * </ContentSection>
 *
 * tone: default (fundo do tema) ou layer (faixa cinza), para alternar as partes; com a classe dark, o trecho
 * vira o tema escuro. align: start (título à esquerda, ações à direita) ou center (chamada para ação).
 * split: título à esquerda e conteúdo à direita no computador, para um argumento em texto corrido.
 * #description: mais de um parágrafo no lugar de description. #actions: ao lado do título ("Ver todas"), ou embaixo dele no centro. headingLevel: o nível do título (2).
 * Telas de sistema usam Section: esta é para páginas de site, com títulos maiores e espaço generoso.
 */
const props = defineProps({
  title: { type: String, default: '' },
  eyebrow: { type: String, default: '' },
  description: { type: String, default: '' },
  tone: { type: String, default: 'default', validator: (value) => ['default', 'layer'].includes(value) },
  align: { type: String, default: 'start', validator: (value) => ['start', 'center'].includes(value) },
  split: { type: Boolean, default: false },
  as: { type: String, default: 'section' },
  headingLevel: { type: Number, default: 2, validator: (value) => value >= 1 && value <= 6 },
  /** Descontinuado: use headingLevel */
  heading: { type: String, default: undefined },
  size: { type: String, default: 'default' },
})

const level = renamed(props, 'heading', 'headingLevel', 'ContentSection', (tag) => Number(tag.slice(1)) || 2)
const id = useId()
</script>

<template>
  <component
    :is="as"
    :aria-labelledby="title ? id : undefined"
    class="py-16 text-foreground lg:py-24"
    :class="tone === 'layer' ? 'on-layer bg-layer' : 'bg-background'"
  >
    <Container :size="size" :class="split && 'lg:grid lg:grid-cols-12 lg:gap-12'">
      <header
        v-if="title"
        :class="[
          split ? 'lg:col-span-5' : props.align === 'center' ? 'mx-auto flex max-w-3xl flex-col items-center text-center' : 'flex flex-wrap items-end justify-between gap-x-8 gap-y-6',
        ]"
      >
        <div class="min-w-0" :class="!split && props.align !== 'center' && 'max-w-3xl'">
          <p v-if="eyebrow" class="mb-3 text-sm font-medium text-link">{{ eyebrow }}</p>
          <component :is="`h${level}`" :id="id" class="text-balance font-heading text-3xl font-semibold leading-tight sm:text-4xl">{{ title }}</component>
          <div v-if="$slots.description" class="mt-4 max-w-prose space-y-4 text-pretty text-lg text-muted-foreground" :class="props.align === 'center' && 'mx-auto'">
            <slot name="description" />
          </div>
          <p v-else-if="description" class="mt-4 max-w-prose text-pretty text-lg text-muted-foreground" :class="props.align === 'center' && 'mx-auto'">{{ description }}</p>
        </div>
        <div v-if="$slots.actions" class="flex flex-wrap gap-3" :class="[props.align === 'center' && 'mt-8 justify-center', split && 'mt-8']">
          <slot name="actions" />
        </div>
      </header>
      <div v-if="$slots.default" :class="[title && !split && 'mt-10 lg:mt-12', split && 'mt-8 lg:col-span-7 lg:mt-0']">
        <slot />
      </div>
    </Container>
  </component>
</template>
