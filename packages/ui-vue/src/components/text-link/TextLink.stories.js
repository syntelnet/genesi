import { TextLink } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Ir a outra página ou a outro site, no meio do texto ou sozinho (`standalone`), como "Ver todos".',
  avoid: 'Para executar uma ação (salvar, apagar, abrir janela), `Button`. Link para outro site abre em nova aba e mostra o ícone.',
  keyboard: [
    ['Tab', 'Chega ao link'],
    ['Enter', 'Abre'],
  ],
  content: 'O texto diz o destino, fora de contexto também: **Ver regulamento**, não "clique aqui". Em link externo, o leitor de tela ouve que abre em nova aba.',
}

export default {
  id: 'componentes-textlink',
  title: 'Componentes/Ações/TextLink',
  tags: ['stable'],
  component: TextLink,
  parameters: { docs: { guide, description: { component: 'Link leva a outro lugar; ação (salvar, remover) é botão. Dentro de frase, sublinhado. Sozinho, `standalone` acrescenta a seta. Outro site abre em nova aba, com ícone e aviso ao leitor de tela.' } } },
}

export const Tipos = {
  render: () => ({
    components: { TextLink },
    template: `
      <div class="max-w-xl space-y-6 text-sm">
        <p>Confira as <TextLink href="#regras">regras de uso</TextLink> antes de enviar o arquivo.</p>
        <p><TextLink href="#clientes" standalone>Ver todos os clientes</TextLink></p>
        <p>Conheça os projetos no <TextLink href="https://example.com">site da Acme</TextLink>.</p>
        <p>Fale com a equipe: <TextLink href="mailto:contato@example.com">contato@example.com</TextLink></p>
      </div>`,
  }),
}
