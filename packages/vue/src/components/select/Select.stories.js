import { ref } from 'vue'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Escolher uma entre poucas opções conhecidas, de 7 a umas 15: estado, situação, ordem.',
  avoid: 'Com até 5 opções que cabem na tela, `RadioGroup`. Com muitas opções ou que pedem busca, `Combobox`. Para várias ao mesmo tempo, `ChipGroup` ou `Checkbox`.',
  keyboard: [
    ['Enter', 'Abre a lista'],
    ['Espaço', 'Abre a lista'],
    ['Seta para cima', 'Opção anterior'],
    ['Seta para baixo', 'Próxima opção'],
    ['Letra', 'Vai à opção que começa com ela'],
    ['Esc', 'Fecha sem mudar'],
  ],
  content: 'O texto dentro do campo, antes da escolha, diz o que escolher (**Escolha o estado**). As opções em ordem previsível: alfabética ou a natural (dias, tamanhos).',
}

export default {
  id: 'componentes-select',
  title: 'Componentes/Formulários/Select',
  tags: ['stable'],
  component: Select,
  parameters: {
    docs: { guide, description: { component: 'Para escolher uma entre poucas opções conhecidas (de 7 a umas 15): estado, situação, ordem. O `field` do `FormField` vai no `SelectTrigger`.' } },
  },
}

export const Estados = {
  render: () => ({
    components: { Select, SelectContent, SelectItem, SelectTrigger, SelectValue },
    setup: () => ({ state: ref('SP'), empty: ref() }),
    template: `<div class="grid max-w-3xl gap-6 sm:grid-cols-2">
      <Select v-model="empty"><SelectTrigger aria-label="Vazio"><SelectValue placeholder="Escolha o estado" /></SelectTrigger>
        <SelectContent><SelectItem value="SP">São Paulo</SelectItem><SelectItem value="SC">Santa Catarina</SelectItem><SelectItem value="AC" disabled>Acre (indisponível)</SelectItem></SelectContent></Select>
      <Select v-model="state"><SelectTrigger aria-label="Preenchido"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="SP">São Paulo</SelectItem><SelectItem value="SC">Santa Catarina</SelectItem></SelectContent></Select>
      <Select><SelectTrigger aria-label="Com erro" aria-invalid="true"><SelectValue placeholder="Escolha o estado" /></SelectTrigger><SelectContent /></Select>
      <Select disabled><SelectTrigger aria-label="Desabilitado"><SelectValue placeholder="Escolha o estado antes" /></SelectTrigger><SelectContent /></Select>
    </div>`,
  }),
}
