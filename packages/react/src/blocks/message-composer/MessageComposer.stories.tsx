import { useState, type ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { MessageComposer } from '.'
import { MessageThread, type ThreadMessage } from '../message-thread'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'extras-messagecomposer',
  title: 'Padrões e exemplos/Conversa/MessageComposer',
  tags: ['stable'],
  component: MessageComposer,
  parameters: reactDocs('Escrever uma mensagem com formatação simples (negrito, itálico, listas e link) e anexo opcional, abaixo da `MessageThread`. Entrega HTML, que o servidor limpa. Conta os caracteres do texto lido (sem as marcas), confere tipo e tamanho do anexo e só envia com texto.'),
} satisfies Meta<typeof MessageComposer>
export default meta
type Story = StoryObj<typeof meta>

const render = (props: Partial<ComponentProps<typeof MessageComposer>> = {}, initial = ''): Story => ({
  render: function Render() {
    const [text, setText] = useState(initial)
    const [file, setFile] = useState<File | null>(null)
    const [sent, setSent] = useState('')
    return (
      <div className="max-w-2xl">
        <MessageComposer value={text} onValueChange={setText} attachment={file} onAttachmentChange={setFile} {...props} onSubmit={() => { setSent(text); setText(''); setFile(null) }} />
        {sent && <p className="mt-4 text-xs text-muted-foreground">{`Enviado: ${sent}`}</p>}
      </div>
    )
  },
})

export const Vazio: Story = render()
export const Escrevendo: Story = render({}, '<p>Bom dia! O pedido 1042 ficou parado em <strong>pendente</strong> desde ontem. Podem verificar?</p>')
export const EnviarEResolver: Story = { name: 'Enviar e resolver', ...render({ label: 'Responder', submitLabel: 'Enviar resposta', resolveLabel: 'Enviar e resolver' }, '<p>Pronto, o logo foi trocado. Qualquer coisa, é só responder aqui.</p>') }
export const Enviando: Story = render({ loading: true }, '<p>Segue o comprovante.</p>')
export const ComErro: Story = { name: 'Com erro do servidor', ...render({ error: 'O anexo não pôde ser salvo. Tente de novo.' }, '<p>Segue o comprovante.</p>') }
export const SemAnexo: Story = { name: 'Sem anexo', ...render({ allowAttachment: false, label: 'Resposta', submitLabel: 'Responder' }) }
export const Desativado: Story = { name: 'Atendimento encerrado', ...render({ disabled: true, placeholder: 'Este atendimento foi encerrado.' }) }
export const NaConversa: Story = {
  name: 'Na conversa do atendimento',
  render: function Render() {
    const [messages, setMessages] = useState<ThreadMessage[]>([
      { id: 1, author: { name: 'Marta Oliveira' }, body: 'Não consigo trocar a foto do perfil. Aparece "arquivo inválido".', created_at: '2026-12-18T13:20:00Z' },
      { id: 2, author: { name: 'Equipe de suporte' }, staff: true, body: 'Olá, Marta. A foto precisa ser PNG ou JPG de até 2 MB. Pode enviar o arquivo aqui para conferirmos?', created_at: '2026-12-18T14:02:00Z' },
    ])
    const [text, setText] = useState('')
    const [file, setFile] = useState<File | null>(null)
    const send = () => {
      setMessages([...messages, { id: Date.now(), author: { name: 'Marta Oliveira' }, body: text, format: 'html', created_at: new Date().toISOString(), attachment: file ? { name: file.name, url: '#' } : null }])
      setText('')
      setFile(null)
    }
    return <div className="grid max-w-2xl gap-8"><MessageThread team="Equipe de suporte" messages={messages} /><div className="border-t border-border pt-6"><MessageComposer value={text} onValueChange={setText} attachment={file} onAttachmentChange={setFile} label="Responder" onSubmit={send} /></div></div>
  },
}
