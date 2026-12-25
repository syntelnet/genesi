export default {
  // Exemplos da página Fundamentos/Tipografia (Tipografia.mdx); não aparecem sozinhos no menu
  title: 'Interno/Fundamentos/Tipografia',
  tags: ['!autodocs', '!dev'],
}

const styles = [
  ['Título da página', 'font-heading text-[28px] font-semibold', 'Projetos'],
  ['Título de abertura (Hero)', 'font-heading text-4xl font-semibold sm:text-5xl lg:text-6xl', 'Tecnologia que resolve'],
  ['Número grande', 'font-heading text-4xl font-semibold tabular-nums', '12.480'],
  ['Título de seção', 'font-heading text-xl font-semibold', 'Dados do projeto'],
  ['Menu', 'font-heading text-lg font-medium', 'Configurações'],
  ['Texto', 'text-sm', 'O projeto aparece na lista assim que o cadastro é aprovado.'],
  ['Texto de site', 'text-base sm:text-lg', 'Do diagnóstico à entrega, com a mesma equipe.'],
  ['Texto forte', 'text-sm font-semibold', 'Cadastro aprovado'],
  ['Apoio e rótulo', 'text-xs text-muted-foreground', 'Atualizado às 14:30 · Equipe de produto'],
]

export const Escala = {
  render: () => ({
    setup: () => ({ styles }),
    template: `
      <dl class="divide-y divide-border">
        <div v-for="[name, classes, sample] in styles" :key="name" class="grid gap-2 py-5 sm:grid-cols-[14rem_1fr] sm:items-baseline">
          <dt><span class="text-sm">{{ name }}</span><code class="mt-1 block text-xs text-muted-foreground">{{ classes }}</code></dt>
          <dd :class="classes">{{ sample }}</dd>
        </div>
      </dl>`,
  }),
}
