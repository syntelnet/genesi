<script setup>
/**
 * Página institucional de exemplo, de uma empresa fictícia, feita só com o que o Genesi oferece em público
 * (componentes, padrões, tokens e as classes do Tailwind com o preset). O conteúdo fica em content.js.
 * O CSS próprio desta página é zero: cada classe abaixo é um utilitário do preset.
 */
import { reactive, ref } from 'vue'
import { ArrowRight, GitBranch, Mail, MapPin, MessageCircle, Quote } from 'lucide-vue-next'
import { Button } from '@syntelnet/ui-vue/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@syntelnet/ui-vue/card'
import { Container } from '@syntelnet/ui-vue/container'
import { Input } from '@syntelnet/ui-vue/input'
import { Textarea } from '@syntelnet/ui-vue/textarea'
import { Separator } from '@syntelnet/ui-vue/separator'
import { TextLink } from '@syntelnet/ui-vue/text-link'
import { Avatar, AvatarFallback } from '@syntelnet/ui-vue/avatar'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@syntelnet/ui-vue/sheet'
import { Toaster, toast } from '@syntelnet/ui-vue/toast'
import { SiteHeader } from '@syntelnet/ui-vue/site-header'
import { Hero } from '@syntelnet/ui-vue/hero'
import { ContentSection } from '@syntelnet/ui-vue/content-section'
import { Carousel } from '@syntelnet/ui-vue/carousel'
import { Metric } from '@syntelnet/ui-vue/metric'
import { MetricGroup } from '@syntelnet/ui-vue/metric-group'
import { FormField } from '@syntelnet/ui-vue/form-field'
import { Tag } from '@syntelnet/ui-vue/tag'
import * as page from './content.js'

// "Falar com a equipe": painel lateral com o formulário
const contact = ref(false)
const form = reactive({ name: '', email: '', message: '' })
function send() {
  contact.value = false
  toast({ title: 'Mensagem enviada', description: 'Respondemos em até 1 dia útil.' })
  Object.assign(form, { name: '', email: '', message: '' })
}
const year = 2026
</script>

<template>
  <div class="min-h-screen bg-background text-foreground">
    <a href="#conteudo" class="sr-only z-50 bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-2 focus:top-2">Ir para o conteúdo</a>

    <SiteHeader :items="page.nav" material="frosted" position="fixed" label="Menu principal">
      <template #brand>
        <a href="#" class="flex items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring" :aria-label="`${page.brand.name}, página inicial`">
          <img :src="page.brand.logo" alt="" width="28" height="28" class="dark:hidden" /><img :src="page.brand.logoWhite" alt="" width="28" height="28" class="hidden dark:block" />
          <span class="font-heading text-xl font-semibold tracking-wide">{{ page.brand.name }}</span>
        </a>
      </template>
      <template #top>
        <span class="flex items-center gap-4">
          <a :href="`mailto:${page.contactInfo.email}`" class="inline-flex items-center gap-1.5 hover:text-foreground hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"><Mail class="size-3.5" aria-hidden="true" /> {{ page.contactInfo.email }}</a>
          <span class="inline-flex items-center gap-1.5"><MapPin class="size-3.5" aria-hidden="true" /> {{ page.contactInfo.place }}</span>
        </span>
      </template>
      <template #actions>
        <Button size="sm" @click="contact = true">Falar com a equipe</Button>
      </template>
    </SiteHeader>

    <main id="conteudo">
      <Hero :eyebrow="page.hero.eyebrow" :title="page.hero.title" :description="page.hero.description" offset>
        <template #actions>
          <Button size="lg" @click="contact = true">Falar com a equipe</Button>
          <Button as="a" href="#servicos" size="lg" variant="outline">Ver serviços</Button>
        </template>
        <template #meta>
          <ul class="flex flex-wrap gap-2" aria-label="Áreas de atuação">
            <li v-for="tag in page.hero.tags" :key="tag"><Tag tone="outline">{{ tag }}</Tag></li>
          </ul>
        </template>
        <template #media>
          <img :src="page.hero.image.src" :alt="page.hero.image.alt" width="1200" height="900" class="aspect-[4/3] w-full object-cover" />
        </template>
      </Hero>

      <!-- As outras mensagens da abertura, numa fileira que a pessoa controla -->
      <section aria-label="Outras mensagens" class="border-y border-border bg-background">
        <Container class="py-8">
          <Carousel :label="`Mensagens da ${page.brand.name}`" counter track-class="gap-8">
            <article v-for="item in page.messages" :key="item.title" class="w-full sm:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.34rem)]">
              <h2 class="font-heading text-xl font-semibold leading-tight">{{ item.title }}</h2>
              <p class="mt-2 text-sm text-muted-foreground">{{ item.body }}</p>
            </article>
          </Carousel>
        </Container>
      </section>

      <!-- Clientes: grade parada, em tom único, no lugar da faixa que corre sozinha -->
      <section id="clientes" aria-labelledby="clientes-titulo" class="bg-background">
        <Container class="py-10">
          <h2 id="clientes-titulo" class="text-sm text-muted-foreground">Organizações que trabalham com a {{ page.brand.name }}</h2>
          <ul class="mt-6 grid grid-cols-2 items-center gap-x-8 gap-y-6 sm:grid-cols-4 lg:grid-cols-6">
            <li v-for="client in page.clients" :key="client.name" class="flex h-10 items-center justify-center"><img :src="client.logo" :alt="client.name" height="32" class="h-8 w-auto max-w-full dark:invert" loading="lazy" /></li>
          </ul>
        </Container>
      </section>

      <ContentSection
        tone="layer"
        align="center"
        eyebrow="Para quem trabalhamos"
        title="Para quem precisa entregar mudanças de verdade"
        description="Trabalhamos com equipes que já sabem aonde querem chegar e precisam de método para chegar lá."
      >
        <ul class="grid gap-4 md:grid-cols-3">
          <li v-for="item in page.audience" :key="item.title">
            <Card class="flex h-full gap-4 p-6">
              <span class="flex size-10 shrink-0 items-center justify-center bg-layer text-link"><component :is="item.icon" class="size-5" aria-hidden="true" /></span>
              <div>
                <h3 class="font-heading text-xl font-semibold leading-tight">{{ item.title }}</h3>
                <p class="mt-2 text-sm text-muted-foreground">{{ item.body }}</p>
              </div>
            </Card>
          </li>
        </ul>
      </ContentSection>

      <ContentSection split eyebrow="O problema" title="Projeto sem método vira lista de tarefas.">
        <div class="max-w-prose space-y-4 text-lg text-muted-foreground">
          <p v-for="paragraph in page.problem" :key="paragraph">{{ paragraph }}</p>
          <p class="flex items-center gap-2 pt-2 font-heading text-2xl font-semibold text-foreground">
            <GitBranch class="size-6 text-link" aria-hidden="true" /> Existe um outro caminho.
          </p>
        </div>
      </ContentSection>

      <ContentSection id="como" tone="layer" eyebrow="Como trabalhamos" title="Do objetivo ao resultado, em três passos">
        <ol class="grid gap-4 md:grid-cols-3">
          <li v-for="step in page.steps" :key="step.n">
            <Card class="h-full p-6">
              <div class="flex items-center justify-between">
                <span class="flex size-10 items-center justify-center bg-layer text-link"><component :is="step.icon" class="size-5" aria-hidden="true" /></span>
                <span class="font-heading text-2xl font-semibold tabular-nums text-muted-foreground" aria-hidden="true">{{ step.n }}</span>
              </div>
              <h3 class="mt-6 font-heading text-xl font-semibold leading-tight"><span class="sr-only">Passo {{ Number(step.n) }}: </span>{{ step.title }}</h3>
              <p class="mt-2 text-sm text-muted-foreground">{{ step.body }}</p>
            </Card>
          </li>
        </ol>
      </ContentSection>

      <ContentSection id="servicos" eyebrow="Serviços" title="Nove frentes, um mesmo método">
        <template #actions>
          <Button as="a" href="#servicos-todos" variant="outline" size="sm">Ver todos os serviços <ArrowRight aria-hidden="true" /></Button>
        </template>
        <ul class="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="item in page.services" :key="item.title" class="flex">
            <!-- O card inteiro é o link; o destaque usa a linha e a etiqueta da marca, sem fundo próprio -->
            <Card :href="item.href" class="group flex w-full flex-col border-0 p-6" :class="item.featured && 'relative shadow-[inset_0_0_0_2px_rgb(var(--link))] focus-visible:-outline-offset-4'">
              <div class="flex items-center gap-3">
                <span class="flex size-10 items-center justify-center bg-layer text-link"><component :is="item.icon" class="size-5" aria-hidden="true" /></span>
                <Tag v-if="item.featured" tone="brand">Destaque</Tag>
              </div>
              <h3 class="mt-5 font-heading text-xl font-semibold leading-tight">{{ item.title }}</h3>
              <p class="mt-2 flex-1 text-sm text-muted-foreground">{{ item.body }}</p>
              <span class="mt-6 inline-flex items-center gap-1.5 text-sm text-link" aria-hidden="true">
                Saiba mais <ArrowRight class="size-4 transition-transform duration-100 group-hover:translate-x-0.5" />
              </span>
            </Card>
          </li>
        </ul>
      </ContentSection>

      <ContentSection tone="layer" eyebrow="Resultado, não promessa" title="Números falam mais que adjetivos">
        <MetricGroup :columns="3" :label="`A ${page.brand.name} em números`">
          <Metric v-for="stat in page.stats" :key="stat.label" :label="stat.label" :value="stat.value" format="text" />
        </MetricGroup>
        <ul class="mt-4 grid gap-4 md:grid-cols-3">
          <li v-for="item in page.testimonials" :key="item.name">
            <figure class="flex h-full flex-col border border-border bg-card p-6">
              <Quote class="size-6 text-link" aria-hidden="true" />
              <blockquote class="mt-4 flex-1 text-base">{{ item.quote }}</blockquote>
              <Separator class="my-5" />
              <figcaption class="flex items-center gap-3">
                <Avatar class="size-10"><AvatarFallback>{{ item.name[0] }}</AvatarFallback></Avatar>
                <span><span class="block text-sm font-semibold">{{ item.name }}</span><span class="block text-xs text-muted-foreground">{{ item.role }}</span></span>
              </figcaption>
            </figure>
          </li>
        </ul>
        <div class="mt-8"><TextLink href="#casos" standalone>Ver casos</TextLink></div>
      </ContentSection>

      <ContentSection id="sobre" split eyebrow="Experiência" title="Método testado em projetos de todos os tamanhos">
        <template #description>
          <p>A equipe reúne consultores com <strong class="text-foreground">mais de dez anos</strong> em projetos de operação, dados e pessoas, em organizações públicas e privadas.</p>
          <p>O método é o mesmo em todo projeto: objetivo escrito, etapas curtas e um indicador conferido ao fim de cada uma.</p>
        </template>
        <template #actions><TextLink href="#equipe" standalone>Conhecer a equipe</TextLink></template>
        <ul class="divide-y divide-border border-y border-border">
          <li v-for="item in page.experience" :key="item.title" class="flex gap-4 py-5">
            <span class="flex size-10 shrink-0 items-center justify-center bg-layer text-link"><component :is="item.icon" class="size-5" aria-hidden="true" /></span>
            <div>
              <h3 class="font-semibold">{{ item.title }}</h3>
              <p class="mt-1 text-sm text-muted-foreground">{{ item.body }}</p>
            </div>
          </li>
        </ul>
      </ContentSection>

      <ContentSection
        class="dark"
        align="center"
        eyebrow="Próximo passo"
        title="Vamos conversar sobre o seu próximo projeto?"
        description="Conte o objetivo. Devolvemos um primeiro plano, com etapas e prazos."
      >
        <template #actions>
          <Button size="lg" @click="contact = true">Falar com a equipe</Button>
          <Button as="a" href="#portfolio" size="lg" variant="outline">Conhecer a gestão de portfólio</Button>
        </template>
      </ContentSection>
    </main>

    <footer class="border-t border-border bg-background">
      <Container class="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div class="max-w-xs">
          <img :src="page.brand.logo" alt="" width="32" height="32" class="dark:hidden" /><img :src="page.brand.logoWhite" alt="" width="32" height="32" class="hidden dark:block" />
          <p class="mt-4 text-sm text-muted-foreground">Consultoria em projetos, processos e dados, do planejamento ao resultado.</p>
          <Button variant="link" class="mt-3 h-auto px-0" @click="contact = true">Falar com a equipe <ArrowRight aria-hidden="true" /></Button>
        </div>
        <nav v-for="column in page.footer" :key="column.title" :aria-labelledby="`rodape-${column.title}`">
          <h2 :id="`rodape-${column.title}`" class="text-xs font-medium uppercase tracking-wider text-muted-foreground">{{ column.title }}</h2>
          <ul class="mt-4 space-y-3 text-sm">
            <li v-for="[label, href] in column.links" :key="href"><a :href="href" class="text-foreground hover:text-link hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">{{ label }}</a></li>
          </ul>
        </nav>
        <div>
          <h2 class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Contato</h2>
          <ul class="mt-4 space-y-3 text-sm">
            <li><a :href="`mailto:${page.contactInfo.email}`" class="inline-flex items-center gap-2 hover:text-link hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"><Mail class="size-4" aria-hidden="true" /> E-mail</a></li>
            <li><a :href="page.contactInfo.whatsapp" class="inline-flex items-center gap-2 hover:text-link hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"><MessageCircle class="size-4" aria-hidden="true" /> WhatsApp</a></li>
          </ul>
        </div>
      </Container>
      <Separator />
      <Container class="flex flex-col gap-3 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>© {{ year }} {{ page.brand.name }} Consultoria</p>
        <p class="flex gap-4"><a href="#privacidade" class="hover:text-foreground hover:underline">Privacidade</a><a href="#termos" class="hover:text-foreground hover:underline">Termos de uso</a></p>
      </Container>
    </footer>

    <!-- Contato rápido, preso ao canto: dois botões quadrados, sem sombra; a linha os separa do que passa atrás -->
    <aside aria-label="Contato rápido" class="fixed bottom-4 right-4 z-30 flex flex-col gap-2">
      <Button as="a" :href="page.contactInfo.whatsapp" target="_blank" rel="noopener noreferrer" icon-only variant="secondary" class="size-12 border border-border-strong" aria-label="Abrir o WhatsApp">
        <MessageCircle class="!size-5" aria-hidden="true" />
      </Button>
      <Button icon-only class="size-12" aria-label="Abrir o formulário de contato" @click="contact = true">
        <Mail class="!size-5" aria-hidden="true" />
      </Button>
    </aside>

    <Sheet v-model:open="contact">
      <SheetContent side="right" class="on-card w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Falar com a equipe</SheetTitle>
          <SheetDescription>Resposta em até 1 dia útil.</SheetDescription>
        </SheetHeader>
        <form class="mt-6 space-y-5" @submit.prevent="send">
          <FormField label="Nome" v-slot="{ field }"><Input v-bind="field" v-model="form.name" autocomplete="name" required /></FormField>
          <FormField label="E-mail" v-slot="{ field }"><Input v-bind="field" v-model="form.email" type="email" autocomplete="email" required /></FormField>
          <FormField label="Conte o objetivo" v-slot="{ field }"><Textarea v-bind="field" v-model="form.message" rows="5" required /></FormField>
          <Button type="submit" class="w-full">Enviar</Button>
        </form>
      </SheetContent>
    </Sheet>
    <Toaster />
  </div>
</template>
