import type { Meta, StoryObj } from '@storybook/react-vite'
import { VideoPreview } from '.'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'padrões-videopreview',
  title: 'Componentes/Mídia/VideoPreview',
  tags: ['stable'],
  component: VideoPreview,
  parameters: reactDocs('Vídeo do YouTube como miniatura com título: o clique abre o vídeo numa janela (`videoId` é o código do vídeo, o que vem depois de `v=` no endereço). Sem `videoId`, a miniatura vem em `thumbnail` e a janela mostra `children`, que recebe `close`: assim uma animação explicativa (`MotionPlayer` com `closable`) abre como um vídeo. `compact` mostra só a miniatura, para ficar ao lado de um título.'),
  args: { title: 'Veja como cadastrar' },
} satisfies Meta<typeof VideoPreview>
export default meta
type Story = StoryObj<typeof meta>

const thumbnail = <span className="flex h-full w-full items-center justify-center bg-primary font-heading text-sm font-semibold text-primary-foreground">Como funciona</span>
const content = (close: () => void) => (
  <div className="grid gap-4 p-6"><p className="text-sm">Aqui entra a animação ou o conteúdo da janela.</p><button type="button" className="justify-self-start text-sm text-link underline" onClick={close}>Fechar</button></div>
)

export const Padrao: Story = {
  name: 'Padrão',
  render: () => <div className="max-w-2xl"><VideoPreview title="Veja como cadastrar" description="Passo a passo em dois minutos." thumbnail={thumbnail}>{content}</VideoPreview></div>,
}

export const SemDescricao: Story = {
  name: 'Sem descrição, no celular',
  parameters: { viewport: { defaultViewport: 'mobile' } },
  render: () => <div className="max-w-xs"><VideoPreview title="Veja como cadastrar" thumbnail={thumbnail}>{content}</VideoPreview></div>,
}

export const Compacto: Story = {
  name: 'Compacto, ao lado do título',
  render: () => (
    <div className="flex max-w-2xl items-start justify-between gap-4">
      <div><h2 className="font-heading text-xl font-semibold">Endereço de entrega</h2><p className="mt-1 text-sm text-muted-foreground">Usado nos pedidos e nas notas fiscais.</p></div>
      <VideoPreview title="Veja como cadastrar" compact thumbnail={thumbnail}>{content}</VideoPreview>
    </div>
  ),
}
