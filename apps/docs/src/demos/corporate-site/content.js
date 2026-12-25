// Conteúdo de exemplo da página institucional: uma empresa fictícia de consultoria (Acme).
// Só dados: a página (CorporateSite.vue) compõe componentes e padrões do Genesi a partir daqui.
import {
  Award, BarChart3, Building2, ClipboardCheck, Compass, GraduationCap, Handshake, Headphones, Layers, LineChart,
  Lightbulb, Map, Rocket, Search, ShieldCheck, Users,
} from 'lucide-vue-next'

export const brand = { name: 'Acme', logo: './exemplos/logo.svg', logoWhite: './exemplos/logo-branco.svg' }

export const nav = [
  { label: 'Serviços', href: '#servicos' },
  { label: 'Como trabalhamos', href: '#como' },
  { label: 'Clientes', href: '#clientes' },
  { label: 'Conteúdo', href: '#conteudo-acme' },
  { label: 'Sobre', href: '#sobre' },
]

export const contactInfo = { email: 'contato@example.com', place: 'Atendimento em todo o Brasil', whatsapp: '#whatsapp' }

export const hero = {
  eyebrow: 'Consultoria e projetos',
  title: 'Projetos que saem do papel e chegam ao resultado',
  description: 'Planejamento, execução e acompanhamento de projetos para equipes que precisam entregar mais, com menos retrabalho.',
  tags: ['Planejamento', 'Operações', 'Dados', 'Pessoas', 'Processos'],
  image: { src: './exemplos/mesa.svg', alt: 'Ilustração de uma mesa de trabalho com um painel de indicadores na tela' },
}

// Outras mensagens da abertura: uma fileira que a pessoa controla, sem passar sozinha
export const messages = [
  { title: 'Clareza antes de velocidade.', body: 'Todo projeto começa com o problema bem escrito, os números de partida e o que precisa mudar.' },
  { title: 'Uma equipe, do começo ao fim.', body: 'Quem planeja acompanha a execução e responde pelo resultado, sem troca de mãos no meio do caminho.' },
  { title: 'Resultado medido, não prometido.', body: 'Cada etapa termina com um indicador combinado antes, conferido junto com a sua equipe.' },
]

// Clientes fictícios: nomes em texto, no lugar de logotipos
// Marcas fictícias, desenhadas para o exemplo (public/exemplos/marcas)
export const clients = [
  ['Norte Logística', 'norte-logistica'], ['Vale Engenharia', 'vale-engenharia'], ['Horizonte Saúde', 'horizonte-saude'],
  ['Bússola Educação', 'bussola-educacao'], ['Prisma Varejo', 'prisma-varejo'], ['Cobalto Energia', 'cobalto-energia'],
  ['Litoral Turismo', 'litoral-turismo'], ['Serra Alimentos', 'serra-alimentos'], ['Ponte Seguros', 'ponte-seguros'],
  ['Faro Mídia', 'faro-midia'], ['Raiz Agro', 'raiz-agro'], ['Órbita Telecom', 'orbita-telecom'],
].map(([name, slug]) => ({ name, logo: `./exemplos/marcas/${slug}.svg` }))

export const audience = [
  { icon: Rocket, title: 'Equipes novas', body: 'Que precisam organizar o trabalho desde o primeiro dia, sem perder o ritmo.' },
  { icon: Users, title: 'Gestores', body: 'Que acompanham muitos projetos ao mesmo tempo e querem ver o que importa.' },
  { icon: Building2, title: 'Organizações', body: 'Que vão mudar um processo grande e não podem parar a operação para isso.' },
]

export const problem = [
  'A maioria dos projetos atrasa pelo mesmo motivo: o objetivo muda no meio do caminho e ninguém percebe a tempo.',
  'As planilhas se multiplicam, as reuniões viram relato de status e as decisões ficam para a próxima semana.',
  'No fim, a entrega acontece, mas sem a mudança que justificou o projeto.',
]

export const steps = [
  { n: '01', icon: Search, title: 'Diagnóstico', body: 'Entendemos o objetivo, os números de partida e o que já foi tentado antes.' },
  { n: '02', icon: Map, title: 'Plano', body: 'Etapas curtas, com responsáveis, prazos e um indicador para cada uma.' },
  { n: '03', icon: ClipboardCheck, title: 'Execução e acompanhamento', body: 'Seguimos junto, revisando o plano a cada etapa com a sua equipe.' },
]

export const services = [
  { icon: Compass, title: 'Planejamento de projetos', body: 'Do objetivo ao cronograma, com riscos e responsáveis claros.', href: '#planejamento' },
  { icon: Layers, title: 'Gestão de portfólio', body: 'Todos os projetos num lugar só, com prioridades combinadas.', href: '#portfolio', featured: true },
  { icon: LineChart, title: 'Indicadores e painéis', body: 'Os números certos, atualizados e fáceis de ler.', href: '#indicadores' },
  { icon: Handshake, title: 'Gestão de mudanças', body: 'Pessoas preparadas para o processo novo antes de ele começar.', href: '#mudancas' },
  { icon: ShieldCheck, title: 'Processos e qualidade', body: 'Processos simples, documentados e conferidos.', href: '#processos' },
  { icon: GraduationCap, title: 'Treinamento de equipes', body: 'Oficinas práticas, com os casos da própria equipe.', href: '#treinamento' },
  { icon: BarChart3, title: 'Análise de dados', body: 'Perguntas respondidas com os dados que você já tem.', href: '#dados' },
  { icon: Lightbulb, title: 'Ideação e protótipos', body: 'Ideias testadas com pessoas reais antes do investimento.', href: '#prototipos' },
  { icon: Headphones, title: 'Acompanhamento contínuo', body: 'Uma equipe de apoio depois da entrega, pelo tempo que fizer sentido.', href: '#acompanhamento' },
]

export const stats = [
  { value: '+120', label: 'projetos entregues' },
  { value: '+60', label: 'clientes atendidos' },
  { value: '+12', label: 'anos de experiência' },
]

export const testimonials = [
  { quote: 'Em seis meses, saímos de doze planilhas para um painel só. As reuniões de segunda ficaram com metade do tempo.', name: 'Marina Albuquerque', role: 'Diretora de Operações, Norte Logística' },
  { quote: 'O plano tinha etapas que a equipe conseguia cumprir. Pela primeira vez, entregamos a mudança no prazo combinado.', name: 'Rafael Teixeira', role: 'Gerente de Projetos, Vale Engenharia' },
  { quote: 'O treinamento usou os nossos próprios casos. A equipe saiu aplicando no dia seguinte.', name: 'Camila Rocha', role: 'Coordenadora de Pessoas, Horizonte Saúde' },
]

export const experience = [
  { icon: Building2, title: 'Projetos de grande porte', body: 'Mudanças de processo em equipes com centenas de pessoas.' },
  { icon: BarChart3, title: 'Decisões com dados', body: 'Painéis de indicadores usados no dia a dia da gestão.' },
  { icon: Award, title: 'Equipe certificada', body: 'Consultores com certificações em gestão de projetos e processos.' },
]

export const footer = [
  { title: 'Empresa', links: [['Sobre', '#sobre'], ['Clientes', '#clientes'], ['Conteúdo', '#conteudo-acme'], ['Trabalhe conosco', '#vagas'], ['Contato', '#contato']] },
  { title: 'Serviços', links: [['Planejamento de projetos', '#planejamento'], ['Gestão de portfólio', '#portfolio'], ['Indicadores e painéis', '#indicadores'], ['Gestão de mudanças', '#mudancas'], ['Treinamento de equipes', '#treinamento']] },
  { title: 'Legal', links: [['Privacidade', '#privacidade'], ['Termos de uso', '#termos']] },
]
