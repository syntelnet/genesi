'use client'
import { Check, ChevronDown, Languages } from 'lucide-react'
import { Button, type ButtonProps } from '../button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '../dropdown-menu'
import { useNavigation } from '../../lib/navigation'
import { useMessages } from '../../lib/messages'

export type Locale = { value: string; label: string; short?: string; href?: string }

/**
 * Troca o idioma da página. Cada idioma aparece escrito nele mesmo (English, Español), nunca com bandeira: bandeira
 * é país, e um idioma se fala em muitos.
 *
 *   <LocaleSwitcher value={locale} onValueChange={setLocale} locales={[{ value: 'pt-BR', label: 'Português', short: 'PT' }, { value: 'en', label: 'English', short: 'EN' }]} />
 *
 * locales: value é o código do idioma (vai no atributo lang do nome). Com href em todos, cada idioma é um link para
 * a mesma página no outro idioma; sem href, escolhe e avisa por onValueChange. compact: só o ícone e a sigla (short),
 * para cabeçalhos estreitos.
 */
export function LocaleSwitcher({ locales, value = '', onValueChange, label, compact = false, variant = 'ghost', size = 'md' }: Pick<ButtonProps, 'variant' | 'size'> & {
  locales: Locale[]
  value?: string
  onValueChange?: (value: string) => void
  label?: string
  compact?: boolean
}) {
  const m = useMessages()
  const { link: Link } = useNavigation()
  const name = label ?? m.localeSwitcher.label
  const current = locales.find((locale) => locale.value === value) ?? locales[0]
  const links = locales.length > 0 && locales.every((locale) => locale.href)
  return (
    <DropdownMenu align="end">
      <DropdownMenuTrigger asChild>
        {/* O nome vem do texto de dentro, sem aria-label: lido, "Idioma: Português"; no compacto, a sigla fica só para os olhos */}
        <Button variant={variant} size={size} className="print:hidden">
          <Languages className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">{name}: </span>
          {compact ? (
            <>
              <span className="sr-only" lang={current?.value}>{current?.label}</span>
              <span aria-hidden="true">{current?.short ?? current?.value}</span>
            </>
          ) : (
            <span lang={current?.value}>{current?.label}</span>
          )}
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-44">
        <DropdownMenuLabel>{name}</DropdownMenuLabel>
        {links ? (
          locales.map((locale) => (
            <DropdownMenuItem key={locale.value} value={locale.value} asChild>
              <Link href={locale.href!} hrefLang={locale.value} lang={locale.value} aria-current={locale.value === current?.value ? 'page' : undefined}>
                <span className="flex-1">{locale.label}</span>
                {locale.value === current?.value && <Check className="text-primary" aria-hidden="true" />}
              </Link>
            </DropdownMenuItem>
          ))
        ) : (
          <DropdownMenuRadioGroup value={current?.value} onValueChange={onValueChange}>
            {locales.map((locale) => (
              <DropdownMenuRadioItem key={locale.value} value={locale.value} lang={locale.value}>{locale.label}</DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
