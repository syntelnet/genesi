import { ref } from 'vue'
import { InlineLoading } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Andamento curto de uma ação, no lugar dela: salvando, enviando, conferindo. Termina com o ✓ ou com o erro.',
  avoid: 'Para uma tarefa longa com porcentagem, `ProgressBar`. Para o conteúdo da tela carregando, `Skeleton`. Para um botão, a propriedade `loading` dele.',
  content: 'Gerúndio com reticências enquanto anda (**Salvando…**) e o resultado ao terminar (**Salvo**). O texto é anunciado pelo leitor de tela.',
}

export default {
  title: 'Componentes/InlineLoading',
  tags: ['stable'],
  component: InlineLoading,
  parameters: { docs: { guide, description: { component: 'Situação de uma ação no lugar onde ela acontece. O leitor de tela ouve cada troca. Texto sempre junto do ícone.' } } },
}

export const Estados = {
  render: () => ({
    components: { InlineLoading },
    template: `
      <div class="flex flex-col gap-4">
        <InlineLoading status="active" text="Buscando o endereço pelo CEP…" />
        <InlineLoading status="finished" text="Endereço encontrado" />
        <InlineLoading status="error" text="Não foi possível consultar o CEP. Preencha o endereço à mão." />
      </div>`,
  }),
}

// Do "Salvando…" ao "Salvo": o ✓ entra com um pequeno salto
export const AoSalvar = {
  name: 'Ao salvar',
  render: () => ({
    components: { InlineLoading },
    setup() {
      const status = ref('')
      const save = () => {
        status.value = 'active'
        setTimeout(() => (status.value = 'finished'), 900)
      }
      return { status, save }
    },
    template: `
      <div class="flex h-10 items-center gap-6">
        <button type="button" class="h-10 bg-primary px-4 text-sm text-primary-foreground hover:bg-primary-hover" @click="save">Salvar</button>
        <InlineLoading v-if="status" :status="status" :text="status === 'active' ? 'Salvando…' : 'Salvo'" />
      </div>`,
  }),
}
