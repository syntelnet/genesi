import { Tabs, TabsContent, TabsList, TabsTrigger } from '.'
import { CircleAlert, Images, MousePointerClick, Type } from 'lucide-vue-next'
import { Badge } from '../badge'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Conteúdos diferentes do mesmo assunto, um de cada vez: dados, histórico e permissões de um registro.',
  avoid: 'Para a forma de ver o mesmo conteúdo, `ContentSwitcher`. Para etapas em ordem, `Stepper`. Mais de seis abas pedem outra organização.',
  keyboard: [
    ['Tab', 'Chega à aba atual e depois ao conteúdo'],
    ['Seta para a direita', 'Próxima aba'],
    ['Seta para a esquerda', 'Aba anterior'],
    ['Home', 'Primeira aba'],
    ['End', 'Última aba'],
  ],
  content: 'Uma ou duas palavras por aba, sem verbo (**Dados**, **Histórico**). A contagem, se houver, vai num `Badge`.',
}

export default {
  id: 'componentes-tabs',
  title: 'Componentes/Navegação/Tabs',
  tags: ['stable'],
  component: Tabs,
  parameters: {
    docs: { guide, description: { component: 'Divide um mesmo assunto em partes: dados, horários e fotos de um perfil; categorias de materiais. No celular, a barra rola de lado. Acima de seis abas, repense a tela. Contagem ao lado do nome com `Badge`. A parte fechada não ocupa espaço, mesmo com `grid` ou `flex` na classe.' } },
  },
}

export const Padrao = {
  name: 'Padrão',
  render: () => ({
    components: { Tabs, TabsContent, TabsList, TabsTrigger },
    template: `<Tabs default-value="dados">
      <TabsList aria-label="Dados do perfil">
        <TabsTrigger value="dados">Dados básicos</TabsTrigger><TabsTrigger value="endereco">Endereço</TabsTrigger>
        <TabsTrigger value="horarios">Horários</TabsTrigger><TabsTrigger value="imagens" disabled>Imagens</TabsTrigger>
      </TabsList>
      <TabsContent value="dados">Nome, documento, categoria e contato.</TabsContent>
      <TabsContent value="endereco">CEP, rua, número e cidade.</TabsContent>
      <TabsContent value="horarios">Dias e horários de atendimento.</TabsContent>
    </Tabs>`,
  }),
}

export const ComContagem = {
  name: 'Com contagem',
  parameters: { docs: { description: { story: 'Quantos itens há em cada parte, com `Badge` em `secondary`. A aba escolhida mantém a contagem visível.' } } },
  render: () => ({
    components: { Tabs, TabsContent, TabsList, TabsTrigger, Badge },
    setup: () => ({ tabs: [{ value: 'all', label: 'Todos', count: 42 }, { value: 'posters', label: 'Cartazes', count: 18 }, { value: 'social', label: 'Redes sociais', count: 16 }, { value: 'videos', label: 'Vídeos', count: 8 }] }),
    template: `<Tabs default-value="all" class="max-w-2xl">
      <TabsList><TabsTrigger v-for="tab in tabs" :key="tab.value" :value="tab.value" class="gap-2">{{ tab.label }} <Badge variant="secondary">{{ tab.count }}</Badge></TabsTrigger></TabsList>
      <TabsContent v-for="tab in tabs" :key="tab.value" :value="tab.value" class="pt-4 text-sm text-muted-foreground">{{ tab.count }} materiais em {{ tab.label.toLowerCase() }}.</TabsContent>
    </Tabs>`,
  }),
}

// Como na edição do slide: ícone, quanto está preenchido e a marca de erro, que o leitor de tela também ouve
export const ComIconeEErro = {
  name: 'Com ícone, preenchimento e erro',
  parameters: { docs: { description: { story: 'Formulário dividido em abas: cada aba diz quanto dela está preenchido e marca o erro (com texto para o leitor de tela). Com erro só em outra aba, a tela passa para ela ao salvar.' } } },
  render: () => ({
    components: { Tabs, TabsContent, TabsList, TabsTrigger, CircleAlert },
    setup: () => ({
      tabs: [
        { value: 'text', label: 'Texto', icon: Type },
        { value: 'buttons', label: 'Botões', icon: MousePointerClick, filled: [1, 2], error: true },
        { value: 'images', label: 'Imagens', icon: Images, filled: [2, 3] },
      ],
    }),
    template: `<Tabs default-value="text" class="max-w-2xl">
      <TabsList aria-label="Partes do slide">
        <TabsTrigger v-for="t in tabs" :key="t.value" :value="t.value" class="px-3">
          <component :is="t.icon" class="mr-2 inline h-4 w-4 align-[-3px]" aria-hidden="true" />{{ t.label }}
          <template v-if="t.filled">
            <span class="ml-1.5 font-normal tabular-nums text-muted-foreground" aria-hidden="true">{{ t.filled.join('/') }}</span>
            <span class="sr-only">, {{ t.filled[0] }} de {{ t.filled[1] }} preenchidos</span>
          </template>
          <template v-if="t.error"><CircleAlert class="ml-2 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" /><span class="sr-only">, com erro</span></template>
        </TabsTrigger>
      </TabsList>
      <TabsContent v-for="t in tabs" :key="t.value" :value="t.value" class="grid gap-2 pt-4 text-sm text-muted-foreground">Campos de {{ t.label.toLowerCase() }}.</TabsContent>
    </Tabs>`,
  }),
}
