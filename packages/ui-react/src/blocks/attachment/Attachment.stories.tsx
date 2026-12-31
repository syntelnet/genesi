import type { Meta, StoryObj } from '@storybook/react-vite'
import { Attachment } from '.'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'padrões-attachment',
  title: 'Componentes/Dados/Attachment',
  tags: ['stable'],
  component: Attachment,
  parameters: reactDocs('Um anexo: imagem com miniatura, que amplia; outro arquivo com o ícone do tipo, que abre em nova aba.'),
  args: { name: 'tela-do-erro.png', url: './exemplos/vitrine.svg', type: 'PNG', size: 412000, image: true, detail: 'Carla Mendes, 18/12/2026' },
} satisfies Meta<typeof Attachment>
export default meta
type Story = StoryObj<typeof meta>

export const Imagem: Story = {}
export const ImagemGrande: Story = { name: 'Imagem grande (na mensagem)', args: { thumbnailSize: 'lg', detail: '' } }

const files = [
  { name: 'contrato.pdf', type: 'PDF', size: 245760 },
  { name: 'contrato-social.docx', type: 'DOCX', size: 88000 },
  { name: 'fotos-da-fachada.zip', type: 'ZIP', size: 7340032 },
  { name: 'anexo-antigo.bin', type: '', size: null },
]

export const Arquivos: Story = {
  name: 'Arquivos',
  render: () => (
    <ul className="grid max-w-sm divide-y divide-border border border-border bg-card">
      {files.map((file) => <li key={file.name} className="px-4 py-3"><Attachment {...file} url="#" detail="Carla Mendes, 18/12/2026" /></li>)}
    </ul>
  ),
}
