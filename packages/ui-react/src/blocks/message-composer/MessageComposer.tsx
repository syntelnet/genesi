'use client'
import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react'
import { CircleAlert, CircleCheck, Paperclip, Send, X } from 'lucide-react'
import { Button } from '../../components/button'
import { ButtonRoot, ButtonSpinner } from '../../experimental/Button'
import { RichTextEditor } from '../../components/rich-text-editor'
import { useControllable } from '../../lib/controllable'
import { cn, formatBytes, textLength } from '../../lib/utils'
import { useMessages } from '../../lib/messages'

/**
 * Escrever uma mensagem com formatação simples (negrito, itálico, listas e link) e anexo opcional. Fica abaixo da
 * MessageThread. Entrega HTML: o servidor limpa antes de gravar.
 *
 *   <MessageComposer value={data.message} onValueChange={(message) => setData('message', message)}
 *     attachment={data.attachment} onAttachmentChange={(file) => setData('attachment', file)}
 *     loading={processing} error={errors.message || errors.attachment} onSubmit={({ resolve }) => post(…)} />
 *
 * resolveLabel: mostra um segundo botão (contorno verde, como Resolver), que envia e encerra o atendimento;
 * onSubmit recebe { resolve: true }. Ctrl + Enter (⌘ + Enter no Mac) envia. Confere o tamanho do texto lido (sem
 * as marcas) e o tipo e o tamanho do anexo antes de enviar.
 */
export function MessageComposer({ value, defaultValue = '', onValueChange, attachment, onAttachmentChange, label, placeholder, submitLabel, resolveLabel = '', maxLength = 5000, allowAttachment = true, accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png,.zip', acceptLabel, maxSize = 10, loading = false, error = '', disabled = false, onSubmit }: {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  attachment?: File | null
  onAttachmentChange?: (file: File | null) => void
  label?: string
  placeholder?: string
  submitLabel?: string
  resolveLabel?: string
  maxLength?: number
  allowAttachment?: boolean
  accept?: string
  acceptLabel?: string
  /** Em MB */
  maxSize?: number
  loading?: boolean
  error?: string
  disabled?: boolean
  onSubmit?: (event: { resolve: boolean }) => void
}) {
  const m = useMessages()
  const id = useId()
  const [message, setMessage] = useControllable(value, defaultValue, onValueChange)
  const [file, setFile] = useControllable<File | null>(attachment, null, onAttachmentChange)
  const input = useRef<HTMLInputElement>(null)
  const editor = useRef<{ focus: () => void }>(null)
  const [problem, setProblem] = useState('')
  const [tried, setTried] = useState(false)
  // Qual botão enviou. Só ele espera, e fica com o foco; o outro é desligado
  const [sending, setSending] = useState<'send' | 'resolve' | null>(null)
  const resolving = loading && sending === 'resolve'
  const types = acceptLabel ?? m.messageComposer.accept

  const length = textLength(message)
  const empty = typeof DOMParser === 'undefined' ? !message : !new DOMParser().parseFromString(message || '', 'text/html').body.textContent?.trim()
  const tooLong = length > maxLength
  const shown = problem || error || (tried && empty ? 'Escreva a mensagem antes de enviar.' : '') || (tooLong ? `A mensagem passou de ${maxLength.toLocaleString(m.locale)} caracteres.` : '')

  const accepted = (chosen: File) => {
    const name = chosen.name.toLowerCase()
    return !accept || accept.split(',').map((rule) => rule.trim().toLowerCase()).some((rule) =>
      rule.startsWith('.') ? name.endsWith(rule) : rule.endsWith('/*') ? chosen.type.startsWith(rule.slice(0, -1)) : chosen.type === rule,
    )
  }
  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0]
    event.target.value = ''
    setProblem('')
    if (!chosen) return
    if (!accepted(chosen)) setProblem(`"${chosen.name}" não é um tipo aceito. Envie ${types}.`)
    else if (chosen.size > maxSize * 1024 * 1024) setProblem(`"${chosen.name}" tem ${formatBytes(chosen.size, m.locale)}. O limite é ${maxSize} MB.`)
    else setFile(chosen)
  }
  const [refocus, setRefocus] = useState(false)
  useEffect(() => {
    if (!refocus) return
    input.current?.focus()
    setRefocus(false)
  }, [refocus])
  const removeAttachment = () => {
    setFile(null)
    setRefocus(true)
  }

  const submit = (resolve = false) => {
    setTried(true)
    if (empty || tooLong || loading || disabled) {
      if (empty || tooLong) editor.current?.focus()
      return
    }
    setTried(false)
    setSending(resolve ? 'resolve' : 'send')
    onSubmit?.({ resolve })
  }

  return (
    <form className="min-w-0" noValidate onSubmit={(event) => { event.preventDefault(); submit(false) }}>
      <div className="flex items-baseline justify-between gap-4">
        <span id={`${id}-label`} className="text-sm text-foreground" onClick={() => editor.current?.focus()}>{label ?? m.messageComposer.label}</span>
        <span className={cn('text-xs tabular-nums text-muted-foreground', length > maxLength * 0.9 && 'text-foreground')}>{`${length.toLocaleString(m.locale)}/${maxLength.toLocaleString(m.locale)}`}</span>
      </div>
      <div className="mt-2">
        <RichTextEditor
          ref={editor}
          value={message}
          onValueChange={setMessage}
          basic
          minHeight="6rem"
          placeholder={placeholder ?? m.messageComposer.placeholder}
          disabled={disabled || loading}
          aria-busy={loading || undefined}
          aria-labelledby={`${id}-label`}
          aria-invalid={shown ? 'true' : undefined}
          aria-describedby={[shown && `${id}-error`, `${id}-hint`].filter(Boolean).join(' ')}
          onSubmit={() => submit(false)}
        />
      </div>
      {shown && (
        <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1.5 text-xs text-error" role="alert">
          <CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" /> {shown}
        </p>
      )}

      {file && (
        <div className="mt-3 flex max-w-full items-center gap-2 border border-border bg-layer py-1 pl-3 pr-1 text-sm sm:inline-flex">
          <Paperclip className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate">{file.name}</span>
          <span className="shrink-0 text-xs text-muted-foreground">{formatBytes(file.size, m.locale)}</span>
          <Button type="button" variant="ghost" iconOnly className="h-8 w-8" disabled={loading} aria-label={m.messageComposer.removeAttachment(file.name)} onClick={removeAttachment}>
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      )}

      <div className="mt-3 flex flex-col-reverse gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {allowAttachment && (
            <>
              <input ref={input} id={`${id}-file`} type="file" className="peer sr-only" accept={accept} disabled={disabled || loading} aria-describedby={`${id}-hint`} onChange={choose} />
              <label
                htmlFor={`${id}-file`}
                className="inline-flex h-10 cursor-pointer items-center gap-2 border border-border-strong px-3 text-sm text-foreground hover:bg-layer-hover peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-ring peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
              >
                <Paperclip className="h-4 w-4" aria-hidden="true" /> {file ? m.messageComposer.replace : m.messageComposer.attach}
              </label>
            </>
          )}
          <span id={`${id}-hint`} className="text-xs text-muted-foreground">
            {allowAttachment && `${types}, até ${maxSize} MB. `}Ctrl + Enter envia.
          </span>
        </div>
        <div className="flex shrink-0 flex-col-reverse gap-3 sm:flex-row">
          {resolveLabel && (
            <ButtonRoot type="button" variant="outline-success" size="lg" disabled={disabled || (loading && !resolving)} loading={resolving} onClick={() => submit(true)}>
              <ButtonSpinner><CircleCheck className="h-4 w-4" aria-hidden="true" /></ButtonSpinner>
              {resolveLabel}
            </ButtonRoot>
          )}
          <ButtonRoot type="submit" size="lg" disabled={disabled || resolving} loading={loading && !resolving}>
            <ButtonSpinner><Send className="h-4 w-4" aria-hidden="true" /></ButtonSpinner>
            {loading && !resolving ? m.messageComposer.sending : submitLabel ?? m.messageComposer.submit}
          </ButtonRoot>
        </div>
      </div>
    </form>
  )
}
