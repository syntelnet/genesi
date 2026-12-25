<script setup>
import { useNavigation } from '../../lib/navigation.js'
import { Avatar, AvatarFallback, AvatarImage, initials } from '../../components/avatar'
import { renamed } from '../../lib/deprecate.js'

const navigation = useNavigation()

/**
 * Quem ou o quê: foto ou logo, nome e uma linha de apoio. Na primeira coluna das listas,
 * no cabeçalho de um detalhe, nas pessoas de uma organização.
 * <Identity :name="user.name" :detail="user.email" :image="user.profile_photo_url" />
 * <Identity :name="client.name" :detail="`${client.category} · ${client.city}`" :image="client.logo_url" variant="org" :href="`/clientes/${client.id}`" />
 * variant: 'person' (redonda, iniciais) ou 'org' (quadrada, logo da organização).
 * Com href, o nome é o link: é o jeito de abrir o detalhe a partir da lista.
 * grayscale: foto ou logo em preto e branco, para fotos de origens diferentes parecerem um conjunto.
 */
const props = defineProps({
  name: { type: String, required: true },
  detail: { type: String, default: '' },
  image: { type: String, default: '' },
  variant: { type: String, default: 'person', validator: (value) => ['person', 'org'].includes(value) },
  /** Descontinuado: use variant */
  kind: { type: String, default: undefined },
  href: { type: String, default: '' },
  size: { type: String, default: 'sm', validator: (value) => ['xs', 'sm', 'base'].includes(value) },
  grayscale: { type: Boolean, default: false },
})
const look = renamed(props, 'kind', 'variant', 'Identity')
</script>

<template>
  <div class="flex min-w-0 items-center gap-3">
    <Avatar :size="size" :shape="look === 'org' ? 'square' : 'circle'" :class="look === 'org' && 'border border-border bg-background'">
      <AvatarImage v-if="image" :src="image" :grayscale="grayscale" alt="" :class="look === 'org' ? 'object-contain' : 'object-cover'" />
      <AvatarFallback :class="look === 'org' && 'bg-layer text-muted-foreground'">{{ initials(name) }}</AvatarFallback>
    </Avatar>
    <div class="min-w-0">
      <component :is="navigation.link" v-if="href" :href="href" class="block truncate text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">{{ name }}</component>
      <p v-else class="truncate text-sm font-medium text-foreground">{{ name }}</p>
      <p v-if="detail || $slots.detail" class="truncate text-xs text-muted-foreground"><slot name="detail">{{ detail }}</slot></p>
    </div>
  </div>
</template>
