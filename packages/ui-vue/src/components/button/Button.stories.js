import { CircleCheck, Download, EllipsisVertical, Forward, Plus, RotateCcw } from 'lucide-vue-next'
import { Button } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Para uma ação: salvar, enviar, abrir uma janela. Uma única ação principal (`default`) por tela; as outras em `outline` ou `ghost`.',
  avoid: 'Para ir a outra página, use `TextLink` (ou o `as` do botão com o link do projeto, se precisar da forma de botão). Para ligar e desligar algo, `Switch`. Para escolher entre opções lado a lado, `ContentSwitcher`.',
  keyboard: [
    ['Tab', 'Chega ao botão'],
    ['Enter', 'Aciona'],
    ['Espaço', 'Aciona'],
  ],
  content: 'Verbo no infinitivo e o quê: **Salvar alterações**, **Baixar planilha**. Sem ponto final, sem "OK" nem "Clique aqui". Botão só com ícone (`icon-only`) leva `aria-label` com a ação, e de preferência uma dica (`Tooltip`) com o mesmo texto.',
  recipe: 'button',
  anatomy: {
    root: 'O botão inteiro: fundo, contorno, altura, recuo e letra do texto e do ícone.',
    spinner: 'O sinal de espera, antes do texto, com `loading`.',
  },
  choices: [
    ['A ação principal da tela', { variant: 'default' }],
    ['Outra ação, ao lado da principal', { variant: 'outline' }],
    ['Outra ação, com fundo', { variant: 'secondary' }],
    ['Ação discreta, numa barra ou numa linha', { variant: 'ghost' }],
    ['Apagar', { variant: 'destructive' }],
    ['Resolver um registro', { variant: 'outline-success' }],
    ['Encaminhar um registro', { variant: 'outline-primary' }],
    ['Reabrir um registro', { variant: 'outline-warning' }],
    ['Ação com cara de link', { variant: 'link' }],
    ['Baixo, para linhas e barras', { size: 'sm' }],
    ['Altura comum', { size: 'md' }],
    ['Alto, para o rodapé de uma janela', { size: 'lg' }],
    ['Só o ícone', { iconOnly: true }],
    ['Em espera: gira, guarda o foco e ignora o segundo clique', { loading: true }],
  ],
  limits: 'Não há outra variante nem outro tamanho, e não se cria um pelo tipo: a cor vem da variante, e a classe de fora serve para posição e largura. Uma identidade muda a forma das variantes que existem, sem acrescentar nenhuma. `loading` não funciona com a forma em outro elemento (`as-child` ou `asChild`). Em espera, o botão continua no Tab e não fica `disabled`; se ele sair da tela ao terminar, quem usa leva o foco a um lugar que faça sentido, como o título do resultado.',
}

export default {
  id: 'componentes-button',
  title: 'Componentes/Ações/Button',
  tags: ['stable'],
  component: Button,
  argTypes: {
    variant: { control: 'select', options: ['default', 'outline', 'outline-success', 'outline-primary', 'outline-warning', 'secondary', 'ghost', 'destructive', 'link'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    iconOnly: { control: 'boolean' },
    as: { table: { disable: true } }, asChild: { table: { disable: true } }, class: { table: { disable: true } },
  },
  args: { variant: 'default', size: 'md', iconOnly: false, loading: false },
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Uma única ação principal (`default`) por tela. As outras ficam em `outline` ou `ghost`. `destructive` só para apagar. `outline-success`, `outline-primary` e `outline-warning` são contornos com cor para ações que mudam a situação de um registro (resolver, encaminhar, reabrir). O texto diz o que acontece: "Cadastrar cliente", não "OK". Tamanhos `sm`, `md` (padrão) e `lg`; `icon-only` deixa só o ícone, quadrado, e pede `aria-label`.',
      },
    },
  },
}

const render = (template) => () => ({ components: { Button, CircleCheck, Download, EllipsisVertical, Forward, Plus, RotateCcw }, template })

export const Livre = {
  render: (args) => ({ components: { Button }, setup: () => ({ args }), template: '<Button v-bind="args">Cadastrar cliente</Button>' }),
}
export const Variantes = {
  render: render(`<div class="flex flex-wrap items-center gap-3">
    <Button>Principal</Button><Button variant="outline">Secundária</Button><Button variant="secondary">Neutra</Button>
    <Button variant="ghost"><Download /> Discreta</Button><Button variant="destructive">Remover cliente</Button><Button variant="link">Link</Button>
  </div>`),
}
export const Tamanhos = {
  render: render(`<div class="flex flex-wrap items-center gap-3">
    <Button size="sm">Pequeno, 36 px</Button><Button>Médio, 40 px (padrão)</Button><Button size="lg">Grande, 48 px <Plus class="ml-4" /></Button>
    <Button icon-only variant="ghost" aria-label="Mais ações"><EllipsisVertical /></Button>
    <Button size="sm" icon-only variant="outline" aria-label="Adicionar"><Plus /></Button><Button size="lg" icon-only variant="outline" aria-label="Adicionar"><Plus /></Button>
  </div>`),
}
export const Estados = {
  render: render(`<div class="flex flex-wrap items-center gap-3">
    <Button>Normal</Button><Button disabled>Desabilitado</Button><Button loading>Salvando</Button>
    <Button variant="outline" disabled>Desabilitado</Button><Button variant="outline" loading>Salvando</Button>
  </div>`),
}
export const ContornosComCor = {
  name: 'Contornos com cor',
  parameters: { docs: { description: { story: 'Para as ações que mudam a situação, ao lado dos dados que elas mudam (o painel de um pedido). Verde resolve; `outline-primary` é da família da ação principal (marinho no claro, azul-claro no escuro), nunca o azul de link; `outline-warning` é neutro com o ícone amarelo, para voltar atrás (reabrir), que não é um alerta.' } } },
  render: render(`<div class="grid max-w-xs gap-2">
    <Button variant="outline-success"><CircleCheck /> Resolver</Button>
    <Button variant="outline-primary"><Forward /> Encaminhar</Button>
    <Button variant="outline-warning"><RotateCcw /> Reabrir</Button>
  </div>`),
}
