import { ref } from 'vue'
import { Combobox } from '.'
import FormField from '../../blocks/form-field/FormField.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Escolher uma entre muitas opções, digitando para achar: organizações, cidades, pessoas.',
  avoid: 'Até umas 15 opções fixas, `Select`. Para filtrar uma lista que já está na tela, `SearchInput`.',
  keyboard: [
    ['Letras', 'Filtram a lista'],
    ['Seta para baixo', 'Abre a lista e passa à próxima opção'],
    ['Seta para cima', 'Opção anterior'],
    ['Enter', 'Escolhe a opção marcada'],
    ['Esc', 'Fecha a lista'],
  ],
  content: 'Lista vazia diz o que foi buscado: Nenhuma cidade com "acme". A busca ignora acento e maiúscula.',
}

export default {
  id: 'componentes-combobox',
  title: 'Componentes/Formulários/Combobox',
  tags: ['stable'],
  component: Combobox,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Lista com busca, para muitas opções: organizações, cidades, pessoas. Até umas 15 opções fixas, use `Select`. A busca ignora acento e maiúscula e aceita palavras fora de ordem ("sao jose" encontra "São José dos Campos"). Mostra as primeiras 100 opções que batem e avisa quantas faltam. Com `remote`, a busca vai ao servidor: o componente emite `search` já com espera de 300 ms.',
      },
    },
  },
}

const cities = [
  'São Paulo', 'São José dos Campos', 'São José do Rio Preto', 'Santos', 'Campinas', 'Ribeirão Preto', 'Sorocaba',
  'Guarulhos', 'Osasco', 'Santo André', 'São Bernardo do Campo', 'Jundiaí', 'Piracicaba', 'Bauru', 'Marília',
  'Presidente Prudente', 'Araraquara', 'São Carlos', 'Franca', 'Taubaté',
].map((name, i) => ({ value: String(3500000 + i), label: name, description: 'SP' }))

const teams = Array.from({ length: 714 }, (_, i) => ({
  value: i + 1,
  label: i === 0 ? 'Sede' : `Escritório ${cities[i % cities.length].label} ${Math.ceil(i / 20)}`,
  description: i === 0 ? 'Principal' : 'Escritório',
}))

export const Simples = {
  render: () => ({
    components: { Combobox, FormField },
    setup: () => ({ value: ref('3500001'), cities }),
    template: `<div class="max-w-sm"><FormField label="Cidade" v-slot="{ field }">
      <Combobox v-bind="field" v-model="value" :options="cities" placeholder="Escolha a cidade" search-placeholder="Buscar cidade" />
    </FormField><p class="mt-4 text-xs text-muted-foreground">Valor: {{ value }}</p></div>`,
  }),
}

export const MuitasOpcoes = {
  name: 'Muitas opções (714 organizações)',
  render: () => ({
    components: { Combobox, FormField },
    setup: () => ({ value: ref(null), teams }),
    template: `<div class="max-w-sm"><FormField label="Organização" v-slot="{ field }">
      <Combobox v-bind="field" v-model="value" :options="teams" placeholder="Todas as organizações" search-placeholder="Buscar organização" clearable />
    </FormField></div>`,
  }),
}

export const Varias = {
  name: 'Várias escolhas',
  render: () => ({
    components: { Combobox, FormField },
    setup: () => ({ value: ref(['3500000', '3500003']), cities }),
    template: `<div class="max-w-sm"><FormField label="Cidades atendidas" description="Sem escolha, vale para todas." v-slot="{ field }">
      <Combobox v-bind="field" v-model="value" :options="cities" multiple clearable placeholder="Todas as cidades" search-placeholder="Buscar cidade" />
    </FormField></div>`,
  }),
}

export const BuscaNoServidor = {
  name: 'Busca no servidor',
  render: () => ({
    components: { Combobox, FormField },
    setup: () => {
      const options = ref(teams.slice(0, 20))
      const loading = ref(false)
      const search = (term) => {
        loading.value = true
        setTimeout(() => {
          const t = term.toLowerCase()
          options.value = teams.filter((o) => o.label.toLowerCase().includes(t)).slice(0, 20)
          loading.value = false
        }, 600)
      }
      return { value: ref(null), options, loading, search }
    },
    template: `<div class="max-w-sm"><FormField label="Organização" v-slot="{ field }">
      <Combobox v-bind="field" v-model="value" :options="options" :loading="loading" remote @search="search" placeholder="Escolha a organização" />
    </FormField></div>`,
  }),
}

export const Estados = {
  render: () => ({
    components: { Combobox, FormField },
    setup: () => ({ cities }),
    template: `<div class="grid max-w-2xl gap-6 sm:grid-cols-2">
      <FormField label="Cidade" error="Escolha a cidade do endereço." v-slot="{ field }"><Combobox v-bind="field" :options="cities" placeholder="Escolha a cidade" /></FormField>
      <FormField label="Cidade" description="Escolha o estado antes." v-slot="{ field }"><Combobox v-bind="field" :options="[]" placeholder="Escolha a cidade" disabled /></FormField>
    </div>`,
  }),
}
