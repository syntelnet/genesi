'use client'
import { forwardRef, useEffect, useImperativeHandle, useRef, type CSSProperties } from 'react'
import { EditorContent, Extension, useEditor, type Editor } from '@tiptap/react'
import type { ChainedCommands } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Placeholder } from '@tiptap/extensions'
import { Bold, Heading2, Heading3, Italic, Link as LinkIcon, List, ListOrdered, Quote, Redo, Strikethrough, Undo, Unlink, type LucideIcon } from 'lucide-react'
import { useDarkClass } from '../../experimental/identity'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'

type Tool = {
  key: 'bold' | 'italic' | 'strike' | 'heading' | 'subheading' | 'bulletList' | 'orderedList' | 'quote' | 'link' | 'unlink' | 'undo' | 'redo'
  icon: LucideIcon
  active?: string | [string, Record<string, unknown>]
  run?: (chain: ChainedCommands) => ChainedCommands
  enabled?: (editor: Editor) => boolean
  link?: true
}

// Grupos da barra, na ordem em que aparecem; na básica, sem tachado, títulos e citação
const ALL_GROUPS: Tool[][] = [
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
    { key: 'link', icon: LinkIcon, active: 'link', link: true },
    { key: 'unlink', icon: Unlink, enabled: (e) => e.isActive('link'), run: (c) => c.unsetLink() },
  ],
  [
    { key: 'undo', icon: Undo, enabled: (e) => e.can().undo(), run: (c) => c.undo() },
    { key: 'redo', icon: Redo, enabled: (e) => e.can().redo(), run: (c) => c.redo() },
  ],
]
// Remover link sai também: no celular a barra cabe numa linha, e o Link com o endereço vazio remove
const BASIC_HIDDEN = ['strike', 'heading', 'subheading', 'quote', 'unlink']
const BASIC_GROUPS = ALL_GROUPS.map((group) => group.filter((tool) => !BASIC_HIDDEN.includes(tool.key))).filter((group) => group.length)
// O StarterKit 3 já traz link e sublinhado
const link = { openOnClick: false, autolink: true }
const BASIC_OFF = { heading: false, blockquote: false, code: false, codeBlock: false, horizontalRule: false, strike: false, underline: false } as const

export type RichTextEditorProps = {
  value?: string
  onValueChange?: (value: string) => void
  /** Só negrito, itálico, listas e link, para mensagens; também pelos atalhos de teclado */
  basic?: boolean
  placeholder?: string
  minHeight?: string
  disabled?: boolean
  /** Ctrl + Enter (e ⌘ + Enter no Mac) chama onSubmit, no lugar da quebra de linha */
  onSubmit?: () => void
  id?: string
  className?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
  /** Com disabled: está só esperando. Não aceita texto, mas quem estava escrevendo não perde o foco */
  'aria-busy'?: boolean
}

/**
 * Texto com formatação simples (negrito, títulos, listas, links): respostas de perguntas frequentes, avisos. Guarda
 * HTML; limpe no servidor antes de salvar (com um sanitizador de HTML) e mostre com Prose.
 *
 *   <FormField label="Resposta" error={errors.answer}>
 *     {(field) => <RichTextEditor {...field} value={answer} onValueChange={setAnswer} aria-label="Resposta" />}
 *   </FormField>
 *
 * id e aria-* vão para a área de texto; a referência (ref) tem focus(), que põe o cursor no fim. Precisa do CSS
 * rich-text.css, que já vem no styles.css do pacote.
 */
export const RichTextEditor = forwardRef<{ focus: () => void }, RichTextEditorProps>(function RichTextEditor(
  { value = '', onValueChange, basic = false, placeholder = '', minHeight = '10rem', disabled = false, onSubmit, className, ...attrs },
  ref,
) {
  const m = useMessages()
  // O que o FormField entrega vai para a área editável, que é o campo de verdade
  const fieldAttrs: Record<string, string> = {
    role: 'textbox',
    'aria-multiline': 'true',
    // Desabilitado (enviando, sem permissão): o leitor de tela diz, e o texto esmaecido não conta como contraste
    ...(disabled ? { 'aria-disabled': 'true' } : {}),
    // Só esperando (aria-busy), não aceita texto mas fica com o foco
    ...(disabled && !attrs['aria-busy'] ? {} : { tabindex: '0' }),
    ...Object.fromEntries(Object.entries(attrs).filter(([, item]) => item != null).map(([key, item]) => [key, String(item)])),
  }
  // As funções mais recentes, para o editor criado uma vez só
  const latest = useRef({ onValueChange, onSubmit })
  latest.current = { onValueChange, onSubmit }
  // O último texto conhecido: o do começo, o que chegou de fora ou o que o editor mandou
  const known = useRef(value)

  const editor = useEditor({
    content: value,
    editable: !disabled,
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure(basic ? { ...BASIC_OFF, link } : { link }),
      ...(placeholder ? [Placeholder.configure({ placeholder })] : []),
      ...(onSubmit
        ? [Extension.create({ name: 'submitShortcut', priority: 1000, addKeyboardShortcuts: () => Object.fromEntries(['Mod-Enter', 'Ctrl-Enter', 'Meta-Enter'].map((key) => [key, () => (latest.current.onSubmit?.(), true)])) })]
        : []),
    ],
    editorProps: { attributes: fieldAttrs },
    onUpdate: ({ editor: current }) => {
      known.current = current.isEmpty ? '' : current.getHTML()
      latest.current.onValueChange?.(known.current)
    },
  })

  const attributes = JSON.stringify(fieldAttrs)
  useEffect(() => {
    editor?.setOptions({ editorProps: { attributes: fieldAttrs } })
  }, [editor, attributes])
  useEffect(() => {
    // Só o valor mudado por fora troca o texto: a resposta ao que se digitou não mexe no cursor nem no desfazer
    if (!editor || value === known.current) return
    known.current = value
    editor.commands.setContent(value || '', { emitUpdate: false })
  }, [editor, value])
  useEffect(() => {
    // Sem avisar mudança: trocar o modo não muda o texto (e, ao montar, marcaria o formulário como alterado)
    if (!editor || editor.isEditable !== disabled) return
    editor.setEditable(!disabled, false)
    // Quem esperou aqui dentro volta a escrever de onde estava
    if (!disabled && editor.view.dom === document.activeElement) editor.view.focus()
  }, [editor, disabled])
  useImperativeHandle(ref, () => ({ focus: () => editor?.commands.focus('end') }), [editor])

  // O foco vem antes do comando. No Safari, focar no meio dele muda o texto (o parágrafo depois da última lista), e o comando se perde
  const command = (current: Editor) => {
    current.view.focus()
    return current.chain().focus()
  }
  const setLink = () => {
    if (!editor) return
    const current = editor.getAttributes('link').href
    const url = window.prompt(m.richText.linkPrompt, current || 'https://')
    if (url === null) return
    const chain = command(editor).extendMarkRange('link')
    if (url.trim() === '') chain.unsetLink().run()
    else chain.setLink({ href: url.trim() }).run()
  }
  const isActive = (tool: Tool) => !!tool.active && !!editor?.isActive(...([tool.active].flat() as [string, Record<string, unknown>?]))
  const press = (tool: Tool) => (tool.link ? setLink() : editor && tool.run?.(command(editor)).run())
  const groups = basic ? BASIC_GROUPS : ALL_GROUPS
  const dark = useDarkClass('dark:bg-layer-hover', 'bg-layer-hover')

  return (
    <div
      className={cn(
        'rich-text overflow-hidden border-b border-border-strong bg-field focus-within:outline focus-within:outline-ring',
        dark,
        String(attrs['aria-invalid']) === 'true' ? 'outline outline-2 -outline-offset-2 outline-error focus-within:outline-4 focus-within:-outline-offset-4' : 'focus-within:outline-2 focus-within:-outline-offset-2',
        disabled && 'opacity-60 focus-within:opacity-100',
        className,
      )}
      style={{ '--rich-text-min-height': minHeight } as CSSProperties}
    >
      {editor && (
        <div role="toolbar" aria-label={m.richText.toolbar} className="flex flex-wrap items-center border-b border-border">
          {groups.map((group, index) => [
            index ? <span key={`separator-${index}`} className="mx-1 h-5 w-px bg-border" aria-hidden="true" /> : null,
            ...group.map((tool) => {
              const Icon = tool.icon
              const active = isActive(tool)
              return (
                <button
                  key={tool.key}
                  type="button"
                  title={m.richText[tool.key]}
                  aria-label={m.richText[tool.key]}
                  aria-pressed={tool.active ? active : undefined}
                  disabled={disabled || (tool.enabled && !tool.enabled(editor))}
                  className={cn(
                    'flex h-10 w-10 items-center justify-center text-muted-foreground transition-colors duration-100 hover:bg-layer-hover hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40',
                    active && 'bg-layer-accent text-foreground',
                  )}
                  onClick={() => press(tool)}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </button>
              )
            }),
          ])}
        </div>
      )}
      <EditorContent editor={editor} className="prose prose-genesi max-w-none cursor-text px-3 py-3 text-base sm:text-sm" onClick={() => editor?.commands.focus()} />
    </div>
  )
})
