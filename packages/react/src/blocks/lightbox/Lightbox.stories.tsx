import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Pencil, Trash2 } from 'lucide-react'
import { Lightbox, type LightboxImage } from '.'
import { SwitchField } from '../switch-field'
import { Button } from '../../components/button'
import { reactDocs } from '../../lib/story'

const images: LightboxImage[] = [
  { src: './exemplos/vitrine.svg', download: './exemplos/vitrine.svg', name: 'tela-do-erro.png', details: [{ key: 'type', label: 'Tipo', value: 'PNG' }, { key: 'size', label: 'Tamanho', value: '402 KB' }, { key: 'sender', label: 'Enviada por', value: 'Carla Mendes' }, { key: 'sent', label: 'Em', value: '18/12/2026 às 10:05' }] },
  { src: './exemplos/campo.svg', download: './exemplos/campo.svg', name: 'comprovante.png', details: [{ key: 'type', label: 'Tipo', value: 'PNG' }, { key: 'size', label: 'Tamanho', value: '96 KB' }, { key: 'sender', label: 'Enviada por', value: 'Rafael Costa' }, { key: 'sent', label: 'Em', value: '18/12/2026 às 11:40' }] },
  { src: './exemplos/nao-existe.png', name: 'arquivo-sumiu.png', details: [{ key: 'type', label: 'Tipo', value: 'PNG' }] },
]

const meta = {
  id: 'padrões-lightbox',
  title: 'Componentes/Janelas e dicas/Lightbox',
  tags: ['stable'],
  component: Lightbox,
  parameters: reactDocs('Imagem ampliada numa janela, com os dados ao lado (embaixo, no celular): os que a tela passa em `details` e as dimensões, lidas da própria imagem. Com mais de uma, setas na tela e no teclado; Esc fecha. `actions` põe ao lado o que se faz com a imagem aberta.'),
  args: { images },
} satisfies Meta<typeof Lightbox>
export default meta
type Story = StoryObj<typeof meta>

const story = (list: LightboxImage[]): Story => ({
  render: function Render() {
    const [viewing, setViewing] = useState<number | null>(null)
    return <div><Button variant="outline" onClick={() => setViewing(0)}>Ampliar a imagem</Button><Lightbox index={viewing} onIndexChange={setViewing} images={list} /></div>
  },
})

export const VariasImagens: Story = { name: 'Várias imagens', ...story(images) }
export const UmaImagem: Story = { name: 'Uma imagem', ...story(images.slice(0, 1)) }
export const ImagemQueNaoCarrega: Story = { name: 'Imagem que não carrega', ...story(images.slice(2)) }
export const ComAcoes: Story = {
  name: 'Com ações',
  render: function Render() {
    const [viewing, setViewing] = useState<number | null>(null)
    const [visible, setVisible] = useState<Record<number, boolean>>({ 0: true, 1: false })
    return (
      <div><Button variant="outline" onClick={() => setViewing(0)}>Ver as imagens</Button>
        <Lightbox index={viewing} onIndexChange={setViewing} images={images.slice(0, 2)} actions={(_image, index) => (
          <>
            <SwitchField checked={visible[index]} onCheckedChange={(on) => setVisible({ ...visible, [index]: on })} label="Visível na galeria" description="Aparece para todos que abrem a página." />
            <Button><Pencil aria-hidden="true" /> Editar imagem</Button>
            <Button variant="outline" className="hover:border-destructive hover:bg-destructive hover:text-destructive-foreground"><Trash2 aria-hidden="true" /> Excluir imagem</Button>
          </>
        )} />
      </div>
    )
  },
}
