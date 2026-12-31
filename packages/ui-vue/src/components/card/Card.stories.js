import { ChevronRight } from 'lucide-vue-next'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Um item com começo e fim, lado a lado com outros: um resumo, um atalho, um registro numa grade. Com `href`, o card inteiro é o link.',
  avoid: 'Para partes de uma tela, `Section`; para a área de detalhe com cabeçalho e rodapé, `Panel`. Não ponha card dentro de card.',
  keyboard: [
    ['Tab', 'Chega ao card com link'],
    ['Enter', 'Abre o link'],
  ],
  content: 'Card com link leva um título que diz para onde vai. Dentro dele, nenhum outro link ou botão: o card inteiro já é o alvo.',
}

export default {
  id: 'componentes-card',
  title: 'Componentes/Estrutura/Card',
  tags: ['stable'],
  component: Card,
  parameters: { docs: { guide, description: { component: 'Painel com moldura fina (tile do Carbon), para itens lado a lado: organizações, materiais. Com `href`, o painel inteiro é o link. Para partes de uma tela, prefira `Section`.' } } },
}

export const Padrao = {
  name: 'Padrão',
  render: () => ({
    components: { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle },
    template: `
      <Card class="max-w-sm">
        <CardHeader><CardTitle>Escritório Centro</CardTitle><CardDescription>Campinas · 214 clientes</CardDescription></CardHeader>
        <CardContent class="text-sm">Último cliente cadastrado há 2 horas.</CardContent>
      </Card>`,
  }),
}
export const ComLink = {
  name: 'Com link',
  render: () => ({
    components: { Card, CardDescription, CardHeader, CardTitle, ChevronRight },
    template: `
      <div class="grid max-w-3xl gap-4 sm:grid-cols-2">
        <Card v-for="name in ['Escritório Centro', 'Escritório Norte']" :key="name" href="#">
          <CardHeader class="flex-row items-center justify-between gap-4">
            <div><CardTitle>{{ name }}</CardTitle><CardDescription>Campinas</CardDescription></div>
            <ChevronRight class="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
        </Card>
      </div>`,
  }),
}
