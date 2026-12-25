<script setup>
import {
  timelineBodyVariants,
  timelineContentVariants,
  timelineInlineVariants,
  timelineItemVariants,
  timelineMarkerVariants,
  timelinePeriodVariants,
  timelineSubtitleVariants,
  timelineTagsVariants,
  timelineTitleVariants,
} from '@syntelnet/recipes'
import { useNavigation } from '../../lib/navigation.js'
import Tag from '../tag/Tag.vue'

const navigation = useNavigation()

/**
 * Acontecimentos em ordem: experiência num currículo, histórico de um pedido, marcos de um projeto.
 * <Timeline :items="jobs" label="Experiência" />
 *
 * items: [{ key, title, period?, subtitle?, place?, body?, tags?, href?, current? }]
 * body: um texto ou uma lista de parágrafos. tags: palavras curtas (tecnologias, áreas).
 * current: o que ainda está acontecendo, com a marca cheia.
 * layout: 'split' põe o período numa coluna à esquerda (a partir de md e no papel); 'stacked', acima do título.
 * size: 'md' nas telas; 'sm' na densidade de documento (currículo, relatório), com espaços menores e texto em 12 px.
 * headingLevel: nível do título de cada item, abaixo do título da seção onde a linha está.
 * Slots, todos com { item }:
 *   side: o que vai na coluna ao lado da linha (no celular, acima do título) no lugar do período, como cargo e período;
 *   meta: ao lado do título, alinhado à direita, como o local numa etiqueta;
 *   body: conteúdo próprio no lugar do texto.
 */
const props = defineProps({
  items: { type: Array, default: () => [] },
  label: { type: String, default: '' },
  layout: { type: String, default: 'split', validator: (value) => ['split', 'stacked'].includes(value) },
  headingLevel: { type: Number, default: 3, validator: (value) => [2, 3, 4, 5].includes(value) },
  size: { type: String, default: 'md', validator: (value) => ['md', 'sm'].includes(value) },
})

const paragraphs = (body) => (Array.isArray(body) ? body : body ? [body] : [])
</script>

<template>
  <ol :aria-label="label || undefined">
    <li v-for="item in items" :key="item.key ?? item.title" :class="timelineItemVariants({ layout, size })">
      <div v-if="layout === 'split'" class="hidden min-w-0 md:block print:block">
        <slot name="side" :item="item"><p v-if="item.period" :class="timelinePeriodVariants({ size })">{{ item.period }}</p></slot>
      </div>
      <!-- A linha passa pela margem do conteúdo; o espaço de baixo fica dentro dela, para não ter vão entre os itens.
           A margem de 5 px deixa a marca dentro da caixa: no papel, o que passa da margem da folha é cortado -->
      <div :class="timelineContentVariants({ size })">
        <span :class="timelineMarkerVariants({ current: Boolean(item.current) })" aria-hidden="true" />
        <div :class="timelineInlineVariants({ layout, size })">
          <slot name="side" :item="item"><p v-if="item.period" :class="timelinePeriodVariants({ size })">{{ item.period }}</p></slot>
        </div>
        <div class="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <component :is="`h${headingLevel}`" :class="timelineTitleVariants({ size })">
            <component :is="navigation.link" v-if="item.href" :href="item.href" class="underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">{{ item.title }}</component>
            <template v-else>{{ item.title }}</template>
          </component>
          <slot name="meta" :item="item" />
        </div>
        <p v-if="item.subtitle || item.place" :class="timelineSubtitleVariants({ size })">
          <span v-if="item.subtitle" class="font-medium">{{ item.subtitle }}</span>
          <span v-if="item.subtitle && item.place" class="text-muted-foreground" aria-hidden="true"> · </span>
          <span v-if="item.place" class="text-muted-foreground">{{ item.place }}</span>
        </p>
        <div v-if="$slots.body || item.body" :class="timelineBodyVariants({ size })">
          <slot name="body" :item="item">
            <p v-for="(text, index) in paragraphs(item.body)" :key="index">{{ text }}</p>
          </slot>
        </div>
        <ul v-if="item.tags?.length" :class="timelineTagsVariants({ size })">
          <li v-for="tag in item.tags" :key="tag"><Tag :size="size">{{ tag }}</Tag></li>
        </ul>
      </div>
    </li>
  </ol>
</template>
