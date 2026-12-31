import { ref } from 'vue'
import { Calendar } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Escolha de um dia num mês sempre à vista, como numa agenda ou num painel lateral.',
  avoid: 'Em formulário e filtro, `DatePicker`, que deixa digitar a data e abre este calendário. Para um período, `DateRangeField`.',
  keyboard: [
    ['Setas', 'Andam pelos dias'],
    ['Page Up', 'Mês anterior'],
    ['Page Down', 'Próximo mês'],
    ['Home', 'Início da semana'],
    ['End', 'Fim da semana'],
    ['Enter', 'Escolhe o dia'],
    ['Espaço', 'Escolhe o dia'],
  ],
  content: 'Dias fora de `min` e `max` aparecem apagados e não podem ser escolhidos; diga perto do calendário por que, se não for óbvio.',
}

export default {
  id: 'componentes-calendar',
  title: 'Componentes/Formulários/Calendar',
  tags: ['stable'],
  component: Calendar,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Mês com a escolha de um dia, com troca de mês e ano. O valor é `AAAA-MM-DD`, como no servidor; vazio é `\'\'`. `min` e `max` limitam os dias que podem ser escolhidos. "Hoje" segue o fuso do projeto (`configureDates`, horário de Brasília por padrão). Em formulário e filtro, use o `DatePicker`, que junta este calendário a um campo em que se digita a data.',
      },
    },
  },
}

const render = (initial, props = {}) => () => ({
  components: { Calendar },
  setup: () => ({ value: ref(initial), props }),
  template: '<div class="inline-block border border-border bg-popover"><Calendar v-model="value" v-bind="props" /></div><p class="mt-3 text-sm text-muted-foreground">Valor: <code>{{ value || "(vazio)" }}</code></p>',
})

export const Padrao = { name: 'Padrão', render: render('2027-03-15') }
export const Vazio = { render: render('') }
export const ComLimites = {
  name: 'Com limites',
  parameters: { docs: { description: { story: 'Só os dias de 10 a 25 de março podem ser escolhidos.' } } },
  render: render('2027-03-15', { min: '2027-03-10', max: '2027-03-25' }),
}
