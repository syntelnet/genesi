import { reactive, ref } from 'vue'
import SwitchField from './SwitchField.vue'
import Section from '../section/Section.vue'
import { toast, Toaster } from '../../components/toast'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Configuração que liga e desliga na hora, com nome e efeito explicados: avisos por e-mail, funções de uma conta.',
  avoid: 'Opção que só vale ao salvar um formulário, aceite de termos ou item a marcar: `Checkbox`.',
  keyboard: [
    ['Tab', 'Chega ao controle'],
    ['Espaço', 'Liga ou desliga'],
  ],
  content: 'Nome diz o que liga (**Avisos por e-mail**); a explicação, o efeito. Quando não pode mudar, `disabled-reason` diz por quê.',
}

export default {
  id: 'padrões-switchfield',
  title: 'Componentes/Formulários/SwitchField',
  tags: ['stable'],
  component: SwitchField,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Uma configuração que liga e desliga **na hora**, com nome e efeito explicados. Várias em sequência formam uma lista com linhas entre elas. A palavra "Ligado" ou "Desligado" acompanha a chave, para não depender da posição nem da cor. Quando não pode mudar, `disabled-reason` diz por quê.',
      },
    },
  },
}

export const Sozinha = {
  render: () => ({
    components: { SwitchField },
    setup: () => ({ on: ref(true) }),
    template: '<div class="max-w-xl"><SwitchField v-model="on" label="Inscrições abertas" description="Novas pessoas conseguem se inscrever pelo site. Desligue ao fim do período." /></div>',
  }),
}
export const SemDescricao = { name: 'Sem descrição', render: () => ({ components: { SwitchField }, setup: () => ({ on: ref(false) }), template: '<div class="max-w-xl"><SwitchField v-model="on" label="Receber resumo semanal por e-mail" /></div>' }) }
export const Desabilitada = {
  render: () => ({
    components: { SwitchField },
    setup: () => ({ on: ref(false) }),
    template: '<div class="max-w-xl"><SwitchField v-model="on" label="Comentários públicos" description="Visitantes comentam nas publicações." disabled disabled-reason="Disponível quando um administrador liberar os comentários." /></div>',
  }),
}
export const Salvando = {
  render: () => ({
    components: { SwitchField },
    template: '<div class="max-w-xl"><SwitchField :model-value="true" loading label="Inscrições abertas" description="Novas pessoas conseguem se inscrever pelo site." /></div>',
  }),
}
export const TelaDeFuncoes = {
  name: 'Na tela de configurações',
  parameters: {
    docs: {
      description: {
        story:
          'Funções da organização dentro de uma `Section`. Cada chave salva na hora e confirma com aviso rápido; enquanto salva, mostra "Salvando…" e ignora novos toques.',
      },
    },
  },
  render: () => ({
    components: { SwitchField, Section, Toaster },
    setup: () => {
      const team = reactive({ registration: true, profile: true, comments: false, emails: false })
      const saving = ref('')
      const names = { registration: 'Inscrições', profile: 'Página pública', comments: 'Comentários', emails: 'Avisos por e-mail' }
      const save = (key, on) => {
        saving.value = key
        setTimeout(() => {
          team[key] = on
          saving.value = ''
          toast({ variant: 'success', title: `${names[key]} ${on ? 'ligado' : 'desligado'}` })
        }, 700)
      }
      return { team, saving, save }
    },
    template: `<div class="max-w-3xl"><Section title="Funções do site" description="O que aparece para o público. Cada mudança vale na hora.">
      <div>
        <SwitchField :model-value="team.registration" :loading="saving === 'registration'" label="Inscrições abertas" description="Novas pessoas conseguem se inscrever pelo site." @update:model-value="(on) => save('registration', on)" />
        <SwitchField :model-value="team.profile" :loading="saving === 'profile'" label="Página pública" description="Mostra o perfil da organização para visitantes." @update:model-value="(on) => save('profile', on)" />
        <SwitchField :model-value="team.comments" :loading="saving === 'comments'" label="Comentários" description="Visitantes comentam nas publicações." @update:model-value="(on) => save('comments', on)" />
        <SwitchField :model-value="team.emails" :loading="saving === 'emails'" label="Avisos por e-mail" description="Envia um e-mail para a equipe a cada inscrição nova." @update:model-value="(on) => save('emails', on)" />
      </div>
    </Section><Toaster /></div>`,
  }),
}
