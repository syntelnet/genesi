'use client'
import { useEffect, useRef, useState, type DragEvent, type InputHTMLAttributes } from 'react'
import { CircleAlert, FileText, Upload, X } from 'lucide-react'
import { Lightbox, type LightboxImage } from '../lightbox'
import { useControllable } from '../../lib/controllable'
import { cn, formatBytes } from '../../lib/utils'
import { useMessages } from '../../lib/messages'

export type SavedFile = { name: string; url: string; size?: number }
type Value = File | File[] | null

// Pelo nome ou pelo endereço sem a assinatura (?X-Amz-…), que o armazenamento acrescenta ao link temporário
const IMAGE = /\.(png|jpe?g|gif|webp|svg|avif)$/i
const isImage = (item: SavedFile) => [item.name, item.url?.split('?')[0]].some((value) => value && IMAGE.test(value))
const linkButton = 'h-10 shrink-0 px-3 text-sm text-link hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:opacity-50'

/**
 * Envio de arquivo: arrastar e soltar ou escolher. Confere tipo e tamanho antes de enviar, mostra prévia de imagem e,
 * se o envio informar, o progresso.
 *
 *   <FormField label="Logotipo">{(field) => (
 *     <FileUpload {...field} value={data.logo} onValueChange={(file) => setData('logo', file)} accept="image/png,image/jpeg"
 *       acceptLabel="PNG ou JPG" maxSize={2} current={profile.logo_url} progress={progress?.percentage} />
 *   )}</FormField>
 *
 * value: File (ou File[] com multiple); null quando vazio. current: o que já está salvo (url ou { name, url }),
 * mostrado até ser trocado. removable: o que está salvo pode ser tirado sem pôr outro (onRemoveCurrent). Arquivo
 * único: com um escolhido ou já salvo, a área de arrastar dá lugar à linha dele, com Trocar (e Remover); arrastar um
 * arquivo sobre a linha também troca. Os atributos (id, aria-*) vão para o campo nativo, que recebe o foco. Imagem
 * amplia no Lightbox ao clicar na miniatura ou no nome. ratio="16/5": prévia grande nessa proporção, para ver o corte
 * antes de salvar; recommended="1920 × 600 px" entra na dica.
 */
export function FileUpload({ value, defaultValue = null, onValueChange, multiple = false, accept = '', acceptLabel = '', maxSize = 5, maxFiles = 10, current = null, progress = null, ratio = '', recommended = '', disabled = false, removable = false, onRemoveCurrent, className, ...attrs }: Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'accept' | 'multiple' | 'disabled'> & {
  value?: Value
  defaultValue?: Value
  onValueChange?: (value: Value) => void
  multiple?: boolean
  accept?: string
  acceptLabel?: string
  /** Em MB */
  maxSize?: number
  maxFiles?: number
  current?: string | SavedFile | (string | SavedFile)[] | null
  progress?: number | null
  /** Largura/altura, como no CSS aspect-ratio: '16/9', '1/1' */
  ratio?: string
  recommended?: string
  disabled?: boolean
  removable?: boolean
  onRemoveCurrent?: () => void
}) {
  const m = useMessages()
  const [model, setModel] = useControllable<Value>(value, defaultValue, onValueChange)
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const [problem, setProblem] = useState('')
  const [viewing, setViewing] = useState<number | null>(null)

  const files: File[] = multiple ? ((model as File[] | null) ?? []) : model ? [model as File] : []
  const currentFiles: SavedFile[] = (Array.isArray(current) ? current : current ? [current] : []).map((item) =>
    typeof item === 'string' ? { url: item, name: decodeURIComponent(item.split('/').pop()!.split('?')[0]) } : item,
  )
  const showCurrent = !files.length && currentFiles.length > 0

  // Prévias de imagem, liberadas quando o arquivo sai
  const previews = useRef(new Map<File, string>())
  const preview = (file: File) => {
    if (!file.type?.startsWith('image/')) return null
    if (!previews.current.has(file)) previews.current.set(file, URL.createObjectURL(file))
    return previews.current.get(file)!
  }
  useEffect(() => {
    for (const [file, url] of previews.current) {
      if (!files.includes(file)) {
        URL.revokeObjectURL(url)
        previews.current.delete(file)
      }
    }
  })
  useEffect(() => () => previews.current.forEach((url) => URL.revokeObjectURL(url)), [])

  // Ampliar: as imagens da lista (escolhidas e salvas), na ordem em que aparecem
  const gallery: (LightboxImage & { key: File | string })[] = [
    ...files.filter((file) => preview(file)).map((file) => ({
      key: file,
      src: preview(file)!,
      name: file.name,
      details: [{ key: 'state', label: m.fileUpload.state, value: m.fileUpload.ready }, { key: 'size', label: m.fileUpload.size, value: formatBytes(file.size, m.locale) }],
    })),
    ...(showCurrent ? currentFiles.filter(isImage) : []).map((item) => ({
      key: item.url,
      src: item.url,
      name: item.name,
      details: [{ key: 'state', label: m.fileUpload.state, value: m.fileUpload.current }, ...(item.size ? [{ key: 'size', label: m.fileUpload.size, value: formatBytes(item.size, m.locale) }] : [])],
    })),
  ]
  const view = (key: File | string | undefined) => setViewing(gallery.findIndex((image) => image.key === key))

  const accepted = (file: File) => {
    if (!accept) return true
    const name = file.name.toLowerCase()
    return accept.split(',').map((rule) => rule.trim().toLowerCase()).some((rule) =>
      rule.startsWith('.') ? name.endsWith(rule) : rule.endsWith('/*') ? file.type.startsWith(rule.slice(0, -1)) : file.type === rule,
    )
  }
  const hint = [acceptLabel, m.fileUpload.upTo(maxSize.toLocaleString(m.locale), multiple), recommended && `ideal ${recommended}`].filter(Boolean).join(', ')

  const take = (list: FileList | File[]) => {
    setProblem('')
    const incoming = [...list]
    if (!incoming.length) return
    const refused = incoming.find((file) => !accepted(file))
    if (refused) return setProblem(m.fileUpload.refused(refused.name, acceptLabel))
    const big = incoming.find((file) => file.size > maxSize * 1024 * 1024)
    if (big) return setProblem(m.fileUpload.tooBig(big.name, formatBytes(big.size, m.locale), maxSize.toLocaleString(m.locale)))
    if (!multiple) return setModel(incoming[0])
    const next = [...files, ...incoming]
    if (next.length > maxFiles) setProblem(m.fileUpload.tooMany(maxFiles))
    setModel(next.slice(0, maxFiles))
  }
  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setOver(false)
    if (!disabled) take(event.dataTransfer?.files ?? [])
  }
  const [refocus, setRefocus] = useState(false)
  useEffect(() => {
    if (!refocus) return
    input.current?.focus()
    setRefocus(false)
  }, [refocus])
  const remove = (file: File) => {
    setProblem('')
    setModel(multiple ? files.filter((item) => item !== file) : null)
    setRefocus(true)
  }

  const invalid = !!problem || attrs['aria-invalid'] === 'true' || attrs['aria-invalid'] === true
  const hintId = `${attrs.id ?? 'upload'}-hint`
  const describedBy = [attrs['aria-describedby'], hintId].filter(Boolean).join(' ')
  const uploading = progress !== null && progress !== undefined
  // Arquivo único: com um escolhido ou um salvo, a área some; troca-se pelo Trocar ou arrastando sobre a linha
  const showZone = multiple || (!files.length && !showCurrent)
  // Prévia grande na proporção pedida: o arquivo novo ou, sem ele, o que já está salvo
  const framed = !!ratio && !multiple
  const saved = showCurrent ? currentFiles[0] : undefined
  const frameSrc = !framed ? null : files[0] ? preview(files[0]) : saved && isImage(saved) ? saved.url : null
  const dragOnList = (event: DragEvent) => {
    event.preventDefault()
    if (!showZone && !disabled) setOver(true)
  }

  return (
    <div className={cn('min-w-0 space-y-2', className)}>
      <label
        className={cn(
          'relative flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed px-4 py-6 text-center transition-colors duration-100 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring',
          over ? 'border-primary bg-accent' : invalid ? 'border-error bg-field' : 'border-border-strong bg-field hover:bg-layer-hover',
          disabled && 'pointer-events-none opacity-50',
        )}
        style={showZone ? undefined : { display: 'none' }}
        onDragEnter={(event) => { event.preventDefault(); setOver(true) }}
        onDragOver={(event) => { event.preventDefault(); setOver(true) }}
        onDragLeave={(event) => { event.preventDefault(); setOver(false) }}
        onDrop={onDrop}
      >
        <input
          ref={input}
          {...attrs}
          type="file"
          className="sr-only"
          accept={accept || undefined}
          multiple={multiple}
          disabled={disabled}
          aria-invalid={invalid ? 'true' : undefined}
          aria-describedby={describedBy}
          onChange={(event) => {
            take(event.target.files ?? [])
            event.target.value = '' // escolher o mesmo arquivo de novo também conta
          }}
        />
        <Upload className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
        <span className="text-sm">
          <span className="font-medium text-link underline-offset-4 hover:underline">{m.fileUpload.choose(multiple)}</span>
          <span className="text-muted-foreground">{m.fileUpload.drop(multiple)}</span>
        </span>
        <span id={hintId} className="text-xs text-muted-foreground">{hint}</span>
      </label>

      {problem && (
        <p className="flex items-start gap-1.5 text-xs text-error" role="alert">
          <CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" /> {problem}
        </p>
      )}

      {frameSrc && (
        <button
          type="button"
          className="block w-full cursor-zoom-in overflow-hidden border border-border bg-layer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          style={{ aspectRatio: ratio }}
          aria-label={m.fileUpload.enlarge}
          onClick={() => view(files[0] ?? currentFiles[0]?.url)}
        >
          <img src={frameSrc} alt={m.fileUpload.previewAlt} className="h-full w-full object-contain" />
        </button>
      )}

      {(files.length > 0 || showCurrent) && (
        <ul
          className={cn('divide-y divide-border border transition-colors duration-100', over && !showZone ? 'border-primary bg-accent' : 'border-border')}
          aria-label={multiple ? m.fileUpload.chosen : undefined}
          onDragEnter={dragOnList}
          onDragOver={dragOnList}
          onDragLeave={(event) => { event.preventDefault(); setOver(false) }}
          onDrop={(event) => { event.preventDefault(); if (!showZone) onDrop(event) }}
        >
          {files.map((file) => {
            const src = preview(file)
            return (
              <li key={`${file.name}-${file.size}-${file.lastModified}`} className="flex items-center gap-3 bg-card p-2 pr-1">
                {src && !framed ? (
                  <button type="button" className="shrink-0 cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring" aria-label={m.fileUpload.enlargeOf(file.name)} onClick={() => view(file)}>
                    <img src={src} alt="" className="h-12 w-12 bg-layer object-cover" />
                  </button>
                ) : !framed ? (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-layer"><FileText className="h-5 w-5 text-muted-foreground" aria-hidden="true" /></span>
                ) : null}
                <span className={cn('min-w-0 flex-1', framed && 'pl-1')}>
                  <span className="block truncate text-sm">{file.name}</span>
                  <span className="block text-xs text-muted-foreground">{formatBytes(file.size, m.locale)}{!uploading && ` · ${m.fileUpload.readyToSend}`}</span>
                  {uploading && (
                    <span className="mt-1.5 block h-1 w-full bg-layer-accent" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={m.fileUpload.uploading(file.name)}>
                      <span className="block h-full bg-primary transition-[width] duration-200" style={{ width: `${progress}%` }} />
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center text-muted-foreground hover:bg-layer-hover hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
                  disabled={disabled || uploading}
                  aria-label={m.common.remove(file.name)}
                  onClick={() => remove(file)}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            )
          })}
          {showCurrent && currentFiles.map((item) => (
            <li key={item.url} className="flex items-center gap-3 bg-card p-2 pr-1">
              {isImage(item) && !framed ? (
                <button type="button" className="shrink-0 cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring" tabIndex={-1} aria-hidden="true" onClick={() => view(item.url)}>
                  <img src={item.url} alt="" className="h-12 w-12 bg-layer object-cover" />
                </button>
              ) : !framed ? (
                <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-layer"><FileText className="h-5 w-5 text-muted-foreground" aria-hidden="true" /></span>
              ) : null}
              <span className={cn('min-w-0 flex-1', framed && 'pl-1')}>
                {/* Imagem amplia aqui mesmo; outro arquivo abre numa aba nova */}
                {isImage(item) ? (
                  <button type="button" className="block max-w-full truncate text-left text-sm text-link underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring" aria-label={m.fileUpload.enlargeOf(item.name)} onClick={() => view(item.url)}>
                    {item.name}
                  </button>
                ) : (
                  <a href={item.url} target="_blank" rel="noopener noreferrer" className="block truncate text-sm text-link underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">{item.name}</a>
                )}
                <span className="block text-xs text-muted-foreground">{m.fileUpload.current}{item.size ? ` · ${formatBytes(item.size, m.locale)}` : null}</span>
              </span>
              {!multiple && <button type="button" className={linkButton} disabled={disabled} onClick={() => input.current?.click()}>{m.fileUpload.replace}</button>}
              {removable && !multiple && <button type="button" className={linkButton} disabled={disabled} onClick={onRemoveCurrent}>{m.fileUpload.remove}</button>}
            </li>
          ))}
        </ul>
      )}

      {gallery.length > 0 && <Lightbox index={viewing} onIndexChange={setViewing} images={gallery} />}
    </div>
  )
}
