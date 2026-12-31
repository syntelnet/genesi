import VideoPreview from './VideoPreview.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Vídeo como miniatura com título; o player só carrega quando a pessoa pede.',
  avoid: 'Para imagem ampliada, `Lightbox`. Vídeo que começa sozinho, nunca.',
  keyboard: [
    ['Tab', 'Chega ao controle'],
    ['Enter', 'Abre o vídeo'],
    ['Esc', 'Fecha e devolve o foco a quem abriu'],
  ],
  content: 'Título diz o assunto e, se ajudar, a duração: **Como cadastrar (2 min)**.',
}

export default {
  id: 'padrões-videopreview',
  title: 'Componentes/Mídia/VideoPreview',
  tags: ['stable'],
  component: VideoPreview,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Vídeo do YouTube como miniatura com título: o clique abre o vídeo numa janela (`video-id` é o código do vídeo, o que vem depois de `v=` no endereço). O player só carrega quando a pessoa pede, e a miniatura tem proporção fixa, sem nada pulando ao carregar. ' +
          'Sem `video-id`, a miniatura vem no slot `thumbnail` e a janela mostra só o slot padrão, que recebe `close`: assim uma animação explicativa (`MotionPlayer` com `closable`) abre como um vídeo. ' +
          '`compact` mostra só a miniatura, para ficar ao lado de um título.',
      },
      source: { code: '<VideoPreview video-id="CODIGO_DO_VIDEO" title="Veja como cadastrar" description="Passo a passo em dois minutos." />' },
    },
  },
}

const thumbnail = `<template #thumbnail><span class="flex h-full w-full items-center justify-center bg-primary font-heading text-sm font-semibold text-primary-foreground">Como funciona</span></template>`
const content = `<template #default="{ close }"><div class="grid gap-4 p-6"><p class="text-sm">Aqui entra a animação ou o conteúdo da janela.</p><button type="button" class="justify-self-start text-sm text-link underline" @click="close">Fechar</button></div></template>`

export const Padrao = {
  name: 'Padrão',
  render: () => ({
    components: { VideoPreview },
    template: `<div class="max-w-2xl"><VideoPreview title="Veja como cadastrar" description="Passo a passo em dois minutos.">${thumbnail}${content}</VideoPreview></div>`,
  }),
}

export const SemDescricao = {
  name: 'Sem descrição, no celular',
  parameters: { viewport: { defaultViewport: 'mobile' } },
  render: () => ({
    components: { VideoPreview },
    template: `<div class="max-w-xs"><VideoPreview title="Veja como cadastrar">${thumbnail}${content}</VideoPreview></div>`,
  }),
}

export const Compacto = {
  name: 'Compacto, ao lado do título',
  parameters: { docs: { description: { story: '`compact`: só a miniatura. O título vira o nome do botão para o leitor de tela e aparece ao parar o mouse.' } } },
  render: () => ({
    components: { VideoPreview },
    template: `<div class="flex max-w-2xl items-start justify-between gap-4">
      <div><h2 class="font-heading text-xl font-semibold">Endereço de entrega</h2><p class="mt-1 text-sm text-muted-foreground">Usado nos pedidos e nas notas fiscais.</p></div>
      <VideoPreview title="Veja como cadastrar" compact>${thumbnail}${content}</VideoPreview>
    </div>`,
  }),
}
