import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-accordion', title: 'Componentes/Estrutura/Accordion', tags: ['stable'], component: Accordion, parameters: reactDocs('Perguntas e seções que abrem uma de cada vez.') }

const faq = [
  ['quem', 'Quem pode criar uma conta?', 'Qualquer pessoa com um e-mail válido. A conta fica ativa assim que o e-mail é confirmado.'],
  ['equipe', 'Como convido a minha equipe?', 'Em Configurações, Pessoas: informe os e-mails, um por linha, e escolha o perfil de cada um.'],
  ['senha', 'Esqueci a senha. E agora?', 'Na tela de entrada, use "Esqueci a senha": enviamos um link para criar uma nova.'],
]

const items = faq.map(([value, question, answer]) => (
  <AccordionItem key={value} value={value}>
    <AccordionTrigger>{question}</AccordionTrigger>
    <AccordionContent>{answer}</AccordionContent>
  </AccordionItem>
))

export const Perguntas = { render: () => <Accordion collapsible defaultValue={['quem']} className="max-w-2xl">{items}</Accordion> }

export const Varias = { name: 'Várias abertas', render: () => <Accordion multiple defaultValue={['quem', 'site']} className="max-w-2xl">{items}</Accordion> }
