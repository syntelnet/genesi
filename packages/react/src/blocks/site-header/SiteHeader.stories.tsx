import type { Meta, StoryObj } from '@storybook/react-vite'
import { Mail, MapPin } from 'lucide-react'
import { SiteHeader } from '.'
import { Button } from '../../components/button'
import { reactDocs } from '../../lib/story'

// Marca fictícia dos exemplos
const brand = (
  <a href="#" className="flex items-center gap-2 font-heading text-lg font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
    <img src="./exemplos/logo.svg" alt="" width="26" height="26" className="dark:hidden" />
    <img src="./exemplos/logo-branco.svg" alt="" width="26" height="26" className="hidden dark:block" />
    <span>Acme</span>
  </a>
)
const actions = <Button size="sm">Fale conosco</Button>
// Conteúdo que rola por trás da barra, numa caixa com rolagem própria
const content = (
  <>
    <img src="./exemplos/dia.svg" alt="" className="block h-[640px] w-full object-cover" />
    <div className="space-y-4 p-6">{Array.from({ length: 8 }, (_, n) => <p key={n} className="max-w-prose text-muted-foreground">Parágrafo de exemplo para rolar por trás do cabeçalho. A barra continua legível sobre a foto, o texto e as cores.</p>)}</div>
  </>
)

const meta = {
  id: 'padrões-siteheader',
  title: 'Padrões e exemplos/Site/SiteHeader',
  tags: ['preview'],
  component: SiteHeader,
  parameters: { layout: 'fullscreen', ...reactDocs('Cabeçalho de site (institucional, vitrine, catálogo): marca, navegação principal e ações. No computador, os links ficam na barra, e o atual leva a linha de baixo, como as abas; abaixo de 1024 px, ficam num painel aberto pelo botão de menu (Esc fecha e devolve o foco).') },
  args: {
    material: 'frosted',
    position: 'sticky',
    items: [
      { label: 'Produto', href: '/produto', current: true },
      { label: 'Preços', href: '/precos' },
      { label: 'Clientes', href: '/clientes' },
      { label: 'Blog', href: '/blog' },
      { label: 'Sobre', href: '/sobre' },
    ],
  },
  argTypes: {
    material: { control: 'inline-radio', options: ['solid', 'frosted'] },
    position: { control: 'inline-radio', options: ['sticky', 'fixed', 'static'] },
  },
} satisfies Meta<typeof SiteHeader>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  name: 'Vidro sobre conteúdo rolando',
  render: (args) => <div className="h-[420px] overflow-y-auto"><SiteHeader {...args} bordered brand={brand} actions={actions} />{content}</div>,
}
export const Solido: Story = { name: 'Sólido', args: { material: 'solid' }, render: Padrao.render }
export const Celular: Story = {
  name: 'No celular, com o menu aberto',
  globals: { viewport: { value: 'mobile', isRotated: false } },
  play: async ({ canvasElement }) => (canvasElement.querySelector('button[aria-controls]') as HTMLButtonElement | null)?.click(),
  render: Padrao.render,
}
export const ComFaixa: Story = {
  name: 'Com faixa de informações',
  render: (args) => (
    <div className="h-[420px] overflow-y-auto">
      <SiteHeader
        {...args}
        bordered
        brand={brand}
        actions={actions}
        top={<>
          <span className="flex items-center gap-4"><a href="mailto:contato@example.com" className="inline-flex items-center gap-1.5 hover:text-foreground hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"><Mail className="size-3.5" aria-hidden="true" /> contato@example.com</a><span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" aria-hidden="true" /> Brasil</span></span>
          <span>Atendimento de segunda a sexta, das 9h às 18h</span>
        </>}
        panel={<a href="mailto:contato@example.com" className="text-sm text-muted-foreground hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">contato@example.com</a>}
      />
      {content}
    </div>
  ),
}
