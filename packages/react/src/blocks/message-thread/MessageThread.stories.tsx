import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { CircleCheck, Forward } from 'lucide-react'
import { MessageThread, type ThreadEvent, type ThreadMessage } from '.'
import { Lightbox } from '../lightbox'
import { reactDocs } from '../../lib/story'

const messages: ThreadMessage[] = [
  { id: 1, author: { name: 'Carla Mendes' }, body: 'O relatório de março não aparece na lista de documentos.\nTentei pelo computador e pelo celular.', created_at: '2026-12-18T13:05:00Z', attachment: { name: 'relatorio-marco.pdf', url: '#', type: 'PDF', size: 245760 } },
  { id: 2, author: { name: 'Rafael Costa' }, staff: true, body: 'Olá, Carla. O relatório estava salvo como rascunho; já publicamos. Pode conferir?', created_at: '2026-12-18T14:40:00Z' },
  { id: 3, author: null, body: 'Mensagem de uma conta que foi removida.', created_at: '2026-12-19T09:12:00Z' },
]
// Encaminhado a outra equipe: a resposta leva o nome dela
const forwarded: ThreadMessage[] = [
  messages[0],
  { id: 4, author: { name: 'Equipe de suporte' }, staff: true, body: 'Encaminhamos a sua solicitação para a equipe financeira, que cuida dos relatórios.', created_at: '2026-12-18T14:10:00Z' },
  { id: 5, author: { name: 'Paulo Nunes' }, staff: true, team: 'Equipe financeira', body: 'Olá, Carla. Conferimos os números com você amanhã pela manhã.', created_at: '2026-12-18T16:25:00Z' },
]
// Resposta formatada e as ações entre as mensagens, na ordem em que aconteceram
const formatted: ThreadMessage[] = [
  messages[0],
  { id: 6, author: { name: 'Paulo Nunes' }, staff: true, team: 'Equipe financeira', format: 'html', body: '<p>Olá, Carla. Para publicar o relatório:</p><ol><li>Confira o <strong>período</strong> no alto do relatório.</li><li>Clique em Publicar, na <a href="#" target="_blank" rel="noreferrer noopener nofollow">lista de documentos</a>.</li></ol>', created_at: '2026-12-18T16:25:00Z' },
]
const events: ThreadEvent[] = [
  { id: 1, who: 'Rafael Costa', what: 'encaminhou para a Equipe financeira', icon: Forward, created_at: '2026-12-18T14:10:00Z' },
  { id: 2, who: 'Paulo Nunes', what: 'marcou como resolvida', icon: CircleCheck, tone: 'success', created_at: '2026-12-18T16:25:00Z' },
]
// Imagem anexada: miniatura no cartão; o clique chama onPreview e a tela abre o Lightbox
const withImage: ThreadMessage[] = [
  { ...messages[0], attachment: { name: 'tela-do-erro.png', url: './exemplos/vitrine.svg', type: 'PNG', size: 412000, image: true } },
  messages[1],
]

const meta = {
  id: 'extras-messagethread',
  title: 'Padrões e exemplos/Conversa/MessageThread',
  tags: ['stable'],
  component: MessageThread,
  parameters: reactDocs('Linha do tempo de um atendimento, da mais antiga para a mais nova: um traço contínuo liga os avatares das mensagens e os ícones das ações (encaminhar, resolver), do primeiro ao último item.'),
  args: { team: 'Equipe de suporte', messages },
} satisfies Meta<typeof MessageThread>
export default meta
type Story = StoryObj<typeof meta>

const frame = (content: React.ReactNode) => <div className="max-w-2xl border border-border bg-card p-4">{content}</div>

export const Conversa: Story = { render: () => frame(<MessageThread team="Equipe de suporte" messages={messages} />) }
export const Encaminhada: Story = { render: () => frame(<MessageThread team="Equipe de suporte" messages={forwarded} />) }
export const ComHistorico: Story = {
  name: 'Com histórico e formatação',
  render: () => frame(<MessageThread team="Equipe de suporte" messages={formatted} events={events} />),
}
export const ComImagem: Story = {
  name: 'Com imagem anexada',
  render: function Render() {
    const [viewing, setViewing] = useState<number | null>(null)
    const images = [{ src: './exemplos/vitrine.svg', download: './exemplos/vitrine.svg', name: 'tela-do-erro.png', details: [{ key: 'type', label: 'Tipo', value: 'PNG' }, { key: 'size', label: 'Tamanho', value: '402 KB' }, { key: 'sender', label: 'Enviada por', value: 'Carla Mendes' }] }]
    return frame(<><MessageThread team="Equipe de suporte" messages={withImage} onPreview={() => setViewing(0)} /><Lightbox index={viewing} onIndexChange={setViewing} images={images} /></>)
  },
}
