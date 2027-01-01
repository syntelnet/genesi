import { ref } from 'vue'
import { RichTextEditor } from '.'
import FormField from '../../blocks/form-field/FormField.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Texto com formatação simples que será publicado: resposta de pergunta frequente, descrição, mensagem com negrito e lista.',
  avoid: 'Para texto curto ou sem formatação, `Textarea`. Para mensagem com anexo, `MessageComposer`.',
  keyboard: [
    ['Ctrl + B', 'Negrito (⌘ + B no Mac)'],
    ['Ctrl + I', 'Itálico (⌘ + I no Mac)'],
    ['Ctrl + Shift + 8', 'Lista com marcadores'],
    ['Ctrl + Shift + 7', 'Lista numerada'],
    ['Ctrl + Enter', 'Envia, com `submit-shortcut`'],
    ['Tab', 'Sai da barra de formatação para o texto'],
  ],
  content: 'O servidor limpa o HTML antes de salvar. Para mostrar o texto salvo, `Prose`.',
}

export default {
  id: 'componentes-richtexteditor',
  title: 'Componentes/Formulários/RichTextEditor',
  tags: ['stable'],
  component: RichTextEditor,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Texto com formatação simples: negrito, títulos, listas, citação e links. Serve a respostas de perguntas frequentes e a descrições. Guarda HTML, que o servidor limpa antes de salvar; para mostrar, use `Prose`. `basic` deixa só negrito, itálico, listas e link (mensagens do suporte), também nos atalhos de teclado; `placeholder`, `min-height` e `submit-shortcut` (Ctrl + Enter emite `submit`) servem às mensagens.',
      },
    },
  },
}

const answer = '<p>Sim. O relatório pode ser exportado em <strong>PDF ou planilha</strong>, com os filtros da tela.</p><ul><li>Escolha o período no alto da página.</li><li>Use o botão Exportar, ao lado da busca.</li></ul>'

export const Padrao = {
  name: 'Padrão',
  render: () => ({
    components: { RichTextEditor, FormField },
    setup: () => ({ value: ref(answer) }),
    template: `<div class="max-w-2xl"><FormField label="Resposta" v-slot="{ field }"><RichTextEditor v-bind="field" v-model="value" aria-label="Resposta" /></FormField></div>`,
  }),
}

export const ComErro = {
  name: 'Com erro',
  render: () => ({
    components: { RichTextEditor, FormField },
    setup: () => ({ value: ref('') }),
    template: `<div class="max-w-2xl"><FormField label="Resposta" error="Escreva a resposta." v-slot="{ field }"><RichTextEditor v-bind="field" v-model="value" aria-label="Resposta" /></FormField></div>`,
  }),
}

export const Basica = {
  name: 'Básica (mensagens)',
  parameters: { docs: { description: { story: 'A barra curta, para mensagens. Títulos, citação e tachado não aparecem nem pelos atalhos, porque o servidor não os guarda.' } } },
  render: () => ({
    components: { RichTextEditor, FormField },
    setup: () => ({ value: ref('') }),
    template: `<div class="max-w-2xl"><FormField label="Mensagem" v-slot="{ field }"><RichTextEditor v-bind="field" v-model="value" basic min-height="6rem" placeholder="Escreva a mensagem" aria-label="Mensagem" /></FormField></div>`,
  }),
}
