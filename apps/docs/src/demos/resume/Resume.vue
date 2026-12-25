<script setup>
/**
 * Currículo de exemplo, de uma pessoa fictícia, feito para a tela e para o papel com o que o Genesi oferece em
 * público, no desenho de um currículo de referência. Cabeçalho com foto e nome grandes, idioma sob a foto e
 * imprimir ao lado do nome; coluna lateral com contatos, educação, prêmios e expertise; experiência
 * numa linha do tempo, com cargo e período ao lado. No papel: duas colunas, sem os botões, foto em preto e branco.
 * O conteúdo, nos quatro idiomas, fica em content.js; o CSS próprio é zero.
 */
import { computed, ref } from 'vue'
import { AtSign, Award, Code, Globe, GraduationCap, Lightbulb, Mail, MapPin, MessageSquare, Phone } from 'lucide-vue-next'
import { Avatar, AvatarFallback, AvatarImage, initials } from '@syntelnet/ui-vue/avatar'
import { LocaleSwitcher } from '@syntelnet/ui-vue/locale-switcher'
import { PrintButton } from '@syntelnet/ui-vue/print-button'
import { Timeline } from '@syntelnet/ui-vue/timeline'
import { Tag } from '@syntelnet/ui-vue/tag'
import { locales, cv } from './content.js'

const locale = ref(locales[0].value)
const page = computed(() => cv[locale.value])
const fullName = computed(() => `${page.value.name.first} ${page.value.name.last}`)
// A empresa é o título de cada item; cargo e período vão ao lado (slot side), o local ao lado do título (slot meta)
const jobs = computed(() => page.value.experience.map(({ company, place, ...job }) => ({ ...job, title: company, location: place })))

const contactIcons = { mail: Mail, code: Code, site: Globe, phone: Phone, profile: AtSign }
const blocks = [
  { key: 'contacts', icon: MessageSquare },
  { key: 'education', icon: GraduationCap },
  { key: 'awards', icon: Award },
  { key: 'expertise', icon: Lightbulb },
]
</script>

<template>
  <!-- Página branca na largura de uma folha, na densidade de documento (Fundamentos/Espaçamento e grade):
       passos de 4, 8 e 16 px, texto de 12 a 14 px. Na tela e no papel, o mesmo desenho -->
  <div class="min-h-screen bg-background px-4 py-6 print:min-h-0 print:p-0">
    <article :lang="locale" class="mx-auto max-w-3xl print:table print:w-full print:table-fixed">
      <!-- No papel, o conteúdo é o corpo de uma "tabela" cujo grupo de rodapé (abaixo) se repete em cada folha e
           reserva o lugar do rodapé fixo: assim o texto nunca passa por baixo dele -->
      <div class="print:table-row-group">
        <header class="flex flex-col items-center gap-8 sm:flex-row sm:items-start sm:gap-6 print:flex-row print:items-start print:gap-6">
          <!-- O idioma fica sobre a borda de baixo da foto, como no original: não soma altura ao cabeçalho -->
          <div class="relative shrink-0">
            <Avatar class="h-40 w-40 print:h-32 print:w-32">
              <AvatarImage :src="page.photo" alt="" grayscale />
              <AvatarFallback class="text-3xl">{{ initials(fullName) }}</AvatarFallback>
            </Avatar>
            <div class="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 bg-background">
              <LocaleSwitcher v-model="locale" :locales="locales" compact variant="outline" size="sm" />
            </div>
          </div>
          <div class="min-w-0 flex-1 text-center sm:text-left print:text-left">
            <div class="flex items-start justify-center gap-4 sm:justify-between print:justify-start">
              <h1 class="font-heading text-4xl uppercase leading-none">
                <span class="font-bold">{{ page.name.first }}</span> <span class="font-light">{{ page.name.last }}</span>
              </h1>
              <PrintButton :label="page.labels.print" icon-only size="sm" class="shrink-0" />
            </div>
            <p class="mt-1 font-heading text-xl font-light uppercase leading-tight text-muted-foreground">{{ page.role }}</p>
            <p class="mt-2 text-sm text-muted-foreground">{{ page.summary }}</p>
          </div>
        </header>

        <div class="mt-6 grid gap-6 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-0 print:mt-4 print:grid-cols-[11.5rem_minmax(0,1fr)] print:gap-0">
          <!-- Coluna lateral: no celular, em duas colunas; ao lado da experiência, separada por uma linha -->
          <aside class="grid grid-cols-2 content-start gap-4 md:grid-cols-1 md:border-r md:border-border md:pr-4 print:grid-cols-1 print:border-r print:border-border print:pr-4">
            <section v-for="block in blocks" :key="block.key" class="min-w-0 break-inside-avoid">
              <h2 class="flex items-center gap-2 font-heading text-base font-medium uppercase">
                <component :is="block.icon" class="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                {{ page.labels[block.key] }}
              </h2>
              <ul v-if="block.key === 'contacts'" class="mt-2 space-y-2 text-xs">
                <li v-for="item in page.contacts" :key="item.key" class="flex min-w-0 items-center gap-1.5">
                  <component :is="contactIcons[item.icon]" class="h-4 w-4 shrink-0" aria-hidden="true" />
                  <a v-if="item.href" :href="item.href" class="min-w-0 break-words underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">{{ item.label }}</a>
                  <span v-else class="min-w-0 break-words">{{ item.label }}</span>
                </li>
              </ul>
              <ul v-else-if="block.key === 'expertise'" class="mt-2 space-y-1.5 text-xs leading-snug">
                <li v-for="group in page.expertise" :key="group[0]">{{ group.join(' · ') }}</li>
              </ul>
              <ul v-else class="mt-2 space-y-2 text-sm leading-snug">
                <li v-for="entry in page[block.key]" :key="entry.key">
                  <p class="font-semibold">{{ entry.title }}</p>
                  <p class="text-muted-foreground">{{ entry.detail }}</p>
                  <p v-if="entry.period" class="text-muted-foreground">{{ entry.period }}</p>
                </li>
              </ul>
            </section>
          </aside>

          <section class="min-w-0 md:pl-4 print:pl-4">
            <h2 class="font-heading text-lg font-medium uppercase">{{ page.labels.experience }}</h2>
            <Timeline :items="jobs" :label="page.labels.experience" size="sm" class="mt-3">
              <template #side="{ item }">
                <p class="text-sm font-semibold leading-snug">{{ item.role }}</p>
                <Tag size="sm" class="mt-1 uppercase tabular-nums">{{ item.period }}</Tag>
              </template>
              <template #meta="{ item }">
                <Tag size="sm"><MapPin aria-hidden="true" />{{ item.location }}</Tag>
              </template>
              <template #body="{ item }">
                <p>{{ item.body }}</p>
                <p v-if="item.stack.length" class="text-[10px] leading-snug text-muted-foreground">{{ item.stack.join(' · ') }}</p>
              </template>
            </Timeline>
          </section>
        </div>
      </div>
      <div class="hidden print:table-footer-group" aria-hidden="true"><div class="h-10" /></div>

      <!-- Só no papel, preso ao pé da folha: fixed, na impressão, se repete no fim de cada folha -->
      <footer class="hidden border-t border-border bg-background pt-2 text-xs text-muted-foreground print:fixed print:inset-x-0 print:bottom-0 print:block">
        {{ page.labels.online }} <a :href="page.online.href" class="text-foreground">{{ page.online.label }}</a>
      </footer>
    </article>
  </div>
</template>
