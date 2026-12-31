// Composições de site que as duas páginas inteiras não mostram: aviso de cookies, navegação por âncoras, artigo com
// índice e página não encontrada. Só componentes e padrões que já existem: nenhuma delas virou componente, porque o texto, as regras e os
// destinos mudam de um site para outro.
import { computed, ref } from 'vue'
import { SearchX } from 'lucide-vue-next'
import { Button } from '@syntelnet/ui-vue/button'
import { Container } from '@syntelnet/ui-vue/container'
import { Surface } from '@syntelnet/ui-vue/surface'
import { TextLink } from '@syntelnet/ui-vue/text-link'
import { Prose } from '@syntelnet/ui-vue/prose'
import { useActiveSection } from '@syntelnet/ui-vue/composables/useActiveSection'
import { EmptyState } from '@syntelnet/ui-vue/empty-state'
import { Tag } from '@syntelnet/ui-vue/tag'
import { ContentSection } from '@syntelnet/ui-vue/content-section'

export default {
  id: 'modelos-composições-de-site',
  title: 'Padrões e exemplos/Site/Composições de site',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
}

const paragraphs = Array.from({ length: 6 }, () => 'Conteúdo da página passando por trás do aviso. O vidro deixa perceber que a página continua; o texto do aviso segue nítido.')

export const AvisoDeCookies = {
  name: 'Aviso de cookies sobre vidro',
  render: () => ({
    components: { Button, Container, Surface, TextLink },
    setup: () => ({ open: ref(true), paragraphs }),
    template: `
      <div class="relative min-h-[32rem] overflow-hidden">
        <img src="./exemplos/dia.svg" alt="" class="absolute inset-0 -z-10 h-full w-full object-cover" />
        <Container class="space-y-4 py-10">
          <p v-for="(text, index) in paragraphs" :key="index" class="max-w-xl bg-background p-4">{{ text }}</p>
        </Container>
        <!-- Na página, fixed bottom-0; aqui absolute para ficar dentro do exemplo. A decisão fica no site (consentimento). -->
        <Surface v-if="open" as="section" material="frosted" aria-label="Cookies" class="absolute inset-x-0 bottom-0 border-t border-border">
          <Container class="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
            <p class="max-w-2xl text-sm">
              Usamos cookies para medir o uso do site e melhorar o conteúdo. Saiba mais na
              <TextLink href="#privacidade">política de privacidade</TextLink>.
            </p>
            <div class="flex shrink-0 gap-2">
              <Button variant="outline" @click="open = false">Recusar</Button>
              <Button @click="open = false">Aceitar</Button>
            </div>
          </Container>
        </Surface>
      </div>`,
  }),
}

const anchors = [
  { id: 'planejamento', label: 'Planejamento' },
  { id: 'execucao', label: 'Execução' },
  { id: 'indicadores', label: 'Indicadores' },
  { id: 'treinamento', label: 'Treinamento' },
]

export const NavegacaoPorAncoras = {
  name: 'Navegação por âncoras, presa no alto',
  parameters: { docs: { description: { story: 'A barra marca a seção em leitura (`useActiveSection`, com `aria-current="location"`). Aqui quem rola é a caixa (`root`); numa página, a janela.' } } },
  render: () => ({
    components: { Container, Surface, ContentSection },
    setup: () => {
      const box = ref(null)
      const active = useActiveSection(anchors.map((anchor) => anchor.id), { offset: 48, root: box })
      return { anchors, box, active }
    },
    template: `
      <div ref="box" class="h-[36rem] overflow-y-auto">
        <Surface as="nav" material="frosted" aria-label="Nesta página" class="sticky top-0 z-10 border-b border-border">
          <Container>
            <ul class="scrollbar-none flex gap-6 overflow-x-auto">
              <li v-for="anchor in anchors" :key="anchor.id">
                <a
                  :href="'#' + anchor.id"
                  :aria-current="active === anchor.id ? 'location' : undefined"
                  class="inline-flex h-12 items-center whitespace-nowrap border-b-2 text-sm transition-colors duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                  :class="active === anchor.id ? 'border-link font-semibold text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'"
                >{{ anchor.label }}</a>
              </li>
            </ul>
          </Container>
        </Surface>
        <ContentSection v-for="(anchor, index) in anchors" :id="anchor.id" :key="anchor.id" :tone="index % 2 ? 'layer' : 'default'" :eyebrow="'0' + (index + 1)" :title="anchor.label" description="Cada serviço numa seção; a barra acompanha a rolagem e leva a cada uma." class="scroll-mt-12" />
      </div>`,
  }),
}

// Artigo de blog: índice "Neste artigo" com a seção em leitura e a barra de progresso da leitura
const headings = [
  { id: 'contexto', label: 'Contexto', level: 2 },
  { id: 'metodo', label: 'Método', level: 2 },
  { id: 'etapas', label: 'Etapas curtas', level: 3 },
  { id: 'indicadores', label: 'Um indicador por etapa', level: 3 },
  { id: 'proximos-passos', label: 'Próximos passos', level: 2 },
]
const filler = 'Um bom plano cabe numa página: o objetivo, as etapas, quem responde por cada uma e como saber que ela terminou. O resto é detalhe que muda ao longo do caminho, e tudo bem que mude.'

export const ArtigoComIndice = {
  name: 'Artigo com índice e progresso da leitura',
  parameters: { docs: { description: { story: 'O índice marca a seção em leitura com `useActiveSection`; a barra fina no alto mostra quanto já foi lido (decorativa, fora do leitor de tela). O texto usa `Prose`, que limita a largura e alinha à esquerda. No celular, o índice vem antes do texto.' } } },
  render: () => ({
    components: { Container, Prose, Tag },
    setup: () => {
      const box = ref(null)
      const progress = ref(0)
      const active = useActiveSection(headings.map((heading) => heading.id), { offset: 80, root: box })
      const onScroll = (event) => {
        const el = event.target
        progress.value = Math.round((el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)) * 100)
      }
      return { box, onScroll, active, headings, filler, width: computed(() => `${progress.value}%`) }
    },
    template: `
      <div ref="box" class="relative h-[40rem] overflow-y-auto bg-background text-foreground" @scroll.passive="onScroll">
        <div class="sticky top-0 z-10 h-0.5 bg-border" aria-hidden="true"><div class="h-full bg-link transition-[width] duration-100" :style="{ width }" /></div>
        <Container class="grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-16">
          <aside class="lg:order-2">
            <nav aria-labelledby="indice" class="lg:sticky lg:top-6">
              <h2 id="indice" class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Neste artigo</h2>
              <ul class="mt-3 border-l border-border">
                <li v-for="heading in headings" :key="heading.id">
                  <a
                    :href="'#' + heading.id"
                    :aria-current="active === heading.id ? 'location' : undefined"
                    class="-ml-px block border-l-2 py-1.5 text-sm transition-colors duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                    :class="[heading.level === 3 ? 'pl-7' : 'pl-4', active === heading.id ? 'border-link font-semibold text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground']"
                  >{{ heading.label }}</a>
                </li>
              </ul>
            </nav>
          </aside>
          <article class="min-w-0">
            <Tag>Artigo</Tag>
            <h1 class="mt-4 max-w-[24ch] text-balance font-heading text-4xl font-semibold leading-tight">Como escrever um plano de projeto que a equipe segue</h1>
            <p class="mt-3 text-sm text-muted-foreground">8 min de leitura</p>
            <Prose class="mt-8">
              <template v-for="heading in headings" :key="heading.id">
                <component :is="heading.level === 2 ? 'h2' : 'h3'" :id="heading.id" class="scroll-mt-6">{{ heading.label }}</component>
                <p v-for="n in 3" :key="n">{{ filler }}</p>
              </template>
            </Prose>
          </article>
        </Container>
      </div>`,
  }),
}

export const PaginaNaoEncontrada = {
  name: 'Página não encontrada',
  render: () => ({
    components: { Button, EmptyState },
    template: `
      <main class="flex min-h-[32rem] flex-col">
        <EmptyState :icon="SearchX" title="Página não encontrada" description="O endereço pode ter mudado. Volte para o início ou fale com a gente.">
          <Button as="a" href="#">Ir para o início</Button>
          <Button as="a" variant="outline" href="#contato">Falar com a equipe</Button>
        </EmptyState>
      </main>`,
    setup: () => ({ SearchX }),
  }),
}
