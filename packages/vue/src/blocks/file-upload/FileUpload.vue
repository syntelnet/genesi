<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useAttrs, watch } from 'vue'
import { CircleAlert, FileText, Upload, X } from '@lucide/vue'
import Lightbox from '../lightbox/Lightbox.vue'
import { formatBytes } from '@genesi/core/utils'
import { useMessages } from '../../lib/messages.js'

/**
 * Envio de arquivo: arrastar e soltar ou escolher. Confere tipo e tamanho antes
 * de enviar, mostra prévia de imagem e, se o envio informar, o progresso.
 *
 * <FormField label="Logotipo" v-slot="{ field }">
 * <FileUpload v-bind="field" v-model="form.logo" accept="image/png,image/jpeg"
 * accept-label="PNG ou JPG" :max-size="2" :current="profile.logo_url" :progress="form.progress?.percentage" />
 * </FormField>
 *
 * v-model: File (ou File[] com multiple); null quando vazio.
 * current: o que já está salvo (url ou { name, url }), mostrado até ser trocado.
 * removable: o que está salvo pode ser tirado sem pôr outro; emite removeCurrent (@remove-current no template; a tela esconde o atual e avisa o servidor).
 * Arquivo único: com um escolhido ou já salvo, a área de arrastar dá lugar à linha dele, com Trocar
 * (e Remover); arrastar um arquivo sobre a linha também troca.
 * Os atributos (id, aria-*) vão para o campo nativo, que é quem recebe o foco.
 *
 * Imagem (a escolhida e a salva) amplia no Lightbox ao clicar na miniatura ou no nome, sem sair do formulário.
 *
 * Imagem única com formato certo (capa, destaque, logotipo): ratio="16/5" mostra a prévia grande nessa
 * proporção, para ver o corte antes de salvar; recommended="1920 × 600 px" entra na dica.
 */
defineOptions({ inheritAttrs: false })
const m = useMessages()

const props = defineProps({
  modelValue: { type: [Object, Array], default: null },
  multiple: { type: Boolean, default: false },
  accept: { type: String, default: '' },
  acceptLabel: { type: String, default: '' },
  maxSize: { type: Number, default: 5 }, // MB
  maxFiles: { type: Number, default: 10 },
  current: { type: [String, Object, Array], default: null },
  progress: { type: Number, default: null },
  ratio: { type: String, default: '' }, // largura/altura, como no CSS aspect-ratio: '16/9', '1/1'
  recommended: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  removable: { type: Boolean, default: false },
  class: { type: null, default: '' },
})
const emit = defineEmits(['update:modelValue', 'removeCurrent'])
const attrs = useAttrs()

const input = ref(null)
const over = ref(false)
const problem = ref('')

const files = computed(() => (props.multiple ? props.modelValue ?? [] : props.modelValue ? [props.modelValue] : []))
const currentFiles = computed(() => {
  const list = Array.isArray(props.current) ? props.current : props.current ? [props.current] : []
  return list.map((item) => (typeof item === 'string' ? { url: item, name: decodeURIComponent(item.split('/').pop().split('?')[0]) } : item))
})
const showCurrent = computed(() => !files.value.length && currentFiles.value.length > 0)

// Prévias de imagem, liberadas quando o arquivo sai
const previews = new Map()
const preview = (file) => {
  if (!file.type?.startsWith('image/')) return null
  if (!previews.has(file)) previews.set(file, URL.createObjectURL(file))
  return previews.get(file)
}
watch(files, (list) => {
  for (const [file, url] of previews) {
    if (!list.includes(file)) {
      URL.revokeObjectURL(url)
      previews.delete(file)
    }
  }
})
onBeforeUnmount(() => previews.forEach((url) => URL.revokeObjectURL(url)))

const size = (bytes) => formatBytes(bytes, m.locale)
// Pelo nome ou pelo endereço sem a assinatura (?X-Amz-…), que o armazenamento acrescenta ao link temporário
const IMAGE = /\.(png|jpe?g|gif|webp|svg|avif)$/i
const isImage = (item) => [item.name, item.url?.split('?')[0]].some((value) => value && IMAGE.test(value))

// Ampliar: as imagens da lista (escolhidas e salvas), na ordem em que aparecem
const viewing = ref(null)
const gallery = computed(() => [
  ...files.value.filter((file) => preview(file)).map((file) => ({
    key: file,
    src: preview(file),
    name: file.name,
    details: [{ key: 'state', label: m.fileUpload.state, value: m.fileUpload.ready }, { key: 'size', label: m.fileUpload.size, value: size(file.size) }],
  })),
  ...(showCurrent.value ? currentFiles.value.filter(isImage) : []).map((item) => ({
    key: item.url,
    src: item.url,
    name: item.name,
    details: [{ key: 'state', label: m.fileUpload.state, value: m.fileUpload.current }, ...(item.size ? [{ key: 'size', label: m.fileUpload.size, value: size(item.size) }] : [])],
  })),
])
const view = (key) => (viewing.value = gallery.value.findIndex((image) => image.key === key))

const accepted = (file) => {
  if (!props.accept) return true
  const name = file.name.toLowerCase()
  return props.accept.split(',').map((rule) => rule.trim().toLowerCase()).some((rule) =>
    rule.startsWith('.') ? name.endsWith(rule) : rule.endsWith('/*') ? file.type.startsWith(rule.slice(0, -1)) : file.type === rule,
  )
}

const hint = computed(() => {
  const parts = [
    props.acceptLabel,
    m.fileUpload.upTo(props.maxSize.toLocaleString(m.locale), props.multiple),
    props.recommended && `ideal ${props.recommended}`,
  ].filter(Boolean)
  return parts.join(', ')
})

const take = (list) => {
  problem.value = ''
  const incoming = [...list]
  if (!incoming.length) return
  const refused = incoming.find((file) => !accepted(file))
  if (refused) {
    problem.value = m.fileUpload.refused(refused.name, props.acceptLabel)
    return
  }
  const big = incoming.find((file) => file.size > props.maxSize * 1024 * 1024)
  if (big) {
    problem.value = m.fileUpload.tooBig(big.name, size(big.size), props.maxSize.toLocaleString(m.locale))
    return
  }
  if (!props.multiple) {
    emit('update:modelValue', incoming[0])
    return
  }
  const next = [...files.value, ...incoming]
  if (next.length > props.maxFiles) problem.value = m.fileUpload.tooMany(props.maxFiles)
  emit('update:modelValue', next.slice(0, props.maxFiles))
}

const onChange = (event) => {
  take(event.target.files)
  event.target.value = '' // escolher o mesmo arquivo de novo também conta
}
const onDrop = (event) => {
  over.value = false
  if (!props.disabled) take(event.dataTransfer?.files ?? [])
}
const remove = (file) => {
  problem.value = ''
  emit('update:modelValue', props.multiple ? files.value.filter((f) => f !== file) : null)
  nextTick(() => input.value?.focus())
}

const invalid = computed(() => !!problem.value || attrs['aria-invalid'] === 'true')
const describedBy = computed(() => [attrs['aria-describedby'], `${attrs.id ?? 'upload'}-hint`].filter(Boolean).join(' '))
const uploading = computed(() => props.progress !== null && props.progress !== undefined)
// Arquivo único: com um escolhido ou um salvo, a área some; troca-se pelo Trocar ou arrastando sobre a linha
const showZone = computed(() => props.multiple || (!files.value.length && !showCurrent.value))

// Prévia grande na proporção pedida: o arquivo novo ou, sem ele, o que já está salvo
const framed = computed(() => !!props.ratio && !props.multiple)
const frameSrc = computed(() => {
  if (!framed.value) return null
  if (files.value[0]) return preview(files.value[0])
  const saved = showCurrent.value && currentFiles.value[0]
  return saved && isImage(saved) ? saved.url : null
})
</script>

<template>
  <div class="min-w-0 space-y-2" :class="props.class">
    <label
      v-show="showZone"
      class="relative flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed px-4 py-6 text-center transition-colors duration-100 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring"
      :class="[
        over ? 'border-primary bg-accent' : invalid ? 'border-error bg-field' : 'border-border-strong bg-field hover:bg-layer-hover',
        disabled && 'pointer-events-none opacity-50',
      ]"
      @dragenter.prevent="over = true"
      @dragover.prevent="over = true"
      @dragleave.prevent="over = false"
      @drop.prevent="onDrop"
    >
      <input
        ref="input"
        v-bind="attrs"
        type="file"
        class="sr-only"
        :accept="accept || undefined"
        :multiple="multiple"
        :disabled="disabled"
        :aria-invalid="invalid ? 'true' : undefined"
        :aria-describedby="describedBy"
        @change="onChange"
      />
      <Upload class="h-6 w-6 text-muted-foreground" aria-hidden="true" />
      <span class="text-sm">
        <span class="font-medium text-link underline-offset-4 hover:underline">{{ m.fileUpload.choose(multiple) }}</span>
        <span class="text-muted-foreground">{{ m.fileUpload.drop(multiple) }}</span>
      </span>
      <span :id="`${attrs.id ?? 'upload'}-hint`" class="text-xs text-muted-foreground">{{ hint }}</span>
    </label>

    <p v-if="problem" class="flex items-start gap-1.5 text-xs text-error" role="alert">
      <CircleAlert class="h-4 w-4 shrink-0" aria-hidden="true" /> {{ problem }}
    </p>

    <button
      v-if="frameSrc"
      type="button"
      class="block w-full cursor-zoom-in overflow-hidden border border-border bg-layer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      :style="{ aspectRatio: ratio }"
      :aria-label="m.fileUpload.enlarge"
      @click="view(files[0] ?? currentFiles[0]?.url)"
    >
      <img :src="frameSrc" :alt="m.fileUpload.previewAlt" class="h-full w-full object-contain" />
    </button>

    <ul
      v-if="files.length || showCurrent"
      class="divide-y divide-border border transition-colors duration-100"
      :class="over && !showZone ? 'border-primary bg-accent' : 'border-border'"
      :aria-label="multiple ? m.fileUpload.chosen : undefined"
      @dragenter.prevent="!showZone && !disabled && (over = true)"
      @dragover.prevent="!showZone && !disabled && (over = true)"
      @dragleave.prevent="over = false"
      @drop.prevent="!showZone && onDrop($event)"
    >
      <li v-for="file in files" :key="`${file.name}-${file.size}-${file.lastModified}`" class="flex items-center gap-3 bg-card p-2 pr-1">
        <button
          v-if="preview(file) && !framed"
          type="button"
          class="shrink-0 cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
          :aria-label="m.fileUpload.enlargeOf(file.name)"
          @click="view(file)"
        >
          <img :src="preview(file)" alt="" class="h-12 w-12 bg-layer object-cover" />
        </button>
        <span v-else-if="!framed" class="flex h-12 w-12 shrink-0 items-center justify-center bg-layer"><FileText class="h-5 w-5 text-muted-foreground" aria-hidden="true" /></span>
        <span class="min-w-0 flex-1" :class="framed && 'pl-1'">
          <span class="block truncate text-sm">{{ file.name }}</span>
          <span class="block text-xs text-muted-foreground">{{ size(file.size) }}<template v-if="!uploading"> · {{ m.fileUpload.readyToSend }}</template></span>
          <span v-if="uploading" class="mt-1.5 block h-1 w-full bg-layer-accent" role="progressbar" :aria-valuenow="progress" aria-valuemin="0" aria-valuemax="100" :aria-label="m.fileUpload.uploading(file.name)">
            <span class="block h-full bg-primary transition-[width] duration-200" :style="{ width: `${progress}%` }" />
          </span>
        </span>
        <button
          type="button"
          class="inline-flex h-10 w-10 shrink-0 items-center justify-center text-muted-foreground hover:bg-layer-hover hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
          :disabled="disabled || uploading"
          :aria-label="m.common.remove(file.name)"
          @click="remove(file)"
        >
          <X class="h-4 w-4" aria-hidden="true" />
        </button>
      </li>
      <template v-if="showCurrent">
        <li v-for="item in currentFiles" :key="item.url" class="flex items-center gap-3 bg-card p-2 pr-1">
          <button
            v-if="isImage(item) && !framed"
            type="button"
            class="shrink-0 cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
            tabindex="-1"
            aria-hidden="true"
            @click="view(item.url)"
          >
            <img :src="item.url" alt="" class="h-12 w-12 bg-layer object-cover" />
          </button>
          <span v-else-if="!framed" class="flex h-12 w-12 shrink-0 items-center justify-center bg-layer"><FileText class="h-5 w-5 text-muted-foreground" aria-hidden="true" /></span>
          <span class="min-w-0 flex-1" :class="framed && 'pl-1'">
            <!-- Imagem amplia aqui mesmo; outro arquivo abre numa aba nova -->
            <button
              v-if="isImage(item)"
              type="button"
              class="block max-w-full truncate text-left text-sm text-link underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
              :aria-label="m.fileUpload.enlargeOf(item.name)"
              @click="view(item.url)"
            >
              {{ item.name }}
            </button>
            <a v-else :href="item.url" target="_blank" rel="noopener noreferrer" class="block truncate text-sm text-link underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">{{ item.name }}</a>
            <span class="block text-xs text-muted-foreground">{{ m.fileUpload.current }}<template v-if="item.size"> · {{ size(item.size) }}</template></span>
          </span>
          <button
            v-if="!multiple"
            type="button"
            class="h-10 shrink-0 px-3 text-sm text-link hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
            :disabled="disabled"
            @click="input?.click()"
          >
            {{ m.fileUpload.replace }}
          </button>
          <button
            v-if="removable && !multiple"
            type="button"
            class="h-10 shrink-0 px-3 text-sm text-link hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
            :disabled="disabled"
            @click="emit('removeCurrent')"
          >
            {{ m.fileUpload.remove }}
          </button>
        </li>
      </template>
    </ul>

    <Lightbox v-if="gallery.length" v-model:index="viewing" :images="gallery" />
  </div>
</template>
