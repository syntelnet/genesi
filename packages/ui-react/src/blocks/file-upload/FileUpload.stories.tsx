import { useState, type ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { FileUpload } from '.'
import { FormField } from '../form-field'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'padrões-fileupload',
  title: 'Componentes/Formulários/FileUpload',
  tags: ['stable'],
  component: FileUpload,
  parameters: reactDocs('Envio de arquivo: arrastar e soltar ou escolher. Confere tipo (`accept`) e tamanho (`maxSize`, em MB) antes de enviar e explica o problema em português. Imagens ganham prévia. `current` mostra o arquivo já salvo até ser trocado.'),
} satisfies Meta<typeof FileUpload>
export default meta
type Story = StoryObj<typeof meta>

// Arquivos de exemplo feitos no navegador, para as histórias
const fromCanvas = (width: number, height: number, name: string, draw: (ctx: CanvasRenderingContext2D) => void) => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const bytes = atob(canvas.toDataURL('image/png').split(',')[1])
  return new File([Uint8Array.from(bytes, (c) => c.charCodeAt(0))], name, { type: 'image/png' })
}
const png = () => fromCanvas(96, 96, 'logo.png', (ctx) => {
  ctx.fillStyle = '#161616'
  ctx.fillRect(0, 0, 96, 96)
  ctx.fillStyle = '#fff'
  ctx.fillRect(24, 24, 48, 48)
})
const pdf = () => new File(['%PDF-1.4 exemplo'], 'estatuto-social.pdf', { type: 'application/pdf' })
// Imagem larga: mostra o corte na proporção pedida
const wide = () => fromCanvas(640, 200, 'capa.png', (ctx) => {
  ctx.fillStyle = '#161616'
  ctx.fillRect(0, 0, 640, 200)
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 40px sans-serif'
  ctx.fillText('Promoção de verão', 40, 115)
})

type Props = Partial<ComponentProps<typeof FileUpload>>
const render = (props: Props = {}, initial: () => File | null = () => null): Story => ({
  render: function Render() {
    const [file, setFile] = useState<File | File[] | null>(initial)
    return (
      <div className="max-w-md">
        <FormField label="Logotipo" description="Aparece no perfil, ao lado do nome.">
          {(field) => <FileUpload {...field} value={file} onValueChange={setFile} accept="image/png,image/jpeg" acceptLabel="PNG ou JPG" maxSize={2} {...props} />}
        </FormField>
      </div>
    )
  },
})

export const Vazio: Story = render()
export const Escolhido: Story = render({}, png)
export const Enviando: Story = render({ progress: 45 }, png)
export const ArquivoAtual: Story = { name: 'Arquivo atual', ...render({ current: './exemplos/logo.svg' }) }
// O salvo pode ser tirado sem pôr outro: a tela esconde o atual e avisa o servidor ao salvar
export const RemoverAtual: Story = {
  name: 'Remover o atual',
  render: function Render() {
    const [file, setFile] = useState<File | File[] | null>(null)
    const [current, setCurrent] = useState<string | null>('./exemplos/logo.svg')
    return (
      <div className="max-w-md">
        <FormField label="Imagem da categoria" optional>
          {(field) => <FileUpload {...field} value={file} onValueChange={setFile} accept="image/png,image/jpeg,image/webp" acceptLabel="PNG, JPG ou WebP" maxSize={2} current={current} removable onRemoveCurrent={() => setCurrent(null)} />}
        </FormField>
      </div>
    )
  },
}
export const ComErro: Story = {
  name: 'Com erro do servidor',
  render: function Render() {
    const [file, setFile] = useState<File | File[] | null>(null)
    return (
      <div className="max-w-md">
        <FormField label="Logotipo" error="Envie o logotipo.">
          {(field) => <FileUpload {...field} value={file} onValueChange={setFile} accept="image/png,image/jpeg" acceptLabel="PNG ou JPG" maxSize={2} />}
        </FormField>
      </div>
    )
  },
}
export const Varios: Story = {
  name: 'Vários arquivos',
  render: function Render() {
    const [files, setFiles] = useState<File | File[] | null>(() => [pdf(), png()])
    return (
      <div className="max-w-md">
        <FormField label="Anexos" optional>
          {(field) => <FileUpload {...field} value={files} onValueChange={setFiles} multiple accept="image/*,.pdf" acceptLabel="imagem ou PDF" maxFiles={5} />}
        </FormField>
      </div>
    )
  },
}
export const Desativado: Story = render({ disabled: true })
export const Proporcao: Story = {
  name: 'Imagem com proporção',
  render: function Render() {
    const [file, setFile] = useState<File | File[] | null>(wide)
    return (
      <div className="max-w-2xl">
        <FormField label="Imagem de capa" description="Aparece no topo da página, em telas largas.">
          {(field) => <FileUpload {...field} value={file} onValueChange={setFile} accept="image/png,image/jpeg,image/webp" acceptLabel="PNG, JPG ou WebP" maxSize={3} ratio="16/5" recommended="1920 × 600 px" />}
        </FormField>
      </div>
    )
  },
}
export const LogoQuadrado: Story = {
  name: 'Imagem com proporção (logo salvo)',
  render: function Render() {
    const [file, setFile] = useState<File | File[] | null>(null)
    return (
      <div className="max-w-xs">
        <FormField label="Ícone">
          {(field) => <FileUpload {...field} value={file} onValueChange={setFile} accept="image/png,image/svg+xml" acceptLabel="PNG ou SVG" maxSize={1} ratio="1/1" recommended="512 × 512 px" current="./exemplos/logo.svg" />}
        </FormField>
      </div>
    )
  },
}
