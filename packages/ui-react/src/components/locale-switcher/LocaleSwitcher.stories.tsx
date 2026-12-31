import { useState, type ComponentProps } from 'react'
import { LocaleSwitcher } from '.'
import { reactDocs } from '../../lib/story'

const locales = [
  { value: 'pt-BR', label: 'Português', short: 'PT' },
  { value: 'en', label: 'English', short: 'EN' },
  { value: 'es', label: 'Español', short: 'ES' },
  { value: 'fr', label: 'Français', short: 'FR' },
]

type Args = Omit<ComponentProps<typeof LocaleSwitcher>, 'value' | 'onValueChange'>

function Demo(args: Args) {
  const [locale, setLocale] = useState('pt-BR')
  return <div className="flex items-center gap-4"><LocaleSwitcher {...args} value={locale} onValueChange={setLocale} /><span className="text-sm text-muted-foreground">{`Escolhido: ${locale}`}</span></div>
}

export default {
  id: 'componentes-localeswitcher',
  title: 'Componentes/Navegação/LocaleSwitcher',
  tags: ['preview'],
  component: LocaleSwitcher,
  parameters: reactDocs('Troca o idioma da página.'),
  args: { locales },
  render: (args: Args) => <Demo {...args} />,
}

export const Padrao = { name: 'Padrão' }
export const Compacto = { args: { compact: true } }
export const ComLinks = { name: 'Com links', args: { locales: locales.map((locale) => ({ ...locale, href: `#${locale.value}` })) } }
export const ComBorda = { name: 'Com borda', args: { variant: 'outline' } }
