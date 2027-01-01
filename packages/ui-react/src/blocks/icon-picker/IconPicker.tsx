'use client'
import { useContext, useEffect, useState, type ComponentType, type HTMLAttributes } from 'react'
import { ImageOff } from 'lucide-react'
import { matcher } from '@syntelnet/core/search'
import { Button } from '../../components/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../../components/dialog'
import { InlineLoading } from '../../components/inline-loading'
import { SearchInput } from '../../components/search-input'
import { IconsContext, loadIcons, type IconEntry } from '../../lib/icons'
import { useControllable } from '../../lib/controllable'
import { useMessages } from '../../lib/messages'

const LIMIT = 240
type Icons = Record<string, ComponentType<{ className?: string }>>

/**
 * Ícone de uma categoria ou de um botão. O valor é o nome do ícone (ex.: "Rocket"). A lista vem de configureIcons
 * (por padrão, todos os do lucide-react). Atributos (id, aria-*) vão para o botão, para o FormField ligar o rótulo.
 */
export function IconPicker({ value, defaultValue = '', onValueChange, clearable = false, disabled = false, ...rest }: Omit<HTMLAttributes<HTMLButtonElement>, 'defaultValue'> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  clearable?: boolean
  disabled?: boolean
}) {
  const m = useMessages()
  const source = useContext(IconsContext)
  const [model, setModel] = useControllable(value, defaultValue, onValueChange)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [catalog, setCatalog] = useState<IconEntry[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [icons, setIcons] = useState<Icons>({})

  useEffect(() => {
    if (!open || catalog) return
    loadIcons(source).then(({ list, icons: all }) => {
      setIcons(all)
      // O catálogo repete ícones (um por assunto): fica um só, com os nomes e termos de busca de todos
      const unique = new Map<string, IconEntry>()
      for (const item of list.filter((entry) => all[entry.icon])) {
        const seen = unique.get(item.icon)
        unique.set(item.icon, seen ? { ...seen, name: `${seen.name} ${item.name}`, tags: `${seen.tags} ${item.tags}` } : item)
      }
      setCatalog([...unique.values()])
    }, () => setFailed(true))
  }, [open, catalog, source])
  // O ícone escolhido aparece no botão sem esperar a lista
  useEffect(() => {
    if (model && !icons[model]) loadIcons(source).then(({ icons: all }) => setIcons(all), () => {})
  }, [model, icons, source])

  const match = matcher(search)
  const found = (catalog ?? []).filter((item) => match(`${item.icon} ${item.name} ${item.tags}`))
  const Current = icons[model] ?? ImageOff
  const choose = (name: string) => {
    setModel(name)
    setOpen(false)
  }

  return (
    <div className="flex items-center gap-2">
      <Button {...rest} type="button" variant="outline" className="h-10 min-w-0 justify-start gap-3 px-3" disabled={disabled} onClick={() => setOpen(true)}>
        <Current className="text-foreground" aria-hidden="true" />
        <span className="truncate">{model || m.iconPicker.choose}</span>
      </Button>
      {clearable && model && <Button type="button" variant="ghost" className="h-10 px-3 text-link" disabled={disabled} onClick={() => setModel('')}>{m.iconPicker.remove}</Button>}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent size="lg" className="grid-rows-[auto_auto_minmax(0,1fr)] sm:h-[min(40rem,calc(100dvh-2rem))]">
          <DialogHeader className="text-left">
            <DialogTitle>{m.iconPicker.choose}</DialogTitle>
            <DialogDescription>{m.iconPicker.hint}</DialogDescription>
          </DialogHeader>
          <SearchInput value={search} onValueChange={setSearch} label="Buscar ícone" />
          <div className="min-h-0 overflow-y-auto">
            {!catalog && !failed ? <InlineLoading text="Carregando ícones…" /> : failed ? (
              <p className="text-sm text-error">{m.iconPicker.failed}</p>
            ) : !found.length ? (
              <p className="text-sm text-muted-foreground" role="status">{`Nenhum ícone para "${search}".`}</p>
            ) : (
              <>
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-px" aria-label={m.iconPicker.icons}>
                  {found.slice(0, LIMIT).map((item) => {
                    const Icon = icons[item.icon]
                    return (
                      <li key={item.icon}>
                        <button
                          type="button"
                          title={item.icon}
                          aria-label={item.icon}
                          aria-pressed={item.icon === model}
                          className="flex h-12 w-full items-center justify-center text-foreground transition-colors duration-100 hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:focus-visible:-outline-offset-4 aria-pressed:focus-visible:outline-primary-foreground"
                          onClick={() => choose(item.icon)}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </button>
                      </li>
                    )
                  })}
                </ul>
                {found.length > LIMIT && <p className="mt-3 text-xs text-muted-foreground" role="status">{`Mostrando ${LIMIT} de ${found.length}. Escreva mais para encontrar.`}</p>}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
