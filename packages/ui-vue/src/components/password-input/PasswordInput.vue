<script setup>
import { ref } from 'vue'
import { ArrowBigUpDash, Eye, EyeOff } from 'lucide-vue-next'
import { Input } from '../input'
import { useMessages } from '../../lib/messages.js'

/**
 * Senha com o botão de mostrar. Atributos (id, autocomplete, icon, aria-*) vão para o campo:
 * autocomplete="current-password" para entrar, "new-password" para criar ou trocar.
 * Com o Caps Lock ligado, um ícone aparece no campo e o leitor de tela avisa: senha errada por
 * letra maiúscula é a causa mais comum de "credenciais não correspondem".
 */
defineOptions({ inheritAttrs: false })
const m = useMessages()
const model = defineModel({ type: String, default: '' })
defineProps({ disabled: { type: Boolean, default: false } })
const shown = ref(false)
const capsLock = ref(false)
const checkCapsLock = (event) => (capsLock.value = event.getModifierState?.('CapsLock') ?? false)
</script>

<template>
  <div class="relative">
    <Input
      v-bind="$attrs"
      v-model="model"
      :type="shown ? 'text' : 'password'"
      :disabled="disabled"
      autocapitalize="off"
      spellcheck="false"
      :class="capsLock ? 'pr-[4.5rem]' : 'pr-10'"
      @keydown="checkCapsLock"
      @keyup="checkCapsLock"
      @blur="capsLock = false"
    />
    <span v-if="capsLock" class="pointer-events-none absolute inset-y-0 right-10 flex w-8 items-center justify-center text-foreground" :title="m.passwordInput.capsLock">
      <ArrowBigUpDash class="h-4 w-4" aria-hidden="true" />
    </span>
    <span class="sr-only" aria-live="polite">{{ capsLock ? 'Caps Lock ligado' : '' }}</span>
    <button
      type="button"
      :disabled="disabled"
      :aria-pressed="shown"
      :aria-label="shown ? m.passwordInput.hide : m.passwordInput.show"
      class="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground transition-colors duration-100 hover:bg-layer-hover hover:text-foreground disabled:pointer-events-none disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      @click="shown = !shown"
    >
      <component :is="shown ? EyeOff : Eye" class="h-4 w-4" aria-hidden="true" />
    </button>
  </div>
</template>
