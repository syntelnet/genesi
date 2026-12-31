import { ref } from 'vue'
import { Lock } from 'lucide-vue-next'
import FormField from '../../blocks/form-field/FormField.vue'
import { PasswordInput } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Senha para entrar, criar ou trocar, com o botão de mostrar e o aviso de Caps Lock ligado.',
  avoid: 'Para um código recebido por e-mail ou mensagem, `PinInput`. Para criar senha com confirmação, `NewPasswordForm` (adaptador do Inertia).',
  keyboard: [
    ['Tab', 'Chega ao campo e depois ao botão de mostrar'],
    ['Enter', 'Mostra ou esconde a senha, no botão'],
  ],
  content: 'A regra vem antes do erro, na ajuda: **No mínimo 8 caracteres.** Use `autocomplete="current-password"` para entrar e `"new-password"` para criar.',
}

export default {
  id: 'componentes-passwordinput',
  title: 'Componentes/Formulários/PasswordInput',
  tags: ['stable'],
  component: PasswordInput,
  parameters: { docs: { guide, description: { component: 'Senha com o botão de mostrar e ocultar. Use `autocomplete="current-password"` para entrar e `"new-password"` para criar, assim o navegador e o gerenciador de senhas ajudam. Com o Caps Lock ligado, um ícone aparece no campo e o leitor de tela avisa. Aceita `icon`, como o `Input`.' } } },
}

const render = (props = {}) => () => ({
  components: { PasswordInput, FormField },
  setup: () => ({ value: ref(props.value ?? ''), props, Lock }),
  template: `
    <div class="max-w-sm">
      <FormField label="Senha" :description="props.description" :error="props.error" v-slot="{ field }">
        <PasswordInput v-bind="field" v-model="value" :autocomplete="props.autocomplete ?? 'current-password'" :disabled="props.disabled" :icon="props.icon ? Lock : null" />
      </FormField>
    </div>`,
})

export const Entrar = { render: render() }
export const CriarSenha = { name: 'Criar senha', render: render({ autocomplete: 'new-password', description: 'Pelo menos 8 caracteres, com letras e números.' }) }
export const ComErro = { name: 'Com erro', render: render({ value: 'abc', error: 'A senha precisa ter pelo menos 8 caracteres.' }) }
export const Desabilitado = { render: render({ value: 'segredo123', disabled: true }) }
export const ComIcone = { name: 'Com ícone', render: render({ icon: true }) }
