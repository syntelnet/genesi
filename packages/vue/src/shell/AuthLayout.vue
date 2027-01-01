<script setup>
import { filled } from './content.js'

/**
 * Telas de entrada (entrar, cadastrar, criar e recuperar senha, código de dois fatores, avisos de página inteira):
 * cartão no centro sobre o fundo do projeto. No alto do cartão, o logotipo à esquerda e o título e a descrição à
 * direita, para o logotipo não ocupar uma linha só para ele.
 *
 *   <AuthLayout title="Entrar" description="Use o e-mail cadastrado.">
 *     <template #logo><MeuLogo /></template>
 *     <template #background><MeuFundo /></template>
 *     <form>…</form>
 *     <template #footer>Ainda não tem conta? <TextLink href="/cadastro">Cadastre-se</TextLink></template>
 *     <template #brand><MinhaAssinatura /></template>
 *   </AuthLayout>
 *
 * O título é o h1 da página. Os espaços são justos no celular, para a tela de entrar caber sem rolar até em
 * 360 × 640. wide: cartão largo, para um cadastro. #aside: peça pequena depois do título (um vídeo de instruções),
 * só a partir de 640 px. Sem #background, o fundo é o bg-page do tema. Campos com size="lg" e botão principal h-14.
 */
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  wide: { type: Boolean, default: false },
})
</script>

<template>
  <div class="relative isolate flex min-h-dvh flex-col bg-page px-4 pb-5 pt-3 sm:px-6 sm:py-6">
    <div v-if="filled($slots.background)" class="fixed inset-0 -z-10" aria-hidden="true"><slot name="background" /></div>

    <main class="flex flex-1 items-center justify-center">
      <div class="w-full bg-background px-5 py-6 text-foreground shadow-lg sm:px-10 sm:py-8" :class="wide ? 'max-w-2xl' : 'max-w-md'">
        <div class="flex items-center justify-between gap-4">
          <div v-if="filled($slots.logo)" class="shrink-0 [&>*]:h-7 sm:[&>*]:h-9"><slot name="logo" /></div>
          <div class="min-w-0 flex-1" :class="filled($slots.logo) && 'text-right'">
            <h1 class="font-heading text-xl font-semibold leading-tight sm:text-[28px]">{{ title }}</h1>
            <p v-if="description" class="mt-1 text-balance text-xs text-muted-foreground">{{ description }}</p>
          </div>
          <div v-if="filled($slots.aside)" class="hidden shrink-0 sm:block"><slot name="aside" /></div>
        </div>
        <div class="mt-6"><slot /></div>
        <div v-if="filled($slots.footer)" class="mt-5 text-sm text-muted-foreground sm:mt-6"><slot name="footer" /></div>
      </div>
    </main>

    <footer v-if="filled($slots.brand)" class="flex justify-center pt-2 sm:pt-5"><slot name="brand" /></footer>
  </div>
</template>
