import { ref } from 'vue'
import MessageComposer from './MessageComposer.vue'
import MessageThread from '../message-thread/MessageThread.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Escrever uma mensagem com formatação simples e anexo opcional, abaixo da `MessageThread`.',
  avoid: 'Para texto longo que será publicado, `RichTextEditor`. Para um comentário sem formatação, `Textarea`.',
  keyboard: [
    ['Ctrl + Enter', 'Envia (⌘ + Enter no Mac)'],
    ['Ctrl + B', 'Negrito'],
    ['Ctrl + I', 'Itálico'],
    ['Tab', 'Passa ao anexo e aos botões'],
  ],
  content: 'Botão com o verbo: **Enviar**. Com `resolve-label`, o segundo diz o efeito: **Enviar e encerrar**.',
}

export default {
  id: 'extras-messagecomposer',
  title: 'Padrões e exemplos/Conversa/MessageComposer',
  tags: ['stable'],
  component: MessageComposer,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Escrever uma mensagem com formatação simples (negrito, itálico, listas e link) e anexo opcional, abaixo da `MessageThread`. Entrega HTML, que o servidor limpa. Conta os caracteres do texto lido (sem as marcas), confere tipo e tamanho do anexo e só envia com texto. Ctrl + Enter (⌘ + Enter no Mac) também envia. `resolve-label` mostra um segundo botão, que envia e encerra: o `submit` chega com `{ resolve: true }`. Liga direto no `useForm`: `v-model="form.message"`, `v-model:attachment="form.attachment"`, `:loading="form.processing"`.',
      },
    },
  },
}

const render = (props = '', initial = '') => () => ({
  components: { MessageComposer },
  setup: () => ({ text: ref(initial), file: ref(null), sent: ref('') }),
  template: `<div class="max-w-2xl"><MessageComposer v-model="text" v-model:attachment="file" ${props} @submit="sent = text; text = ''; file = null" />
    <p v-if="sent" class="mt-4 text-xs text-muted-foreground">Enviado: {{ sent }}</p></div>`,
})

export const Vazio = { render: render() }
export const Escrevendo = { render: render('', '<p>Bom dia! O pedido 1042 ficou parado em <strong>pendente</strong> desde ontem. Podem verificar?</p>') }
export const EnviarEResolver = {
  name: 'Enviar e resolver',
  parameters: { docs: { description: { story: 'Para quem atende e pode mudar a situação: responder e encerrar no mesmo gesto. O botão principal continua sendo enviar.' } } },
  render: render('label="Responder" submit-label="Enviar resposta" resolve-label="Enviar e resolver"', '<p>Pronto, o logo foi trocado. Qualquer coisa, é só responder aqui.</p>'),
}
export const Enviando = { render: render('loading', '<p>Segue o comprovante.</p>') }
export const ComErro = { name: 'Com erro do servidor', render: render('error="O anexo não pôde ser salvo. Tente de novo."', '<p>Segue o comprovante.</p>') }
export const SemAnexo = { name: 'Sem anexo', render: render(':allow-attachment="false" label="Resposta" submit-label="Responder"') }
export const Desativado = { name: 'Atendimento encerrado', render: render('disabled placeholder="Este atendimento foi encerrado."') }

export const NaConversa = {
  name: 'Na conversa do atendimento',
  parameters: { docs: { description: { story: 'Composição da tela de atendimento: conversa em cima, resposta embaixo. A mensagem enviada entra na conversa.' } } },
  render: () => ({
    components: { MessageComposer, MessageThread },
    setup: () => {
      const messages = ref([
        { id: 1, author: { name: 'Marta Oliveira' }, body: 'Não consigo trocar a foto do perfil. Aparece "arquivo inválido".', created_at: '2026-12-18T13:20:00Z' },
        { id: 2, author: { name: 'Equipe de suporte' }, staff: true, body: 'Olá, Marta. A foto precisa ser PNG ou JPG de até 2 MB. Pode enviar o arquivo aqui para conferirmos?', created_at: '2026-12-18T14:02:00Z' },
      ])
      const text = ref('')
      const file = ref(null)
      const send = () => {
        messages.value.push({ id: Date.now(), author: { name: 'Marta Oliveira' }, body: text.value, format: 'html', created_at: new Date().toISOString(), attachment: file.value ? { name: file.value.name, url: '#' } : null })
        text.value = ''
        file.value = null
      }
      return { messages, text, file, send }
    },
    template: `<div class="grid max-w-2xl gap-8"><MessageThread team="Equipe de suporte" :messages="messages" /><div class="border-t border-border pt-6"><MessageComposer v-model="text" v-model:attachment="file" label="Responder" @submit="send" /></div></div>`,
  }),
}
