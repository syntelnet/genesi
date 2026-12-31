// Documentos feitos para a tela e para o papel, de uma pessoa fictícia. Ctrl+P (⌘P no Mac) mostra a folha.
import Resume from './resume/Resume.vue'

export default {
  id: 'modelos-documentos',
  title: 'Outros formatos/Documentos',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
}

export const CurriculoParaImprimir = {
  name: 'Currículo',
  render: () => ({ components: { Resume }, template: '<Resume />' }),
}
