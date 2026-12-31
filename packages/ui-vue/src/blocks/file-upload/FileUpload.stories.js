import { ref } from 'vue'
import FileUpload from './FileUpload.vue'
import FormField from '../form-field/FormField.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Enviar um ou mais arquivos, arrastando ou escolhendo, com conferência de tipo e tamanho antes do envio.',
  avoid: 'Para mostrar um arquivo já enviado, `Attachment`. Para anexo de mensagem, o próprio `MessageComposer`.',
  keyboard: [
    ['Tab', 'Chega ao controle'],
    ['Enter', 'Abre a escolha de arquivo'],
    ['Espaço', 'Abre a escolha de arquivo'],
  ],
  content: 'A ajuda diz tipos e tamanho antes do erro: **PNG ou JPG, até 5 MB.** O erro diz o que fazer: **Arquivo maior que 5 MB. Escolha um menor.**',
}

export default {
  id: 'padrões-fileupload',
  title: 'Componentes/Formulários/FileUpload',
  tags: ['stable'],
  component: FileUpload,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Envio de arquivo: arrastar e soltar ou escolher. Confere tipo (`accept`) e tamanho (`max-size`, em MB) antes de enviar e explica o problema em português. Imagens ganham prévia. `current` mostra o arquivo já salvo até ser trocado; com um arquivo só, a área de arrastar dá lugar à linha dele, e soltar um arquivo sobre a linha troca o salvo. `progress` (0 a 100) mostra o envio; no Inertia, `form.progress?.percentage`. Vai dentro de um `FormField`, que liga rótulo, ajuda e erro ao campo.',
      },
    },
  },
}

// Arquivos de exemplo feitos no navegador, para as histórias
const png = () => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#161616'
  ctx.fillRect(0, 0, 96, 96)
  ctx.fillStyle = '#fff'
  ctx.fillRect(24, 24, 48, 48)
  const bytes = atob(canvas.toDataURL('image/png').split(',')[1])
  return new File([Uint8Array.from(bytes, (c) => c.charCodeAt(0))], 'logo.png', { type: 'image/png' })
}
const pdf = () => new File(['%PDF-1.4 exemplo'], 'estatuto-social.pdf', { type: 'application/pdf' })

const render = (props, initial = () => null) => () => ({
  components: { FileUpload, FormField },
  setup: () => ({ file: ref(initial()) }),
  template: `<div class="max-w-md"><FormField label="Logotipo" description="Aparece no perfil, ao lado do nome." v-slot="{ field }">
    <FileUpload v-bind="field" v-model="file" accept="image/png,image/jpeg" accept-label="PNG ou JPG" :max-size="2" ${props} />
  </FormField></div>`,
})

export const Vazio = { render: render('') }
export const Escolhido = { render: render('', png) }
export const Enviando = { render: render(':progress="45"', png) }
export const ArquivoAtual = {
  name: 'Arquivo atual',
  parameters: { docs: { description: { story: 'Sem a área de arrastar: a linha do salvo ocupa menos espaço. Para trocar, Trocar ou soltar outro arquivo sobre a linha.' } } },
  render: render('current="./exemplos/logo.svg"'),
}
// O salvo pode ser tirado sem pôr outro: a tela esconde o atual e avisa o servidor ao salvar
export const RemoverAtual = {
  name: 'Remover o atual',
  render: () => ({
    components: { FileUpload, FormField },
    setup: () => ({ file: ref(null), current: ref('./exemplos/logo.svg') }),
    template: `<div class="max-w-md"><FormField label="Imagem da categoria" optional v-slot="{ field }">
      <FileUpload v-bind="field" v-model="file" accept="image/png,image/jpeg,image/webp" accept-label="PNG, JPG ou WebP" :max-size="2" :current="current" removable @remove-current="current = null" />
    </FormField></div>`,
  }),
}
export const ComErro = {
  name: 'Com erro do servidor',
  render: () => ({
    components: { FileUpload, FormField },
    setup: () => ({ file: ref(null) }),
    template: `<div class="max-w-md"><FormField label="Logotipo" error="Envie o logotipo." v-slot="{ field }">
      <FileUpload v-bind="field" v-model="file" accept="image/png,image/jpeg" accept-label="PNG ou JPG" :max-size="2" />
    </FormField></div>`,
  }),
}
export const Varios = {
  name: 'Vários arquivos',
  render: () => ({
    components: { FileUpload, FormField },
    setup: () => ({ files: ref([pdf(), png()]) }),
    template: `<div class="max-w-md"><FormField label="Anexos" optional v-slot="{ field }">
      <FileUpload v-bind="field" v-model="files" multiple accept="image/*,.pdf" accept-label="imagem ou PDF" :max-files="5" />
    </FormField></div>`,
  }),
}
export const Desativado = { render: render('disabled') }

// Imagem larga feita no navegador: mostra o corte na proporção pedida
const wide = () => {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 200
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#161616'
  ctx.fillRect(0, 0, 640, 200)
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 40px sans-serif'
  ctx.fillText('Promoção de verão', 40, 115)
  const bytes = atob(canvas.toDataURL('image/png').split(',')[1])
  return new File([Uint8Array.from(bytes, (c) => c.charCodeAt(0))], 'capa.png', { type: 'image/png' })
}
export const Proporcao = {
  name: 'Imagem com proporção',
  parameters: { docs: { description: { story: 'Com `ratio`, a prévia aparece grande e na proporção em que a imagem será usada, para conferir o corte antes de salvar. `recommended` entra na dica. Use em capa, destaque e logotipo.' } } },
  render: () => ({
    components: { FileUpload, FormField },
    setup: () => ({ file: ref(wide()) }),
    template: `<div class="max-w-2xl"><FormField label="Imagem de capa" description="Aparece no topo da página, em telas largas." v-slot="{ field }">
      <FileUpload v-bind="field" v-model="file" accept="image/png,image/jpeg,image/webp" accept-label="PNG, JPG ou WebP" :max-size="3" ratio="16/5" recommended="1920 × 600 px" />
    </FormField></div>`,
  }),
}
export const LogoQuadrado = {
  name: 'Imagem com proporção (logo salvo)',
  render: () => ({
    components: { FileUpload, FormField },
    setup: () => ({ file: ref(null) }),
    template: `<div class="max-w-xs"><FormField label="Ícone" v-slot="{ field }">
      <FileUpload v-bind="field" v-model="file" accept="image/png,image/svg+xml" accept-label="PNG ou SVG" :max-size="1" ratio="1/1" recommended="512 × 512 px" current="./exemplos/logo.svg" />
    </FormField></div>`,
  }),
}
