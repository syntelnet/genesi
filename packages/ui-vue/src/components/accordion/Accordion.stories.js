import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Seções que abrem e fecham, para o que poucos precisam ler: perguntas frequentes, detalhes técnicos, regras completas.',
  avoid: 'Para o que todo mundo precisa ler, deixe aberto. Para trocar entre conteúdos do mesmo nível, `Tabs`. Para um passo a passo, `Stepper`.',
  keyboard: [
    ['Tab', 'Passa pelos títulos'],
    ['Enter', 'Abre ou fecha a seção'],
    ['Espaço', 'Abre ou fecha a seção'],
    ['Seta para baixo', 'Próximo título'],
    ['Seta para cima', 'Título anterior'],
    ['Home', 'Primeiro título'],
    ['End', 'Último título'],
  ],
  content: 'O título diz o que tem dentro, de preferência como pergunta ou assunto: **Quem pode participar?** Sem "Clique para ver mais".',
}

export default {
  id: 'componentes-accordion',
  title: 'Componentes/Estrutura/Accordion',
  tags: ['stable'],
  component: Accordion,
  parameters: { docs: { guide, description: { component: 'Seções que abrem e fecham: perguntas frequentes, detalhes que poucos precisam ver. Não esconda o que todo mundo precisa ler. `type="multiple"` deixa abrir várias.' } } },
}

const faq = [
  ['quem', 'Quem pode criar uma conta?', 'Qualquer pessoa com um e-mail válido. A conta fica ativa assim que o e-mail é confirmado.'],
  ['equipe', 'Como convido a minha equipe?', 'Em Configurações, Pessoas: informe os e-mails, um por linha, e escolha o perfil de cada um.'],
  ['senha', 'Esqueci a senha. E agora?', 'Na tela de entrada, use "Esqueci a senha": enviamos um link para criar uma nova.'],
]

export const Perguntas = {
  render: () => ({
    components: { Accordion, AccordionContent, AccordionItem, AccordionTrigger },
    setup: () => ({ faq }),
    template: `
      <Accordion type="single" collapsible default-value="quem" class="max-w-2xl">
        <AccordionItem v-for="[value, question, answer] in faq" :key="value" :value="value">
          <AccordionTrigger>{{ question }}</AccordionTrigger>
          <AccordionContent>{{ answer }}</AccordionContent>
        </AccordionItem>
      </Accordion>`,
  }),
}
export const Varias = {
  name: 'Várias abertas',
  render: () => ({
    components: { Accordion, AccordionContent, AccordionItem, AccordionTrigger },
    setup: () => ({ faq }),
    template: `
      <Accordion type="multiple" :default-value="['quem', 'site']" class="max-w-2xl">
        <AccordionItem v-for="[value, question, answer] in faq" :key="value" :value="value">
          <AccordionTrigger>{{ question }}</AccordionTrigger>
          <AccordionContent>{{ answer }}</AccordionContent>
        </AccordionItem>
      </Accordion>`,
  }),
}
