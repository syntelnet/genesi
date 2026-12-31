import { ref } from 'vue'
import { CircleCheck, Forward } from 'lucide-vue-next'
import Lightbox from '../lightbox/Lightbox.vue'
import MessageThread from './MessageThread.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Linha do tempo de uma conversa de atendimento: mensagens e ações, da mais antiga para a mais nova.',
  avoid: 'Para um histórico de mudanças sem conversa, uma lista simples com data. Para escrever, `MessageComposer`.',
  content: 'Cada mensagem com autor, equipe e hora. Ações (encaminhar, encerrar) dizem quem fez e para onde foi.',
}

export default {
  id: 'extras-messagethread',
  title: 'Padrões e exemplos/Conversa/MessageThread',
  tags: ['stable'],
  component: MessageThread,
  parameters: { docs: { guide, description: { component: 'Linha do tempo de um atendimento, da mais antiga para a mais nova: um traço contínuo liga os avatares das mensagens (cada uma num cartão com autor, equipe e hora) e os ícones das ações (encaminhar, resolver), do primeiro ao último item. Vai dentro de um `Panel`. A cor diz quem fala: mensagens de quem atende têm o cabeçalho e o avatar no tom de destaque e o nome da equipe escrito ("Equipe de suporte" ou a equipe que recebeu o atendimento); as de quem é atendido são neutras. Fora isso, o cartão é branco: o cinza fica para o campo de resposta. Mensagem com `format: \'html\'` (já limpa no servidor) aparece com a formatação; as outras, como foram escritas. Anexo de imagem aparece em miniatura e emite `preview` para a tela abrir o `Lightbox`; outro arquivo mostra o ícone do tipo e abre em nova aba.' } } },
}

const messages = [
  { id: 1, author: { name: 'Carla Mendes' }, body: 'O relatório de março não aparece na lista de documentos.\nTentei pelo computador e pelo celular.', created_at: '2026-12-18T13:05:00Z', attachment: { name: 'relatorio-marco.pdf', url: '#', type: 'PDF', size: 245760 } },
  { id: 2, author: { name: 'Rafael Costa' }, staff: true, body: 'Olá, Carla. O relatório estava salvo como rascunho; já publicamos. Pode conferir?', created_at: '2026-12-18T14:40:00Z' },
  { id: 3, author: null, body: 'Mensagem de uma conta que foi removida.', created_at: '2026-12-19T09:12:00Z' },
]

// Encaminhado a outra equipe: a resposta leva o nome dela
const forwarded = [
  messages[0],
  { id: 4, author: { name: 'Equipe de suporte' }, staff: true, body: 'Encaminhamos a sua solicitação para a equipe financeira, que cuida dos relatórios.', created_at: '2026-12-18T14:10:00Z' },
  { id: 5, author: { name: 'Paulo Nunes' }, staff: true, team: 'Equipe financeira', body: 'Olá, Carla. Conferimos os números com você amanhã pela manhã.', created_at: '2026-12-18T16:25:00Z' },
]

export const Conversa = { render: () => ({ components: { MessageThread }, setup: () => ({ messages }), template: '<div class="max-w-2xl border border-border bg-card p-4"><MessageThread team="Equipe de suporte" :messages="messages" /></div>' }) }

export const Encaminhada = {
  parameters: { docs: { description: { story: 'O `team` da mensagem troca o nome da equipe pelo de quem respondeu.' } } },
  render: () => ({ components: { MessageThread }, setup: () => ({ messages: forwarded }), template: '<div class="max-w-2xl border border-border bg-card p-4"><MessageThread team="Equipe de suporte" :messages="messages" /></div>' }),
}

// Resposta formatada e as ações entre as mensagens, na ordem em que aconteceram
const formatted = [
  messages[0],
  { id: 6, author: { name: 'Paulo Nunes' }, staff: true, team: 'Equipe financeira', format: 'html', body: '<p>Olá, Carla. Para publicar o relatório:</p><ol><li>Confira o <strong>período</strong> no alto do relatório.</li><li>Clique em Publicar, na <a href="#" target="_blank" rel="noreferrer noopener nofollow">lista de documentos</a>.</li></ol>', created_at: '2026-12-18T16:25:00Z' },
]
const events = [
  { id: 1, who: 'Rafael Costa', what: 'encaminhou para a Equipe financeira', icon: Forward, created_at: '2026-12-18T14:10:00Z' },
  { id: 2, who: 'Paulo Nunes', what: 'marcou como resolvida', icon: CircleCheck, tone: 'success', created_at: '2026-12-18T16:25:00Z' },
]

export const ComHistorico = {
  name: 'Com histórico e formatação',
  parameters: { docs: { description: { story: '`events` entram pela data; no mesmo instante, a mensagem vem antes da ação ("Enviar e resolver").' } } },
  render: () => ({ components: { MessageThread }, setup: () => ({ messages: formatted, events }), template: '<div class="max-w-2xl border border-border bg-card p-4"><MessageThread team="Equipe de suporte" :messages="messages" :events="events" /></div>' }),
}

// Imagem anexada: miniatura no cartão; o clique emite preview e a tela abre o Lightbox
const withImage = [
  { ...messages[0], attachment: { name: 'tela-do-erro.png', url: './exemplos/vitrine.svg', download: './exemplos/vitrine.svg', type: 'PNG', size: 412000, image: true } },
  messages[1],
]

export const ComImagem = {
  name: 'Com imagem anexada',
  parameters: { docs: { description: { story: 'A miniatura é um botão: `@preview` recebe a mensagem, e a tela abre o `Lightbox` com os dados do anexo.' } } },
  render: () => ({
    components: { MessageThread, Lightbox },
    setup: () => {
      const viewing = ref(null)
      const images = [{ src: './exemplos/vitrine.svg', download: './exemplos/vitrine.svg', name: 'tela-do-erro.png', details: [{ key: 'type', label: 'Tipo', value: 'PNG' }, { key: 'size', label: 'Tamanho', value: '402 KB' }, { key: 'sender', label: 'Enviada por', value: 'Carla Mendes' }] }]
      return { messages: withImage, viewing, images }
    },
    template: '<div class="max-w-2xl border border-border bg-card p-4"><MessageThread team="Equipe de suporte" :messages="messages" @preview="viewing = 0" /><Lightbox v-model:index="viewing" :images="images" /></div>',
  }),
}
