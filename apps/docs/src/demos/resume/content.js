// Currículo de uma pessoa fictícia, em quatro idiomas. Nomes, contatos e organizações são inventados.
// O que não muda com o idioma (contatos, empresas, tecnologias) fica uma vez só; os textos, por idioma.
export const locales = [
  { value: 'pt-BR', label: 'Português', short: 'PT' },
  { value: 'en', label: 'English', short: 'EN' },
  { value: 'es', label: 'Español', short: 'ES' },
  { value: 'fr', label: 'Français', short: 'FR' },
]

const photo = './exemplos/pessoa.svg'
const online = { label: 'example.com/marina', href: 'https://example.com/marina' }
const contacts = [
  { key: 'email', icon: 'mail', label: 'marina@example.com', href: 'mailto:marina@example.com' },
  { key: 'code', icon: 'code', label: 'example.dev/marina', href: 'https://example.dev/marina' },
  { key: 'site', icon: 'site', ...online },
  { key: 'phone', icon: 'phone', label: '+55 11 5550-0123', href: 'tel:+551155500123' },
  { key: 'profile', icon: 'profile', label: 'marinaduarte' },
]
const expertise = [
  ['JavaScript', 'TypeScript', 'Node.js', 'HTML', 'CSS', 'REST'],
  ['PHP', 'Laravel', 'PostgreSQL', 'Redis', 'Docker'],
  ['Vue.js', 'React', 'Nest.js', 'Tailwind'],
  ['Vitest', 'Playwright', 'PHPUnit'],
  ['Git', 'Scrum', 'Kanban', 'CI/CD'],
]

// Empresas em ordem, da atual para a primeira: cidade, ano de início e fim (mês como índice em months), tecnologias
const jobs = [
  { key: 'acme', company: 'Acme Co.', city: 'São Paulo', from: [3, 2023], current: true, stack: ['Vue.js', 'TypeScript', 'Node.js', 'Nest.js', 'Vitest', 'Playwright', 'Design System', 'Storybook'] },
  { key: 'norte', company: 'Norte Logística', city: 'Recife', from: [2, 2021], to: [3, 2023], stack: ['Laravel', 'Vue.js', 'Inertia', 'PostgreSQL', 'Docker', 'PHPUnit', 'Scrum'] },
  { key: 'ponte', company: 'Ponte Seguros', city: 'Curitiba', from: [0, 2020], to: [1, 2021], stack: ['Node.js', 'TypeScript', 'React', 'REST', 'Jest'] },
  { key: 'raiz', company: 'Raiz Agro', city: 'Goiânia', from: [3, 2019], to: [11, 2019], stack: ['Vue.js', 'Laravel', 'PostgreSQL', 'PWA'] },
  { key: 'prisma', company: 'Prisma Varejo', city: 'Belo Horizonte', from: [5, 2017], to: [2, 2019], stack: ['React', 'TypeScript', 'Node.js', 'CSS Modules', 'Jest'] },
  { key: 'horizonte', company: 'Horizonte Saúde', city: 'Porto Alegre', from: [2016], to: [2017], stack: ['AngularJS', 'PHP', 'MySQL', 'REST'] },
  { key: 'orbita', company: 'Órbita Telecom', city: 'Fortaleza', from: [2015], to: [2016], stack: ['PHP', 'Laravel', 'MySQL', 'jQuery'] },
  { key: 'litoral', company: 'Litoral Turismo', city: 'Salvador', from: [2014], to: [2015] },
  { key: 'bussola', company: 'Bússola Educação', city: 'Florianópolis', from: [2013], to: [2014] },
  { key: 'solo', company: null, city: 'Belo Horizonte', from: [2012], to: [2013] },
]

const text = {
  'pt-BR': {
    country: 'Brasil',
    months: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
    now: 'atual',
    role: 'Desenvolvedora full stack sênior / Líder técnica',
    summary:
      'Desenvolve software desde 2012, com foco em resolver problemas práticos em plataformas web e mobile. Gosta de times pequenos, entregas frequentes e código que outras pessoas conseguem manter.',
    labels: {
      print: 'Imprimir currículo',
      contacts: 'Contatos',
      education: 'Educação',
      awards: 'Prêmios',
      expertise: 'Expertise',
      experience: 'Experiência profissional',
      online: 'Veja a versão online em',
    },
    education: [{ key: 'grad', title: 'Ciência da Computação', detail: 'Universidade do Vale, Belo Horizonte', period: '2008 – 2012' }],
    awards: [{ key: 'feira', title: 'Prêmio Jovem Pesquisadora em Computação', detail: 'Feira Nacional de Ciências · 2010' }],
    leadership: ['Liderança', 'Gestão de projetos'],
    solo: 'Autônoma',
    jobs: {
      acme: ['Engenheira de software sênior', 'Desenvolve o portal do cliente com uma equipe de seis pessoas, da pesquisa à entrega. Criou o sistema de design da Acme, que diminuiu as telas feitas à mão e encurtou as revisões.'],
      norte: ['Líder técnica', 'Liderou o time que levou o rastreio de entregas para o celular. Os chamados sobre prazo caíram pela metade, e o time passou a entregar a cada duas semanas.'],
      ponte: ['Desenvolvedora full stack sênior', 'Integrou a cotação de seguros a parceiros por API e escreveu as ferramentas que os outros times usam para testar essas integrações.'],
      raiz: ['Desenvolvedora full stack', 'Criou o aplicativo que os técnicos de campo usam sem internet, com os dados enviados quando o sinal volta.'],
      prisma: ['Desenvolvedora frontend', 'Construiu a loja virtual e o painel de pedidos, com testes automáticos em todas as telas de compra.'],
      horizonte: ['Desenvolvedora web', 'Desenvolveu o agendamento de consultas pela internet, que tirou metade das ligações da central.'],
      orbita: ['Desenvolvedora web', 'Manteve o portal de atendimento e migrou o sistema antigo de chamados, sem parar o atendimento.'],
      litoral: ['Desenvolvedora web', 'Primeiro emprego numa equipe: sites de reservas de hotéis e pacotes, para web e celular.'],
      bussola: ['Desenvolvedora web júnior', 'Montou as páginas dos cursos a distância e o painel de notas dos professores.'],
      solo: ['Desenvolvedora web', 'Começou a carreira criando sites e sistemas sob medida para negócios locais, com HTML, CSS, JavaScript, PHP e MySQL.'],
    },
  },
  en: {
    country: 'Brazil',
    months: ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'],
    now: 'present',
    role: 'Senior full stack developer / Tech lead',
    summary:
      'Building software since 2012, focused on solving practical problems on web and mobile platforms. Enjoys small teams, frequent releases and code that other people can maintain.',
    labels: {
      print: 'Print résumé',
      contacts: 'Contact',
      education: 'Education',
      awards: 'Awards',
      expertise: 'Expertise',
      experience: 'Work experience',
      online: 'See the online version at',
    },
    education: [{ key: 'grad', title: 'Computer Science', detail: 'Universidade do Vale, Belo Horizonte', period: '2008 – 2012' }],
    awards: [{ key: 'feira', title: 'Young Computing Researcher Award', detail: 'National Science Fair · 2010' }],
    leadership: ['Leadership', 'Project management'],
    solo: 'Freelance',
    jobs: {
      acme: ['Senior software engineer', 'Builds the customer portal with a team of six, from research to delivery. Created the Acme design system, which cut hand-made screens and shortened reviews.'],
      norte: ['Tech lead', 'Led the team that brought delivery tracking to mobile. Support requests about delivery times fell by half, and the team moved to releases every two weeks.'],
      ponte: ['Senior full stack developer', 'Connected insurance quotes to partners through an API and wrote the tools other teams use to test those integrations.'],
      raiz: ['Full stack developer', 'Built the app field technicians use offline, sending the data once the signal comes back.'],
      prisma: ['Frontend developer', 'Built the online shop and the order dashboard, with automated tests on every checkout screen.'],
      horizonte: ['Web developer', 'Built online appointment booking, which took half the calls off the call center.'],
      orbita: ['Web developer', 'Maintained the support portal and migrated the old ticket system without stopping support.'],
      litoral: ['Web developer', 'First job on a team: hotel and package booking sites, for web and mobile.'],
      bussola: ['Junior web developer', 'Built the online course pages and the teachers’ grade dashboard.'],
      solo: ['Web developer', 'Started out building custom websites and systems for local businesses, with HTML, CSS, JavaScript, PHP and MySQL.'],
    },
  },
  es: {
    country: 'Brasil',
    months: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
    now: 'actualidad',
    role: 'Desarrolladora full stack sénior / Líder técnica',
    summary:
      'Desarrolla software desde 2012, con foco en resolver problemas prácticos en plataformas web y móviles. Le gustan los equipos pequeños, las entregas frecuentes y el código que otras personas pueden mantener.',
    labels: {
      print: 'Imprimir currículum',
      contacts: 'Contacto',
      education: 'Formación',
      awards: 'Premios',
      expertise: 'Experiencia técnica',
      experience: 'Experiencia profesional',
      online: 'Vea la versión en línea en',
    },
    education: [{ key: 'grad', title: 'Ciencias de la Computación', detail: 'Universidade do Vale, Belo Horizonte', period: '2008 – 2012' }],
    awards: [{ key: 'feira', title: 'Premio Joven Investigadora en Computación', detail: 'Feria Nacional de Ciencias · 2010' }],
    leadership: ['Liderazgo', 'Gestión de proyectos'],
    solo: 'Independiente',
    jobs: {
      acme: ['Ingeniera de software sénior', 'Desarrolla el portal del cliente con un equipo de seis personas, de la investigación a la entrega. Creó el sistema de diseño de Acme, que redujo las pantallas hechas a mano y acortó las revisiones.'],
      norte: ['Líder técnica', 'Lideró el equipo que llevó el seguimiento de envíos al móvil. Las consultas sobre plazos bajaron a la mitad, y el equipo pasó a entregar cada dos semanas.'],
      ponte: ['Desarrolladora full stack sénior', 'Integró la cotización de seguros con socios por API y escribió las herramientas que otros equipos usan para probar esas integraciones.'],
      raiz: ['Desarrolladora full stack', 'Creó la aplicación que los técnicos de campo usan sin internet, con los datos enviados cuando vuelve la señal.'],
      prisma: ['Desarrolladora frontend', 'Construyó la tienda en línea y el panel de pedidos, con pruebas automáticas en todas las pantallas de compra.'],
      horizonte: ['Desarrolladora web', 'Desarrolló la reserva de citas por internet, que quitó la mitad de las llamadas de la central.'],
      orbita: ['Desarrolladora web', 'Mantuvo el portal de atención y migró el antiguo sistema de solicitudes sin detener la atención.'],
      litoral: ['Desarrolladora web', 'Primer empleo en un equipo: sitios de reservas de hoteles y paquetes, para web y móvil.'],
      bussola: ['Desarrolladora web júnior', 'Armó las páginas de los cursos a distancia y el panel de notas de los profesores.'],
      solo: ['Desarrolladora web', 'Comenzó su carrera creando sitios y sistemas a medida para negocios locales, con HTML, CSS, JavaScript, PHP y MySQL.'],
    },
  },
  fr: {
    country: 'Brésil',
    months: ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'],
    now: 'aujourd’hui',
    role: 'Développeuse full stack senior / Responsable technique',
    summary:
      'Développe des logiciels depuis 2012, pour résoudre des problèmes concrets sur le web et le mobile. Aime les petites équipes, les livraisons fréquentes et le code que d’autres personnes peuvent maintenir.',
    labels: {
      print: 'Imprimer le CV',
      contacts: 'Contact',
      education: 'Formation',
      awards: 'Prix',
      expertise: 'Compétences',
      experience: 'Expérience professionnelle',
      online: 'Version en ligne sur',
    },
    education: [{ key: 'grad', title: 'Informatique', detail: 'Universidade do Vale, Belo Horizonte', period: '2008 – 2012' }],
    awards: [{ key: 'feira', title: 'Prix Jeune Chercheuse en Informatique', detail: 'Salon national des sciences · 2010' }],
    leadership: ['Leadership', 'Gestion de projet'],
    solo: 'Indépendante',
    jobs: {
      acme: ['Ingénieure logiciel senior', 'Développe le portail client avec une équipe de six personnes, de la recherche à la livraison. A créé le design system d’Acme, qui a réduit les écrans faits à la main et raccourci les revues.'],
      norte: ['Responsable technique', 'A dirigé l’équipe qui a porté le suivi des livraisons sur mobile. Les demandes sur les délais ont baissé de moitié, et l’équipe livre désormais toutes les deux semaines.'],
      ponte: ['Développeuse full stack senior', 'A relié les devis d’assurance aux partenaires par API et écrit les outils que les autres équipes utilisent pour tester ces intégrations.'],
      raiz: ['Développeuse full stack', 'A créé l’application que les techniciens de terrain utilisent hors ligne, avec l’envoi des données au retour du réseau.'],
      prisma: ['Développeuse frontend', 'A construit la boutique en ligne et le tableau des commandes, avec des tests automatiques sur chaque écran d’achat.'],
      horizonte: ['Développeuse web', 'A développé la prise de rendez-vous en ligne, qui a retiré la moitié des appels du standard.'],
      orbita: ['Développeuse web', 'A maintenu le portail d’assistance et migré l’ancien système de tickets sans interrompre l’assistance.'],
      litoral: ['Développeuse web', 'Premier poste en équipe : sites de réservation d’hôtels et de séjours, pour le web et le mobile.'],
      bussola: ['Développeuse web junior', 'A monté les pages des cours à distance et le tableau des notes des enseignants.'],
      solo: ['Développeuse web', 'A commencé sa carrière en créant des sites et des systèmes sur mesure pour des commerces locaux, avec HTML, CSS, JavaScript, PHP et MySQL.'],
    },
  },
}

// "abr/2023", ou só o ano quando o mês não importa
const date = (t, [month, year]) => (year === undefined ? String(month) : `${t.months[month]}/${year}`)

const build = (t) => ({
  name: { first: 'Marina', last: 'Duarte' },
  role: t.role,
  photo,
  online,
  summary: t.summary,
  labels: t.labels,
  contacts,
  education: t.education,
  awards: t.awards,
  expertise: [t.leadership, ...expertise],
  experience: jobs.map((job) => ({
    key: job.key,
    role: t.jobs[job.key][0],
    period: `${date(t, job.from)} – ${job.current ? t.now : date(t, job.to)}`,
    current: Boolean(job.current),
    company: job.company ?? t.solo,
    place: `${job.city}, ${t.country}`,
    body: t.jobs[job.key][1],
    stack: job.stack ?? [],
  })),
})

export const cv = Object.fromEntries(Object.entries(text).map(([locale, t]) => [locale, build(t)]))
