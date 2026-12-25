<script setup>
import { renamed } from '../../lib/deprecate.js'

/**
 * Abertura da tela, logo abaixo do cabeçalho. O título e o caminho (breadcrumb)
 * ficam no cabeçalho (<AppLayout title="..." :breadcrumbs="[...]">); aqui vão
 * a explicação, as etiquetas e as ações.
 *
 *   <PageHeader description="...">
 *     <template #meta><StatusIndicator status="success">Ativa</StatusIndicator></template>
 *     <template #actions><Button>Editar</Button></template>
 *   </PageHeader>
 *
 * Uma única ação principal (Button padrão) por tela; as outras em outline ou ghost.
 * :divider="false": sem a linha de baixo, quando o que vem logo depois já tem moldura (a faixa de resumo do
 * detalhe). plain é o nome antigo.
 */
const props = defineProps({
  description: { type: String, default: '' },
  divider: { type: Boolean, default: true },
  /** Descontinuado: use :divider="false" */
  plain: { type: Boolean, default: undefined },
})
const ruled = renamed(props, 'plain', 'divider', 'PageHeader', (plain) => !plain)
</script>

<template>
  <div class="flex flex-wrap items-end justify-between gap-x-8 gap-y-4" :class="ruled && 'border-b border-border pb-6'">
    <div class="min-w-0 flex-[1_1_20rem]">
      <div v-if="$slots.meta" class="mb-2 flex flex-wrap items-center gap-2"><slot name="meta" /></div>
      <p v-if="description" class="max-w-prose text-sm text-muted-foreground">{{ description }}</p>
      <slot />
    </div>
    <div v-if="$slots.actions" class="flex w-full flex-wrap gap-2 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none">
      <slot name="actions" />
    </div>
  </div>
</template>
