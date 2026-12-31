import { CircleAlert, Images, MousePointerClick, Type } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '.'
import { Badge } from '../badge'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-tabs', title: 'Componentes/Navegação/Tabs', tags: ['stable'], component: Tabs, parameters: reactDocs('Abas: assuntos diferentes na mesma tela.') }

export const Padrao = {
  name: 'Padrão',
  render: () => (
    <Tabs defaultValue="dados">
      <TabsList aria-label="Dados do perfil">
        <TabsTrigger value="dados">Dados básicos</TabsTrigger><TabsTrigger value="endereco">Endereço</TabsTrigger>
        <TabsTrigger value="horarios">Horários</TabsTrigger><TabsTrigger value="imagens" disabled>Imagens</TabsTrigger>
      </TabsList>
      <TabsContent value="dados">Nome, documento, categoria e contato.</TabsContent>
      <TabsContent value="endereco">CEP, rua, número e cidade.</TabsContent>
      <TabsContent value="horarios">Dias e horários de atendimento.</TabsContent>
    </Tabs>
  ),
}

const counted = [{ value: 'all', label: 'Todos', count: 42 }, { value: 'posters', label: 'Cartazes', count: 18 }, { value: 'social', label: 'Redes sociais', count: 16 }, { value: 'videos', label: 'Vídeos', count: 8 }]

export const ComContagem = {
  name: 'Com contagem',
  render: () => (
    <Tabs defaultValue="all" className="max-w-2xl">
      <TabsList>{counted.map((tab) => <TabsTrigger key={tab.value} value={tab.value} className="gap-2">{`${tab.label} `}<Badge variant="secondary">{tab.count}</Badge></TabsTrigger>)}</TabsList>
      {counted.map((tab) => <TabsContent key={tab.value} value={tab.value} className="pt-4 text-sm text-muted-foreground">{`${tab.count} materiais em ${tab.label.toLowerCase()}.`}</TabsContent>)}
    </Tabs>
  ),
}

// Como na edição do slide: ícone, quanto está preenchido e a marca de erro, que o leitor de tela também ouve
const parts = [
  { value: 'text', label: 'Texto', icon: Type },
  { value: 'buttons', label: 'Botões', icon: MousePointerClick, filled: [1, 2], error: true },
  { value: 'images', label: 'Imagens', icon: Images, filled: [2, 3] },
]

export const ComIconeEErro = {
  name: 'Com ícone, preenchimento e erro',
  render: () => (
    <Tabs defaultValue="text" className="max-w-2xl">
      <TabsList aria-label="Partes do slide">
        {parts.map(({ value, label, icon: Icon, filled, error }) => (
          <TabsTrigger key={value} value={value} className="px-3">
            <Icon className="mr-2 inline h-4 w-4 align-[-3px]" aria-hidden="true" />{`${label} `}
            {filled && (
              <>
                <span className="ml-1.5 font-normal tabular-nums text-muted-foreground" aria-hidden="true">{filled.join('/')}</span>
                <span className="sr-only">{`, ${filled[0]} de ${filled[1]} preenchidos`}</span>
              </>
            )}
            {error && <><CircleAlert className="ml-2 inline h-4 w-4 align-[-3px] text-error" aria-hidden="true" /><span className="sr-only">, com erro</span></>}
          </TabsTrigger>
        ))}
      </TabsList>
      {parts.map((part) => <TabsContent key={part.value} value={part.value} className="grid gap-2 pt-4 text-sm text-muted-foreground">{`Campos de ${part.label.toLowerCase()}.`}</TabsContent>)}
    </Tabs>
  ),
}
