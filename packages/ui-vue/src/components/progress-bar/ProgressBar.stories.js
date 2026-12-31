import { onMounted, onUnmounted, ref } from 'vue'
import { reducedMotion } from '@syntelnet/core/motion'
import { ProgressBar } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Andamento de uma tarefa demorada: importação, envio de arquivo, processamento. Com `value` null quando não se sabe quanto falta.',
  avoid: 'Para uma ação de poucos segundos, `InlineLoading`. Para o conteúdo da tela carregando, `Skeleton`.',
  content: 'O rótulo diz a tarefa (**Importando planilha**) e a descrição, o quanto já foi: **126 de 300 linhas**. Ao terminar, diga o resultado e o próximo passo.',
}

export default {
  id: 'componentes-progressbar',
  title: 'Componentes/Feedback/ProgressBar',
  tags: ['stable'],
  component: ProgressBar,
  parameters: { docs: { guide, description: { component: 'Andamento de uma tarefa demorada. Com `value` null, a barra corre enquanto não se sabe quanto falta. Termina com `status` success ou error e a mensagem em `description`.' } } },
}

const render = (props) => () => ({ components: { ProgressBar }, setup: () => ({ props }), template: '<div class="max-w-md"><ProgressBar v-bind="props" /></div>' })

export const EmAndamento = { name: 'Em andamento', render: render({ label: 'Importando contatos', value: 42, description: '126 de 300 linhas' }) }
export const SemPrevisao = { name: 'Sem previsão', render: render({ label: 'Preparando a planilha', value: null, description: 'Avisamos por e-mail quando terminar.' }) }
export const Concluido = { name: 'Concluído', render: render({ label: 'Importando contatos', value: 100, status: 'success', description: '300 contatos importados' }) }
export const ComErro = { name: 'Com erro', render: render({ label: 'Importando contatos', value: 60, status: 'error', description: 'A linha 181 tem um e-mail inválido. Corrija e envie de novo.' }) }
export const Animado = {
  render: () => ({
    components: { ProgressBar },
    setup: () => {
      const value = ref(0)
      let timer
      onMounted(() => {
        // Com menos movimento, e nas fotos, a barra fica parada
        if (reducedMotion()) value.value = 60
        else timer = setInterval(() => (value.value = value.value >= 100 ? 0 : value.value + 5), 300)
      })
      onUnmounted(() => clearInterval(timer))
      return { value }
    },
    template: '<div class="max-w-md"><ProgressBar label="Enviando fotos" :value="value" /></div>',
  }),
}
