import FirstScreen from '../../../../examples/vue/FirstScreen.vue'
import OptionCard from '../../../../examples/vue/OptionCard.vue'

export default {
  // As telas dos caminhos de Introdução, vindas de examples/; não aparecem sozinhas no menu
  title: 'Interno/Introdução/Caminhos',
  tags: ['!autodocs', '!dev'],
}

export const PrimeiraTela = { render: () => ({ components: { FirstScreen }, template: '<FirstScreen />' }) }
export const CartaoDeOpcao = { render: () => ({ components: { OptionCard }, template: '<OptionCard />' }) }
