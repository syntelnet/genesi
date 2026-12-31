import { reactive, ref } from 'vue'
import { Button } from '../../components/button'
import { Input } from '../../components/input'
import { RadioGroup, RadioGroupItem } from '../../components/radio-group'
import { Checkbox } from '../../components/checkbox'
import { RichTextEditor } from '../../components/rich-text-editor'
import FieldGroup from '../field-group/FieldGroup.vue'
import FormDialog from './FormDialog.vue'
import FormField from '../form-field/FormField.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Formulário curto sem sair da lista: convidar pessoa, mudar perfil, editar um item. `panel` para um formulário um pouco maior. Quem fecha depois de enviar é a tela: confira os campos no `submit` e, se estiver tudo certo, passe `open` para falso. Isso não pergunta nada. Sem o `useForm` do Inertia, passe `dirty` (algo mudou) e `loading` (enviando).',
  avoid: 'Formulário longo ou com várias partes merece uma tela própria. Para só confirmar, `ConfirmDialog`.',
  keyboard: [
    ['Enter', 'Envia'],
    ['Esc', 'Fecha (com alteração, pergunta antes)'],
    ['Tab', 'Passa pelos campos, sem sair da janela'],
  ],
  limits: 'O botão de enviar é sempre grande (`lg`, 48 px) e o principal, ou o de risco com `destructive`: não há propriedade para outra cor nem outro tamanho. A validação do navegador fica desligada, e o erro vai no `error` de cada `FormField`; `required` e `type="email"` continuam valendo para o leitor de tela e o teclado do celular. A pergunta ao fechar com alterações é a do navegador (`confirm`).',
  content: 'Título com a tarefa (**Convidar pessoa**) e botão principal com o mesmo verbo (**Enviar convite**).',
}

export default {
  id: 'padrões-formdialog',
  title: 'Padrões e exemplos/Formulários/FormDialog',
  tags: ['stable'],
  component: FormDialog,
  parameters: { docs: { guide, description: { component: 'Formulário curto numa janela. Enter envia; fechar com alterações pede confirmação; durante o envio nada fecha. Recebe o `useForm` do Inertia em `form`. Com `panel`, abre como painel lateral da altura da janela, para um formulário um pouco maior sem sair da lista (uma pergunta frequente). Formulário longo pede uma tela própria.' } } },
}

const fakeForm = (fields) => {
  const initial = JSON.stringify(fields)
  const form = reactive({ ...fields, errors: {}, processing: false, get isDirty() { return JSON.stringify(Object.fromEntries(Object.keys(fields).map((k) => [k, form[k]]))) !== initial } })
  return form
}

export const ConvidarPessoa = {
  name: 'Convidar pessoa',
  render: () => ({
    components: { Button, Input, FormDialog, FormField, FieldGroup, RadioGroup, RadioGroupItem },
    setup: () => {
      const open = ref(false)
      const form = fakeForm({ email: '', role: 'editor' })
      const sent = ref('')
      const submit = () => {
        form.errors = form.email.includes('@') ? {} : { email: 'Informe um e-mail válido, como nome@example.com.' }
        if (form.errors.email) return
        form.processing = true
        setTimeout(() => { form.processing = false; open.value = false; sent.value = form.email; form.email = '' }, 1200)
      }
      return { open, form, submit, sent }
    },
    template: `
      <Button @click="open = true">Convidar pessoa</Button>
      <p v-if="sent" class="mt-3 text-sm" role="status">Convite enviado para {{ sent }}</p>
      <FormDialog v-model:open="open" title="Convidar pessoa" description="Ela recebe um e-mail para criar a senha." submit-label="Enviar convite" :form="form" @submit="submit">
        <FormField label="E-mail" :error="form.errors.email" v-slot="{ field }"><Input v-bind="field" v-model="form.email" type="email" autocomplete="off" /></FormField>
        <FieldGroup legend="Perfil" v-slot="{ field }">
          <RadioGroup v-model="form.role" v-bind="field">
            <RadioGroupItem value="admin" label="Administrador" description="Cria projetos e convida pessoas" />
            <RadioGroupItem value="editor" label="Editor" description="Cria e edita projetos" />
          </RadioGroup>
        </FieldGroup>
      </FormDialog>`,
  }),
}
export const Remover = {
  name: 'Ação de risco',
  render: () => ({
    components: { Button, Input, FormDialog, FormField },
    setup: () => ({ open: ref(false), form: fakeForm({ reason: '' }) }),
    template: `
      <Button variant="outline" @click="open = true">Desativar organização</Button>
      <FormDialog v-model:open="open" title="Desativar a Vale Engenharia?" description="As pessoas da organização perdem o acesso até a reativação." submit-label="Desativar" destructive size="sm" :form="form" @submit="open = false">
        <FormField label="Motivo" optional v-slot="{ field }"><Input v-bind="field" v-model="form.reason" /></FormField>
      </FormDialog>`,
  }),
}

export const PainelLateral = {
  name: 'Painel lateral',
  parameters: { docs: { description: { story: 'Com `panel`: o conteúdo rola e os botões ficam presos embaixo. A lista atrás continua no lugar.' } } },
  render: () => ({
    components: { Button, Input, FormDialog, FormField, Checkbox, RichTextEditor },
    setup: () => ({ open: ref(false), form: fakeForm({ question: 'Posso exportar o relatório?', answer: '<p>Sim, em PDF ou planilha.</p>', is_active: true }) }),
    template: `
      <Button @click="open = true">Editar pergunta</Button>
      <FormDialog v-model:open="open" panel title="Editar pergunta" submit-label="Salvar pergunta" :form="form" @submit="open = false">
        <FormField label="Pergunta" v-slot="{ field }"><Input v-bind="field" v-model="form.question" /></FormField>
        <FormField label="Resposta" v-slot="{ field }"><RichTextEditor v-bind="field" v-model="form.answer" aria-label="Resposta" /></FormField>
        <FormField label="Publicada" inline v-slot="{ field }"><Checkbox v-bind="field" v-model="form.is_active" /></FormField>
      </FormDialog>`,
  }),
}
