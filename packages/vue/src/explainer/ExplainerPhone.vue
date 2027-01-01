<script setup>
import { computed } from 'vue'
import { Lock, RotateCw, Signal, Wifi, BatteryFull } from '@lucide/vue'
import { PHONE, PHONE_FRAME, PHONE_PAGE_HEIGHT } from './explainer'
import { useMessages } from '../lib/messages.js'
const m = useMessages()

/**
 * Celular das animações explicativas (versão em pé): o aparelho, a barra de status, a barra de endereço
 * e a página (slot padrão), desenhada com 390 px de largura e encolhida para caber na tela.
 * keyboard: o teclado do aparelho, 'text' ou 'numeric', que sobe sobre a página (shown, de 0 a 1).
 * #overlay: o que fica por cima da tela, como o aviso de um e-mail novo.
 */
const props = defineProps({
  host: { type: String, required: true },
  surface: { type: String, default: 'bg-background' },
  keyboard: { type: String, default: 'text' },
  shown: { type: Number, default: 0 },
})

const screen = { width: PHONE.width - 2 * PHONE.bezel, height: PHONE.height - 2 * PHONE.bezel }
const LETTERS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
const DIGITS = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['', '0', '⌫']]
const KEYBOARD_HEIGHT = 216
const keyboardStyle = computed(() => ({ height: `${KEYBOARD_HEIGHT}px`, transform: `translateY(${(1 - props.shown) * (KEYBOARD_HEIGHT + 8)}px)` }))
</script>

<template>
  <div class="absolute rounded-[44px] bg-foreground shadow-2xl ring-1 ring-border-strong" :style="{ left: `${PHONE.left}px`, top: `${PHONE.top}px`, width: `${PHONE.width}px`, height: `${PHONE.height}px` }">
    <div class="absolute overflow-hidden rounded-[34px] bg-background" :style="{ left: `${PHONE.bezel}px`, top: `${PHONE.bezel}px`, width: `${screen.width}px`, height: `${screen.height}px` }">
      <!-- Barra de status -->
      <div class="flex items-center justify-between px-7 text-xs font-semibold text-foreground" :style="{ height: `${PHONE.status}px` }">
        <span>9:41</span>
        <span class="h-5 w-24 rounded-full bg-foreground" />
        <span class="flex items-center gap-1"><Signal class="h-3 w-3" /><Wifi class="h-3 w-3" /><BatteryFull class="h-3.5 w-3.5" /></span>
      </div>
      <!-- Barra de endereço -->
      <div class="flex items-center px-3" :style="{ height: `${PHONE.address}px` }">
        <span class="flex h-9 flex-1 items-center justify-center gap-1.5 bg-layer px-3 text-xs text-foreground">
          <Lock class="h-3 w-3 text-muted-foreground" />{{ host }}
          <RotateCw class="ml-auto h-3.5 w-3.5 text-muted-foreground" />
        </span>
      </div>
      <!-- A página, em 390 px de largura -->
      <div class="relative overflow-hidden" :class="surface" :style="{ height: `${screen.height - PHONE.status - PHONE.address}px` }">
        <div class="absolute left-0 top-0 w-[390px] origin-top-left" :style="{ height: `${PHONE_PAGE_HEIGHT}px`, transform: `scale(${PHONE_FRAME.scale})` }">
          <slot />
        </div>
      </div>

      <!-- Teclado do aparelho -->
      <div v-if="shown > 0" class="absolute inset-x-0 bottom-0 bg-layer-accent px-1.5 pt-2" :style="keyboardStyle">
        <template v-if="keyboard === 'numeric'">
          <div v-for="(row, index) in DIGITS" :key="index" class="mb-1.5 grid grid-cols-3 gap-1.5">
            <span v-for="key in row" :key="key" class="flex h-11 items-center justify-center text-xl" :class="key && 'bg-background shadow-sm'">{{ key }}</span>
          </div>
        </template>
        <template v-else>
          <div v-for="(row, index) in LETTERS" :key="row" class="mb-2.5 flex justify-center gap-1.5" :class="index === 2 && 'px-8'">
            <span v-for="key in row" :key="key" class="flex h-10 flex-1 items-center justify-center bg-background text-base shadow-sm">{{ key }}</span>
          </div>
          <div class="flex gap-1.5">
            <span class="flex h-10 w-20 items-center justify-center bg-border text-sm">123</span>
            <span class="flex h-10 flex-1 items-center justify-center bg-background text-sm shadow-sm">{{ m.explainerPhone.space }}</span>
            <span class="flex h-10 w-20 items-center justify-center bg-primary text-sm text-primary-foreground">{{ m.explainerPhone.go }}</span>
          </div>
        </template>
      </div>

      <slot name="overlay" />
    </div>
  </div>
</template>
