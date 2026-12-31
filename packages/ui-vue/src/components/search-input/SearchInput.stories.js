import { ref } from 'vue'
import { SearchInput } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Busca numa janela, num painel ou numa lista curta, filtrando enquanto se digita.',
  avoid: 'Acima de uma lista grande, a busca já vem na `ListToolbar`. Para escolher um valor de uma lista com busca, `Combobox`.',
  keyboard: [
    ['Tab', 'Chega ao controle'],
    ['Esc', 'Limpa a busca'],
  ],
  content: 'O rótulo diz o que se busca (**Buscar pessoa**) e serve de exemplo no campo. Sem resultado, mostre um `EmptyState` com a opção de limpar.',
}

export default {
  id: 'componentes-searchinput',
  title: 'Componentes/Formulários/SearchInput',
  tags: ['stable'],
  component: SearchInput,
  parameters: { docs: { guide, description: { component: 'Busca dentro de uma janela, de um painel ou de uma lista curta. Esc ou o X limpam. Acima de listas grandes, a busca já vem na `ListToolbar`. O texto do rótulo serve de exemplo dentro do campo.' } } },
}

const render = (props = {}) => () => ({
  components: { SearchInput },
  setup: () => ({ value: ref(props.value ?? ''), props }),
  template: '<div class="max-w-md"><SearchInput v-model="value" :label="props.label ?? \'Buscar cliente\'" :size="props.size" :disabled="props.disabled" /></div>',
})

export const Padrao = { name: 'Padrão', render: render() }
export const Preenchido = { render: render({ value: 'acme co' }) }
export const Grande = { render: render({ size: 'lg', label: 'Buscar ícone' }) }
export const Desabilitado = { render: render({ disabled: true }) }
export const SobreUmaCamada = {
  name: 'Sobre uma camada',
  render: () => ({ components: { SearchInput }, setup: () => ({ value: ref('') }), template: '<div class="on-layer max-w-md bg-layer p-4"><SearchInput v-model="value" label="Buscar pessoa" /></div>' }),
}
