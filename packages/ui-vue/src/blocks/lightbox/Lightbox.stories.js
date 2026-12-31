import { ref } from 'vue'
import Lightbox from './Lightbox.vue'
import { Pencil, Trash2 } from 'lucide-vue-next'
import SwitchField from '../switch-field/SwitchField.vue'
import { Button } from '../../components/button'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Imagem ampliada com os dados ao lado, aberta de um `Attachment` ou de uma miniatura.',
  avoid: 'Para vídeo, `VideoPreview`. Para um documento, abra o arquivo numa aba nova.',
  keyboard: [
    ['Seta para a direita', 'Próxima imagem'],
    ['Seta para a esquerda', 'Imagem anterior'],
    ['Esc', 'Fecha e devolve o foco a quem abriu'],
    ['Tab', 'Passa pelas ações'],
  ],
  content: 'Cada imagem com texto alternativo que diz o que mostra. Os dados (tipo, tamanho, quem enviou) vêm da tela.',
}

export default {
  id: 'padrões-lightbox',
  title: 'Componentes/Janelas e dicas/Lightbox',
  tags: ['stable'],
  component: Lightbox,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Imagem ampliada numa janela, com os dados ao lado (embaixo, no celular): os que a tela passa em `details` (tipo, tamanho, quem enviou, quando) e as dimensões, lidas da própria imagem. Com mais de uma, setas na tela e no teclado; Esc fecha. Baixar usa `download`; Abrir em nova aba, o próprio endereço. Abre a partir de um `Attachment` ou da miniatura de uma lista. O slot `actions` põe ao lado da imagem o que se faz com ela, como numa galeria de imagens publicadas.',
      },
    },
  },
}

const images = [
  { src: './exemplos/vitrine.svg', download: './exemplos/vitrine.svg', name: 'tela-do-erro.png', details: [{ key: 'type', label: 'Tipo', value: 'PNG' }, { key: 'size', label: 'Tamanho', value: '402 KB' }, { key: 'sender', label: 'Enviada por', value: 'Carla Mendes' }, { key: 'sent', label: 'Em', value: '18/12/2026 às 10:05' }] },
  { src: './exemplos/campo.svg', download: './exemplos/campo.svg', name: 'comprovante.png', details: [{ key: 'type', label: 'Tipo', value: 'PNG' }, { key: 'size', label: 'Tamanho', value: '96 KB' }, { key: 'sender', label: 'Enviada por', value: 'Rafael Costa' }, { key: 'sent', label: 'Em', value: '18/12/2026 às 11:40' }] },
  { src: './exemplos/nao-existe.png', name: 'arquivo-sumiu.png', details: [{ key: 'type', label: 'Tipo', value: 'PNG' }] },
]

const story = (list, start) => ({
  render: () => ({
    components: { Lightbox, Button },
    setup: () => ({ images: list, viewing: ref(start) }),
    template: '<div><Button variant="outline" @click="viewing = 0">Ampliar a imagem</Button><Lightbox v-model:index="viewing" :images="images" /></div>',
  }),
})

export const VariasImagens = { name: 'Várias imagens', ...story(images, null) }

export const UmaImagem = { name: 'Uma imagem', ...story(images.slice(0, 1), null) }

export const ImagemQueNaoCarrega = {
  name: 'Imagem que não carrega',
  parameters: { docs: { description: { story: 'Arquivo que sumiu do armazenamento: a janela diz que não foi possível mostrar e mantém Abrir em nova aba.' } } },
  ...story(images.slice(2), null),
}

export const ComAcoes = {
  name: 'Com ações',
  parameters: { docs: { description: { story: 'Galeria de imagens publicadas: cada imagem leva a chave de visível, que vale na hora, Editar e Excluir. O painel e a confirmação abrem por cima; ao fechá-los, volta-se à mesma imagem.' } } },
  render: () => ({
    components: { Lightbox, Button, SwitchField, Pencil, Trash2 },
    setup: () => ({ images: images.slice(0, 2), viewing: ref(null), visible: ref({ 0: true, 1: false }) }),
    template: `<div><Button variant="outline" @click="viewing = 0">Ver as imagens</Button>
      <Lightbox v-model:index="viewing" :images="images">
        <template #actions="{ index }">
          <SwitchField v-model="visible[index]" label="Visível na galeria" description="Aparece para todos que abrem a página." />
          <Button><Pencil aria-hidden="true" /> Editar imagem</Button>
          <Button variant="outline" class="hover:border-destructive hover:bg-destructive hover:text-destructive-foreground"><Trash2 aria-hidden="true" /> Excluir imagem</Button>
        </template>
      </Lightbox></div>`,
  }),
}
