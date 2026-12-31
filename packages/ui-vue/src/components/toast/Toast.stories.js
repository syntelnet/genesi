import { toast, Toaster } from '.'
import { Button } from '../button'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Confirmar o que acabou de acontecer, sem interromper: **Alterações salvas**, **Convite enviado**. Some sozinho. Chame `toast({ variant, title, description })` depois da ação, com um só `Toaster` no app. O `AppLayout` já traz o dele; sem ele, ponha o `Toaster` uma vez, no componente de fora.',
  avoid: 'Se a pessoa precisa agir ou ler com calma, `Notice`. Para erro de um campo, o `error` do `FormField`. Nunca para a única cópia de uma informação.',
  keyboard: [
    ['F8', 'Vai à área dos avisos'],
    ['Esc', 'Fecha o aviso em foco'],
  ],
  limits: 'Quatro tipos, no mesmo canto, e três avisos por vez. O tempo vem do tipo: 5 s, ou 10 s no erro. As outras partes (`Toast`, `ToastTitle`) são para montar outro `Toaster`; no React, não há `ToastProvider`, e o `Toaster` cuida disso.',
  content: 'O que aconteceu, no passado e curto: **Projeto salvo.** Erro diz o que fazer: **Não foi possível salvar. Tente de novo.**',
}

export default {
  id: 'componentes-toast',
  title: 'Componentes/Feedback/Toast',
  tags: ['stable'],
  component: Toaster,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Confirma o que acabou de acontecer e some sozinho (5 s; erro, 10 s). Com o Inertia, a mensagem de sucesso ou erro do servidor vira um aviso destes (`showFlashAsToast`, do adaptador em `@syntelnet/ui-vue/inertia`). Se a pessoa precisa agir, use `Notice`.',
      },
    },
  },
}

export const Tipos = {
  render: () => ({
    components: { Toaster, Button },
    setup: () => ({
      show: () => {
        toast({ variant: 'success', title: 'Projeto criado' })
        toast({ title: 'Importação em andamento', description: 'Avisamos por e-mail quando terminar.' })
        toast({ variant: 'destructive', title: 'Não foi possível salvar', description: 'Confira a conexão e tente de novo.' })
      },
    }),
    template: '<div class="h-72"><Button variant="outline" @click="show">Mostrar avisos</Button><Toaster /></div>',
  }),
}
