import type { Meta, StoryObj } from '@storybook/react-vite'
import { Surface } from '.'
import { Button } from '../button'
import { reactDocs } from '../../lib/story'
import { GenesiScope } from '../../scope'

const meta = {
  id: 'componentes-surface',
  title: 'Componentes/Estrutura/Surface',
  tags: ['preview'],
  component: Surface,
  parameters: reactDocs('Superfície do tema: fundo, camada ou painel, sólida ou de vidro fosco.'),
  args: { tone: 'background', material: 'solid', bordered: true },
  argTypes: { tone: { control: 'inline-radio', options: ['background', 'layer', 'card'] }, material: { control: 'inline-radio', options: ['solid', 'frosted'] } },
} satisfies Meta<typeof Surface>
export default meta

// Fundo com foto e faixas de cor, para ver o desfoque
const Backdrop = () => <img src="./exemplos/noite.svg" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />

export const Padrao: StoryObj<typeof meta> = {
  name: 'Padrão',
  render: (args) => (
    <div className="relative isolate p-8"><Backdrop />
      <Surface {...args} className="max-w-md p-6">
        <h3 className="font-heading text-xl font-semibold">Inteligência artificial</h3>
        <p className="mt-2 text-sm text-muted-foreground">Soluções inteligentes para desafios reais.</p>
        <Button className="mt-4" size="sm">Conhecer a solução</Button>
      </Surface>
    </div>
  ),
}

export const Tons = {
  name: 'Tons e materiais',
  render: () => (
    <div className="relative isolate grid gap-4 p-6 sm:grid-cols-3"><Backdrop />
      {(['solid', 'frosted'] as const).map((material) =>
        (['background', 'layer', 'card'] as const).map((tone) => (
          <Surface key={tone + material} tone={tone} material={material} bordered className="p-4">
            <p className="text-sm font-semibold">{`${tone} · ${material === 'frosted' ? 'vidro' : 'sólida'}`}</p>
            <p className="mt-1 text-sm text-muted-foreground">Texto secundário legível.</p>
          </Surface>
        )),
      )}
    </div>
  ),
}

export const NoEscuro = {
  name: 'Trecho escuro na página clara',
  render: () => (
    <GenesiScope mode="dark"><div className="relative isolate p-8"><Backdrop />
      <Surface material="frosted" bordered className="max-w-md p-6">
        <p className="font-semibold">Vidro no tema escuro</p>
        <p className="mt-1 text-sm text-muted-foreground">O tom vem do fundo escuro, sem trocar a página inteira.</p>
      </Surface>
    </div></GenesiScope>
  ),
}
