import { Mail } from 'lucide-vue-next'
import { Input } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Texto de uma linha: nome, e-mail, código. Sempre dentro de `FormField`, que liga rótulo, ajuda e erro.',
  avoid: 'Para texto longo, `Textarea`. Para número com passo, `NumberInput`; para senha, `PasswordInput`; para documento e telefone, `MaskedInput`; para data, `DatePicker`; para buscar numa lista, `SearchInput`.',
  keyboard: [
    ['Tab', 'Chega ao campo'],
    ['Enter', 'Envia o formulário (nas telas de entrada, passa ao próximo campo vazio)'],
  ],
  content: 'O rótulo diz o que é (**Nome do projeto**), sem dois-pontos. O exemplo dentro do campo (`placeholder`) não substitui o rótulo nem a ajuda: some quando a pessoa digita.',
  recipe: 'input',
  anatomy: {
    root: 'O campo: fundo, contorno, altura, letra e o anel de foco.',
    icon: 'O ícone de `icon`, à esquerda. É só reforço: o leitor de tela não o lê.',
    inset: 'O recuo que o ícone pede ao texto. Quem muda o lado ou o tamanho do ícone muda os dois.',
  },
  choices: [
    ['Campo comum', { size: 'md' }],
    ['Campo grande, das telas de entrada', { size: 'lg' }],
  ],
  limits: 'O campo não desenha rótulo, ajuda nem erro: isso é do `FormField`. Não tem prefixo de texto, sufixo nem botão dentro. O erro vem de `aria-invalid`, que o `FormField` já põe; não há propriedade para ele. Os atributos nativos (`type`, `placeholder`, `autocomplete`, `disabled`) passam direto.',
}

export default {
  id: 'componentes-input',
  title: 'Componentes/Formulários/Input',
  tags: ['stable'],
  component: Input,
  parameters: {
    docs: { guide, description: { component: 'Campo de uma linha. Use sempre dentro de `FormField`, que cuida do rótulo, da ajuda e do erro. `icon` põe um ícone à esquerda, para reconhecer o campo de relance; o rótulo continua obrigatório. `size="lg"` é o campo grande das telas de entrada. O texto tem 16 px no celular, para o iPhone não aproximar a tela ao tocar.' } },
  },
}

export const Estados = {
  render: () => ({
    components: { Input },
    template: `<div class="grid max-w-3xl gap-6 sm:grid-cols-2">
      <Input aria-label="Vazio" placeholder="Ex.: Maria Souza" />
      <Input aria-label="Preenchido" default-value="Maria Souza" />
      <Input aria-label="Com erro" default-value="Maria" aria-invalid="true" />
      <Input aria-label="Desabilitado" default-value="Não pode mudar" disabled />
      <Input aria-label="Número" type="number" default-value="12" />
    </div>`,
  }),
}
export const SobreUmaCamada = {
  name: 'Sobre uma camada',
  parameters: { docs: { description: { story: 'Dentro de uma área `bg-layer`, a classe `on-layer` clareia o campo para ele continuar visível.' } } },
  render: () => ({
    components: { Input },
    template: '<div class="on-layer max-w-md bg-layer p-4"><Input aria-label="Nome" placeholder="Nome completo" /></div>',
  }),
}
export const ComIcone = {
  name: 'Com ícone',
  parameters: { docs: { description: { story: 'O ícone ajuda a achar o campo, como na tela de entrar. Ele é decorativo: quem diz o que é o campo é o rótulo.' } } },
  render: () => ({
    components: { Input },
    setup: () => ({ Mail }),
    template: `<div class="grid max-w-3xl gap-6 sm:grid-cols-2">
      <Input :icon="Mail" aria-label="E-mail" type="email" placeholder="nome@example.com" />
      <Input :icon="Mail" aria-label="E-mail com erro" default-value="nome@" aria-invalid="true" />
    </div>`,
  }),
}

export const Grande = {
  name: 'Grande (telas de entrada)',
  parameters: { docs: { description: { story: '`size="lg"`: 56 px de altura e texto de 16 px, para formulários curtos que se preenchem no celular (entrar, senha, código). `PasswordInput` e `MaskedInput` repassam o tamanho.' } } },
  render: () => ({
    components: { Input },
    setup: () => ({ Mail }),
    template: `<div class="grid max-w-md gap-6">
      <Input size="lg" :icon="Mail" aria-label="E-mail" type="email" placeholder="nome@example.com" />
      <Input size="lg" aria-label="Código de recuperação" placeholder="abcd-efgh" />
    </div>`,
  }),
}
