import { ref } from 'vue'
import { List, Map } from 'lucide-vue-next'
import { ContentSwitcher } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Troca a forma de ver o mesmo conteúdo, com uma opção sempre escolhida: dia, semana ou mês; lista ou grade.',
  avoid: 'Para conteúdos diferentes, `Tabs`. Para escolha num formulário, `RadioGroup`. Mais de cinco opções não cabem: use `Select`.',
  keyboard: [
    ['Tab', 'Chega à opção escolhida'],
    ['Setas', 'Trocam a opção'],
  ],
  content: 'Uma ou duas palavras por opção, no mesmo formato (**Dia**, **Semana**, **Mês**). `label` diz o que muda: **Período do gráfico**.',
}

export default {
  id: 'componentes-contentswitcher',
  title: 'Componentes/Navegação/ContentSwitcher',
  tags: ['stable'],
  component: ContentSwitcher,
  parameters: { docs: { guide, description: { component: 'Troca a forma de ver o mesmo conteúdo. Sempre há uma opção escolhida. Conteúdos diferentes pedem `Tabs`.' } } },
}

export const Periodo = {
  name: 'Período',
  render: () => ({
    components: { ContentSwitcher },
    setup: () => ({ value: ref('week'), options: [{ value: 'day', label: 'Dia' }, { value: 'week', label: 'Semana' }, { value: 'month', label: 'Mês' }] }),
    template: '<div class="space-y-3"><ContentSwitcher v-model="value" label="Período do gráfico" :options="options" /><p class="text-xs text-muted-foreground">Escolhido: {{ value }}</p></div>',
  }),
}
export const Pequeno = {
  render: () => ({
    components: { ContentSwitcher },
    setup: () => ({ value: ref('day'), options: [{ value: 'day', label: 'Dia' }, { value: 'week', label: 'Semana' }, { value: 'month', label: 'Mês' }] }),
    template: '<ContentSwitcher v-model="value" label="Período" size="sm" :options="options" />',
  }),
}
export const SoIcones = {
  name: 'Só ícones',
  render: () => ({
    components: { ContentSwitcher },
    setup: () => ({ value: ref('list'), options: [{ value: 'list', label: 'Lista', icon: List }, { value: 'map', label: 'Mapa', icon: Map }] }),
    template: '<ContentSwitcher v-model="value" label="Ver endereços como" hide-labels :options="options" />',
  }),
}
export const ComIcones = {
  name: 'Com ícones',
  render: () => ({
    components: { ContentSwitcher },
    setup: () => ({ value: ref('list'), options: [{ value: 'list', label: 'Lista', icon: List }, { value: 'map', label: 'Mapa', icon: Map }] }),
    template: '<ContentSwitcher v-model="value" label="Ver endereços como" :options="options" />',
  }),
}
