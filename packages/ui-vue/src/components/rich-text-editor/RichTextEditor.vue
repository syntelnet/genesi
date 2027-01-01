<script setup>
import { computed, onBeforeUnmount, useAttrs, watch } from 'vue'
import { EditorContent, Extension, useEditor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import { Placeholder } from '@tiptap/extensions'
import { Bold, Heading2, Heading3, Italic, Link as LinkIcon, List, ListOrdered, Quote, Redo, Strikethrough, Undo, Unlink } from 'lucide-vue-next'
import { useDarkClass } from '../../experimental/identity.js'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages.js'

/**
 * Texto com formatação simples (negrito, títulos, listas, links): respostas de perguntas frequentes, avisos.
 * Guarda HTML; limpe no servidor antes de salvar (com um sanitizador de HTML) e mostre com Prose.
 *
 * <FormField label="Resposta" :error="form.errors.answer" v-slot="{ field }">
 * <RichTextEditor v-bind="field" v-model="form.answer" aria-label="Resposta" />
 * </FormField>
 *
 * basic: só negrito, itálico, listas e link, para mensagens. Sem títulos, citação,
 * tachado nem sublinhado, também pelos atalhos de teclado: o que a barra não mostra, o texto não ganha.
 * submitShortcut: Ctrl + Enter (e ⌘ + Enter no Mac) emite submit, no lugar da quebra de linha.
 * id, aria-label, aria-labelledby, aria-invalid e aria-describedby vão para a área de texto; focus() põe o cursor no fim.
 */
defineOptions({ inheritAttrs: false })
const m = useMessages()
const dark = useDarkClass('dark:bg-layer-hover', 'bg-layer-hover')
const model = defineModel({ type: String, default: '' })
const props = defineProps({
  basic: { type: Boolean, default: false },
  placeholder: { type: String, default: '' },
  minHeight: { type: String, default: '10rem' },
  disabled: { type: Boolean, default: false },
  submitShortcut: { type: Boolean, default: false },
})
const emit = defineEmits(['submit'])
const attrs = useAttrs()

// O que o FormField entrega vai para a área editável, que é o campo de verdade
const fieldAttrs = computed(() => ({
  role: 'textbox',
  'aria-multiline': 'true',
  // Desabilitado (enviando, sem permissão): o leitor de tela diz, e o texto esmaecido não conta como contraste
  ...(props.disabled ? { 'aria-disabled': 'true' } : {}),
  // Só esperando (aria-busy), não aceita texto mas fica com o foco
  ...(props.disabled && !attrs['aria-busy'] ? {} : { tabindex: '0' }),
  ...Object.fromEntries(Object.entries(attrs).filter(([key, value]) => (key === 'id' || key.startsWith('aria-')) && value != null)),
}))

// O StarterKit 3 já traz link e sublinhado
const link = { openOnClick: false, autolink: true }
const BASIC_OFF = { heading: false, blockquote: false, code: false, codeBlock: false, horizontalRule: false, strike: false, underline: false }

const editor = useEditor({
  content: model.value,
  editable: !props.disabled,
  extensions: [
    StarterKit.configure(props.basic ? { ...BASIC_OFF, link } : { link }),
    ...(props.placeholder ? [Placeholder.configure({ placeholder: props.placeholder })] : []),
    ...(props.submitShortcut
      ? [Extension.create({ name: 'submitShortcut', priority: 1000, addKeyboardShortcuts: () => Object.fromEntries(['Mod-Enter', 'Ctrl-Enter', 'Meta-Enter'].map((key) => [key, () => (emit('submit'), true)])) })]
      : []),
  ],
  editorProps: { attributes: fieldAttrs.value },
  onUpdate: ({ editor }) => (model.value = editor.isEmpty ? '' : editor.getHTML()),
})

watch(fieldAttrs, (attributes) => editor.value?.setOptions({ editorProps: { attributes } }))
watch(model, (value) => {
  if (editor.value && value !== editor.value.getHTML() && !(value === '' && editor.value.isEmpty)) {
    editor.value.commands.setContent(value || '', false)
  }
})
watch(() => props.disabled, (disabled) => {
  editor.value?.setEditable(!disabled)
  // Quem esperou aqui dentro volta a escrever de onde estava
  if (!disabled && editor.value?.view.dom === document.activeElement) editor.value.view.focus()
})
onBeforeUnmount(() => editor.value?.destroy())
defineExpose({ focus: () => editor.value?.commands.focus('end') })

// O foco vem antes do comando. No Safari, focar no meio dele muda o texto (o parágrafo depois da última lista), e o comando se perde
const command = () => {
  editor.value.view.focus()
  return editor.value.chain().focus()
}
const setLink = () => {
  const current = editor.value.getAttributes('link').href
  const url = window.prompt(m.richText.linkPrompt, current || 'https://')
  if (url === null) return
  const chain = command().extendMarkRange('link')
  if (url.trim() === '') chain.unsetLink().run()
  else chain.setLink({ href: url.trim() }).run()
}

// Grupos da barra, na ordem em que aparecem; na básica, sem tachado, títulos e citação
const allGroups = [
  [
    { key: 'bold', icon: Bold, active: 'bold', run: (c) => c.toggleBold() },
    { key: 'italic', icon: Italic, active: 'italic', run: (c) => c.toggleItalic() },
    { key: 'strike', icon: Strikethrough, active: 'strike', run: (c) => c.toggleStrike() },
  ],
  [
    { key: 'heading', icon: Heading2, active: ['heading', { level: 2 }], run: (c) => c.toggleHeading({ level: 2 }) },
    { key: 'subheading', icon: Heading3, active: ['heading', { level: 3 }], run: (c) => c.toggleHeading({ level: 3 }) },
  ],
  [
    { key: 'bulletList', icon: List, active: 'bulletList', run: (c) => c.toggleBulletList() },
    { key: 'orderedList', icon: ListOrdered, active: 'orderedList', run: (c) => c.toggleOrderedList() },
    { key: 'quote', icon: Quote, active: 'blockquote', run: (c) => c.toggleBlockquote() },
  ],
  [
    { key: 'link', icon: LinkIcon, active: 'link', onClick: setLink },
    { key: 'unlink', icon: Unlink, enabled: (e) => e.isActive('link'), run: (c) => c.unsetLink() },
  ],
  [
    { key: 'undo', icon: Undo, enabled: (e) => e.can().undo(), run: (c) => c.undo() },
    { key: 'redo', icon: Redo, enabled: (e) => e.can().redo(), run: (c) => c.redo() },
  ],
]
// Remover link sai também: no celular a barra cabe numa linha, e o Link com o endereço vazio remove
const BASIC_HIDDEN = ['strike', 'heading', 'subheading', 'quote', 'unlink']
const groups = props.basic ? allGroups.map((group) => group.filter((tool) => !BASIC_HIDDEN.includes(tool.key))).filter((group) => group.length) : allGroups
const isActive = (tool) => tool.active && editor.value.isActive(...[tool.active].flat())
const press = (tool) => (tool.onClick ? tool.onClick() : tool.run(command()).run())
</script>

<template>
  <div
    class="rich-text overflow-hidden border-b border-border-strong focus-within:outline focus-within:outline-ring"
    :class="[cn('bg-field', dark), attrs['aria-invalid'] === 'true' ? 'outline outline-2 -outline-offset-2 outline-error focus-within:outline-4 focus-within:-outline-offset-4' : 'focus-within:outline-2 focus-within:-outline-offset-2', disabled && 'opacity-60 focus-within:opacity-100']"
    :style="{ '--rich-text-min-height': minHeight }"
  >
    <div v-if="editor" role="toolbar" :aria-label="m.richText.toolbar" class="flex flex-wrap items-center border-b border-border">
      <template v-for="(group, index) in groups" :key="index">
        <span v-if="index" class="mx-1 h-5 w-px bg-border" aria-hidden="true" />
        <button
          v-for="tool in group"
          :key="tool.key"
          type="button"
          :title="m.richText[tool.key]"
          :aria-label="m.richText[tool.key]"
          :aria-pressed="tool.active ? String(isActive(tool)) : undefined"
          :disabled="disabled || (tool.enabled && !tool.enabled(editor))"
          class="flex h-10 w-10 items-center justify-center text-muted-foreground transition-colors duration-100 hover:bg-layer-hover hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40"
          :class="isActive(tool) && 'bg-layer-accent text-foreground'"
          @click="press(tool)"
        >
          <component :is="tool.icon" class="h-4 w-4" aria-hidden="true" />
        </button>
      </template>
    </div>
    <EditorContent :editor="editor" class="prose prose-genesi max-w-none cursor-text px-3 py-3 text-base sm:text-sm" @click="editor?.commands.focus()" />
  </div>
</template>

<style scoped>
.rich-text :deep(.ProseMirror) {
  min-height: var(--rich-text-min-height, 10rem);
  outline: none;
}
/* Texto de exemplo no campo vazio, na cor de texto auxiliar */
.rich-text :deep(.ProseMirror p.is-editor-empty:first-child::before) {
  content: attr(data-placeholder);
  float: left;
  height: 0;
  pointer-events: none;
  color: rgb(var(--muted-foreground));
}
.rich-text :deep(.ProseMirror) > :first-child {
  margin-top: 0;
}
.rich-text :deep(.ProseMirror) > :last-child {
  margin-bottom: 0;
}
</style>
