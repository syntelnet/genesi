<script setup>
import { computed } from 'vue'
import Attachment from '../attachment/Attachment.vue'
import { Avatar, AvatarFallback, AvatarImage, initials } from '../../components/avatar'
import { Prose } from '../../components/prose'
import { useDates } from '../../lib/dates.js'
import { statusColor } from '@syntelnet/recipes'
import { message, useMessages } from '../../lib/messages.js'
const m = useMessages()

/**
 * Linha do tempo de um atendimento, da mais antiga para a mais nova: um traço contínuo liga os
 * avatares das mensagens e os ícones das ações, do primeiro ao último item.
 * messages: [{ id, author: { name, photo? }, body, format?, created_at, staff?, team?, attachment?: { name, url, type?, size?, image? } }]
 * Anexo de imagem aparece em miniatura e, ao clicar, emite preview com a mensagem (a tela abre o Lightbox).
 * Cada mensagem é um cartão com quem escreveu, a equipe e a hora no cabeçalho.
 * format 'html': corpo já limpo no servidor, mostrado com Prose; 'text' (padrão): como foi escrito.
 * Cor só onde diz algo: quem atende tem o cabeçalho e o avatar no tom de destaque; quem é atendido, neutros.
 * staff: mensagem de quem atende, marcada com o nome da equipe (não só pela cor): a prop team ("Equipe de suporte"),
 * ou o team da própria mensagem, quando quem respondeu foi outra equipe, para onde a conversa foi encaminhada.
 * events: [{ id, who, what, created_at, icon?, tone? }]: uma linha com ícone no traço, "Ana encaminhou para o
 * Escritório Campinas". tone 'success' (resolvida) ou 'warning' (reaberta) colore o ícone.
 * Fica dentro de uma moldura de fundo card (Panel): os nós cobrem o traço com essa cor.
 *
 * Medidas: cada nó (avatar ou ícone, 32 px) fica no meio de uma faixa de 40 × 38 px, a altura do
 * cabeçalho do cartão com a borda. O traço passa a 20 px da esquerda e vai do centro do primeiro nó
 * ao centro do último; assim avatar, ícone, cabeçalho e linha ficam no mesmo eixo.
 */
const props = defineProps({
  messages: { type: Array, required: true },
  events: { type: Array, default: () => [] },
  label: { type: String, default: message('messageThread.label') },
  // Nome de quem atende, nas mensagens marcadas com staff: "Equipe de suporte"
  team: { type: String, required: true },
})
defineEmits(['preview'])

// Na ordem em que aconteceram; no mesmo instante, a mensagem antes da ação (a resposta que resolveu vem antes do "resolvida")
const items = computed(() =>
  [...props.messages.map((message) => ({ ...message, kind: 'message' })), ...props.events.map((event) => ({ ...event, kind: 'event' }))]
    .map((item, index) => ({ item, index }))
    .sort((a, b) => new Date(a.item.created_at) - new Date(b.item.created_at) || (a.item.kind === b.item.kind ? a.index - b.index : a.item.kind === 'message' ? -1 : 1))
    .map(({ item }) => item),
)

// O traço de cada item vai do centro do nó dele ao do próximo: começa no primeiro e termina no último
const CENTER = '1.1875rem' // metade da faixa do nó (38 px)
const line = (index) => {
  const last = items.value.length - 1
  if (last < 1) return null
  return { top: index === 0 ? CENTER : '0', bottom: index === last ? `calc(100% - ${CENTER})` : '0' }
}
const { formatDate, formatTime } = useDates()
const when = (date) => m.messageThread.at(formatDate(date), formatTime(date))
</script>

<template>
  <ol :aria-label="label" class="grid">
    <li v-for="(item, index) in items" :key="`${item.kind}-${item.id}`" class="relative flex gap-3 pb-6 last:pb-0">
      <span v-if="line(index)" class="absolute left-5 -ml-px w-0.5 bg-border" :style="line(index)" aria-hidden="true" />

      <span class="relative flex h-[2.375rem] w-10 shrink-0 items-center justify-center">
        <span v-if="item.kind === 'event'" class="flex h-8 w-8 items-center justify-center rounded-full border border-border-strong bg-card" aria-hidden="true">
          <component :is="item.icon" v-if="item.icon" class="h-4 w-4" :class="item.tone ? statusColor({ status: item.tone }) : 'text-muted-foreground'" />
          <span v-else class="h-1.5 w-1.5 rounded-full bg-border-strong" />
        </span>
        <Avatar v-else size="xs" class="ring-4 ring-card">
          <AvatarImage v-if="item.author?.photo" :src="item.author.photo" alt="" />
          <AvatarFallback :class="!item.staff && 'bg-layer-accent text-foreground'">{{ initials(item.author?.name) }}</AvatarFallback>
        </Avatar>
      </span>

      <p v-if="item.kind === 'event'" class="flex min-h-[2.375rem] min-w-0 flex-1 flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
        <span><span class="font-medium text-foreground">{{ item.who }}</span> {{ item.what }}</span>
        <time :datetime="item.created_at" class="ml-auto whitespace-nowrap text-xs">{{ when(item.created_at) }}</time>
      </p>

      <article
        v-else
        class="min-w-0 flex-1 border border-border bg-card"
        :aria-label="`Mensagem de ${item.author?.name ?? 'pessoa removida'}`"
      >
        <header class="flex min-h-9 flex-wrap items-center gap-x-2 gap-y-1 border-b border-border px-4 py-1.5 text-sm" :class="item.staff && 'bg-accent'">
          <span class="font-medium text-foreground">{{ item.author?.name ?? m.messageThread.removedPerson }}</span>
          <span v-if="item.staff" class="text-xs font-medium text-accent-foreground">{{ item.team || team }}</span>
          <time :datetime="item.created_at" class="ml-auto whitespace-nowrap text-xs text-muted-foreground">{{ when(item.created_at) }}</time>
        </header>
        <div class="px-4 py-3">
          <Prose
            v-if="item.format === 'html'"
            :html="item.body"
            size="sm"
            class="max-w-none break-words text-foreground [&>:first-child]:mt-0 [&>:last-child]:mb-0 [&_li>p]:my-0 [&_li]:my-0.5 [&_ol]:my-2 [&_ul]:my-2"
          />
          <div v-else class="whitespace-pre-line break-words text-sm leading-6 text-foreground">{{ item.body }}</div>
        </div>
        <footer v-if="item.attachment" class="border-t border-border px-4 py-3">
          <Attachment v-bind="item.attachment" :thumbnail-size="item.attachment.image ? 'lg' : 'sm'" class="w-auto max-w-full" @preview="$emit('preview', item)" />
        </footer>
      </article>
    </li>
  </ol>
</template>
