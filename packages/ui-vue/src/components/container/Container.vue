<script setup>
import { cn } from '../../lib/utils.js'
import { containerVariants } from '@syntelnet/recipes'

/**
 * Largura máxima e margem lateral das páginas de site (institucional, vitrine, catálogo, artigo): o conteúdo
 * fica centrado, com a mesma margem em todas as partes da página.
 *
 *   <Container>…</Container>                 até 1280 px
 *   <Container size="narrow">…</Container>   até 768 px, para texto corrido
 *
 * size: narrow (texto), default, wide (até 1536 px, para catálogos largos) ou full (só a margem lateral).
 * Telas de sistema usam a largura do layout do app: o Container é para páginas de site.
 */
const props = defineProps({
  as: { type: String, default: 'div' },
  size: { type: String, default: 'default', validator: (value) => ['narrow', 'default', 'wide', 'full'].includes(value) },
  class: { type: null, required: false },
})

</script>

<template>
  <component :is="as" :class="cn(containerVariants({ size }), props.class)">
    <slot />
  </component>
</template>
