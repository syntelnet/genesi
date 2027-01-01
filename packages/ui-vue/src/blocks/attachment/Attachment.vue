<script setup>
import { computed } from 'vue'
import { FileArchive, FileText, Paperclip } from 'lucide-vue-next'
import { formatBytes } from '../../lib/utils'
import { attachmentThumbnailVariants } from '@syntelnet/recipes'
import { renamed } from '../../lib/deprecate.js'
import { useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Um anexo: imagem com miniatura, que amplia no Lightbox (evento preview); outro arquivo com o ícone
 * do tipo, que abre em nova aba. O item inteiro é um só botão ou link.
 * <Attachment v-bind="attachment" detail="Ana Lima, 21/12/2026" @preview="open(attachment)" />
 * name, type ('PNG', 'PDF'), size (bytes), url, image: como o servidor descreve o anexo.
 * thumbnailSize: sm (40 px, para listas) ou lg (miniatura grande, para o anexo dentro da mensagem).
 * size é o tamanho do arquivo em bytes, como o servidor manda: por isso a miniatura tem o próprio nome.
 */
const props = defineProps({
  name: { type: String, required: true },
  url: { type: String, required: true },
  type: { type: String, default: '' },
  size: { type: Number, default: null },
  image: { type: Boolean, default: false },
  detail: { type: String, default: '' },
  thumbnailSize: { type: String, default: 'sm', validator: (value) => ['sm', 'lg'].includes(value) },
  /** Descontinuado: use thumbnail-size="lg" */
  large: { type: Boolean, default: undefined },
})
const emit = defineEmits(['preview'])

const ICONS = { PDF: FileText, DOC: FileText, DOCX: FileText, ZIP: FileArchive, RAR: FileArchive }
const icon = computed(() => ICONS[props.type] ?? Paperclip)
const meta = computed(() => [props.type, formatBytes(props.size, m.locale)].filter(Boolean).join(' · '))
const thumbnail = renamed(props, 'large', 'thumbnailSize', 'Attachment', (large) => (large ? 'lg' : 'sm'))
</script>

<template>
  <component
    :is="image ? 'button' : 'a'"
    v-bind="image ? { type: 'button' } : { href: url, target: '_blank', rel: 'noopener' }"
    class="group flex w-full min-w-0 items-center gap-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    @click="image && emit('preview')"
  >
    <span :class="attachmentThumbnailVariants({ thumbnailSize: thumbnail })">
      <img v-if="image" :src="url" alt="" loading="lazy" class="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105" />
      <component :is="icon" v-else class="h-5 w-5 text-muted-foreground" aria-hidden="true" />
    </span>
    <span class="min-w-0">
      <span class="block break-words text-sm text-link group-hover:underline">{{ name }}</span>
      <span v-if="meta || detail" class="block text-xs text-muted-foreground">
        {{ meta }}<template v-if="meta && detail"> · </template>{{ detail }}
      </span>
      <span class="sr-only">{{ image ? m.attachment.preview : m.attachment.newTab }}</span>
    </span>
  </component>
</template>
