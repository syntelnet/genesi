import { useEffect, useState, type ComponentProps } from 'react'
import { reducedMotion } from '@syntelnet/core/motion'
import { ProgressBar } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-progressbar', title: 'Componentes/Feedback/ProgressBar', tags: ['stable'], component: ProgressBar, parameters: reactDocs('Andamento de uma tarefa demorada: importação de dados, envio de arquivos.') }

const story = (props: ComponentProps<typeof ProgressBar>) => () => <div className="max-w-md"><ProgressBar {...props} /></div>

export const EmAndamento = { name: 'Em andamento', render: story({ label: 'Importando contatos', value: 42, description: '126 de 300 linhas' }) }
export const SemPrevisao = { name: 'Sem previsão', render: story({ label: 'Preparando a planilha', value: null, description: 'Avisamos por e-mail quando terminar.' }) }
export const Concluido = { name: 'Concluído', render: story({ label: 'Importando contatos', value: 100, status: 'success', description: '300 contatos importados' }) }
export const ComErro = { name: 'Com erro', render: story({ label: 'Importando contatos', value: 60, status: 'error', description: 'A linha 181 tem um e-mail inválido. Corrija e envie de novo.' }) }

export const Animado = {
  render: () => {
    const [value, setValue] = useState(0)
    useEffect(() => {
      // Com menos movimento, e nas fotos, a barra fica parada
      if (reducedMotion()) return setValue(60)
      const timer = setInterval(() => setValue((old) => (old >= 100 ? 0 : old + 5)), 300)
      return () => clearInterval(timer)
    }, [])
    return <div className="max-w-md"><ProgressBar label="Enviando fotos" value={value} /></div>
  },
}
