<script setup>
import { useId } from 'vue'
import { Switch } from '../../components/switch'
import { renamed } from '../../lib/deprecate.js'

/**
 * Uma configuração que liga e desliga na hora, com o nome e o efeito explicados.
 * Várias em sequência formam uma lista com linhas entre elas (funções da organização, avisos por e-mail).
 * <SwitchField :model-value="team.registration_open" :loading="saving === 'registration_open'"
 * label="Inscrições abertas" description="Novas pessoas conseguem se inscrever pelo site."
 * @update:model-value="(on) => save('registration_open', on)" />
 * A mudança vale na hora: a tela salva ao trocar e confirma com um aviso rápido (Toast).
 * Para uma opção que só vale ao salvar o formulário, use Checkbox.
 */
const model = defineModel({ type: Boolean, default: false })
const props = defineProps({
  label: { type: String, required: true },
  description: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  // Por que está desabilitada: aparece no lugar da descrição
  disabledReason: { type: String, default: '' },
  // Salvando a troca: a chave espera e o texto diz "Salvando…"
  loading: { type: Boolean, default: false },
  /** Descontinuado: use loading */
  processing: { type: Boolean, default: undefined },
})
const id = useId()
const busy = renamed(props, 'processing', 'loading', 'SwitchField')
</script>

<template>
  <div class="flex items-start justify-between gap-6 border-b border-border py-4 first:border-t">
    <div class="min-w-0">
      <label :for="id" class="text-sm text-foreground" :class="disabled ? 'cursor-not-allowed' : 'cursor-pointer'">{{ label }}</label>
      <p v-if="description || (disabled && disabledReason)" :id="`${id}-description`" class="mt-0.5 text-xs text-muted-foreground">
        {{ disabled && disabledReason ? disabledReason : description }}
      </p>
    </div>
    <div class="flex shrink-0 items-center gap-3">
      <span class="w-16 text-right text-xs text-muted-foreground" aria-hidden="true">{{ busy ? 'Salvando…' : model ? 'Ligado' : 'Desligado' }}</span>
      <span class="sr-only" role="status">{{ busy ? 'Salvando…' : '' }}</span>
      <!-- Salvando, a chave ignora novos toques mas não perde o foco -->
      <Switch
        :id="id"
        :model-value="model"
        :disabled="disabled"
        :aria-busy="busy || undefined"
        :aria-describedby="description || disabledReason ? `${id}-description` : undefined"
        @update:model-value="(on) => !busy && (model = on)"
      />
    </div>
  </div>
</template>
