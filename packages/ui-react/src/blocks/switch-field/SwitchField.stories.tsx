import { useState } from 'react'
import { SwitchField } from '.'
import { Section } from '../section'
import { toast, Toaster } from '../../components/toast'
import { reactDocs } from '../../lib/story'

export default { id: 'padrões-switchfield', title: 'Componentes/Formulários/SwitchField', tags: ['stable'], component: SwitchField, parameters: reactDocs('Uma configuração que liga e desliga na hora, com o nome e o efeito explicados.') }

export const Sozinha = { render: () => <div className="max-w-xl"><SwitchField defaultChecked label="Inscrições abertas" description="Novas pessoas conseguem se inscrever pelo site. Desligue ao fim do período." /></div> }
export const SemDescricao = { name: 'Sem descrição', render: () => <div className="max-w-xl"><SwitchField label="Receber resumo semanal por e-mail" /></div> }
export const Desabilitada = {
  render: () => <div className="max-w-xl"><SwitchField label="Comentários públicos" description="Visitantes comentam nas publicações." disabled disabledReason="Disponível quando um administrador liberar os comentários." /></div>,
}
export const Salvando = { render: () => <div className="max-w-xl"><SwitchField checked loading label="Inscrições abertas" description="Novas pessoas conseguem se inscrever pelo site." /></div> }

const settings = [
  { key: 'registration', name: 'Inscrições', label: 'Inscrições abertas', description: 'Novas pessoas conseguem se inscrever pelo site.' },
  { key: 'profile', name: 'Página pública', label: 'Página pública', description: 'Mostra o perfil da organização para visitantes.' },
  { key: 'comments', name: 'Comentários', label: 'Comentários', description: 'Visitantes comentam nas publicações.' },
  { key: 'emails', name: 'Avisos por e-mail', label: 'Avisos por e-mail', description: 'Envia um e-mail para a equipe a cada inscrição nova.' },
]

export const TelaDeFuncoes = {
  name: 'Na tela de configurações',
  render: () => {
    const [team, setTeam] = useState<Record<string, boolean>>({ registration: true, profile: true, comments: false, emails: false })
    const [saving, setSaving] = useState('')
    const save = (key: string, name: string, on: boolean) => {
      setSaving(key)
      setTimeout(() => {
        setTeam((old) => ({ ...old, [key]: on }))
        setSaving('')
        toast({ variant: 'success', title: `${name} ${on ? 'ligado' : 'desligado'}` })
      }, 700)
    }
    return (
      <div className="max-w-3xl">
        <Section title="Funções do site" description="O que aparece para o público. Cada mudança vale na hora.">
          <div>{settings.map((item) => <SwitchField key={item.key} checked={team[item.key]} loading={saving === item.key} label={item.label} description={item.description} onCheckedChange={(on) => save(item.key, item.name, on)} />)}</div>
        </Section>
        <Toaster />
      </div>
    )
  },
}
