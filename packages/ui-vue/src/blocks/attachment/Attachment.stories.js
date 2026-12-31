import Attachment from './Attachment.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Um arquivo anexado, para abrir ou baixar: imagem com miniatura, documento com o ícone do tipo.',
  avoid: 'Para enviar um arquivo, `FileUpload`. Para a imagem ampliada, `Lightbox`, aberto a partir daqui.',
  keyboard: [
    ['Tab', 'Chega ao controle'],
    ['Enter', 'Abre a imagem ou o arquivo'],
  ],
  content: 'Nome do arquivo como foi enviado, com tipo e tamanho (**PDF · 2,4 MB**). O leitor de tela ouve a ação e o nome.',
}

export default {
  id: 'padrões-attachment',
  title: 'Componentes/Dados/Attachment',
  tags: ['stable'],
  component: Attachment,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Um anexo, como botão ou link inteiro: imagem com miniatura, que emite `preview` para a tela abrir o `Lightbox`; outro arquivo com o ícone do tipo, que abre em nova aba. Mostra tipo e tamanho; `detail` acrescenta quem enviou e quando. `thumbnail-size="lg"` é a miniatura grande, para o anexo dentro da mensagem.',
      },
    },
  },
  args: { name: 'tela-do-erro.png', url: './exemplos/vitrine.svg', type: 'PNG', size: 412000, image: true, detail: 'Carla Mendes, 18/12/2026' },
}

export const Imagem = {}

export const ImagemGrande = { name: 'Imagem grande (na mensagem)', args: { thumbnailSize: 'lg', detail: '' } }

export const Arquivos = {
  name: 'Arquivos',
  render: () => ({
    components: { Attachment },
    setup: () => ({
      files: [
        { name: 'contrato.pdf', type: 'PDF', size: 245760 },
        { name: 'contrato-social.docx', type: 'DOCX', size: 88000 },
        { name: 'fotos-da-fachada.zip', type: 'ZIP', size: 7340032 },
        { name: 'anexo-antigo.bin', type: '', size: null },
      ],
    }),
    template: `<ul class="grid max-w-sm divide-y divide-border border border-border bg-card">
      <li v-for="file in files" :key="file.name" class="px-4 py-3"><Attachment v-bind="file" url="#" detail="Carla Mendes, 18/12/2026" /></li>
    </ul>`,
  }),
}
