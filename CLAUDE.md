# Genesi. Orientações de trabalho

Monorepo pnpm do Genesi., o framework em React e Vue para construir design systems. Os pacotes se chamam `@genesi/*`.

| Leia | Para saber |
|---|---|
| [README.md](README.md) | Os pacotes, a instalação e as pastas |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Onde cada coisa mora, nomes, idioma, forma e cor, histórias, commits |
| [VISION.md](VISION.md) | O que é do framework, do design system e do produto; quando recusar |
| [architecture/README.md](architecture/README.md) | Por que é assim: papéis, receitas, partes e escopo |
| [ROADMAP.md](ROADMAP.md) | O que falta e os defeitos conhecidos |
| [quality/README.md](quality/README.md) | O que cada conferência protege, e o que nenhuma vê |

## Regras que não se negociam

- **O Genesi. é só o framework.** Marca, cor, fonte, logotipo ou preferência de uma organização não entra em pacote, exemplo, teste nem documento. Vai para o design system
  dela, num repositório à parte. O modelo está em [examples/design-system](examples/design-system).
- **Nada sobra.** O que não serve a um projeto novo sai: nome antigo, caminho de transição, relatório de etapa, captura de tela. O histórico fica no Git.
- **React e Vue são equivalentes,** cada um com exemplos idiomáticos. O que muda em um muda no outro, no mesmo pull request.
- **Privacidade.** Nenhum nome, dado, tela ou material de quem usa o framework em código, exemplo, teste, documento ou commit. Exemplos usam empresas fictícias. `/docs/` é
  anotação local, ignorada pelo Git: não a cite em arquivo público.
- **O nome é Genesi., com o ponto,** também no meio da frase; em código, não ([a grafia](CONTRIBUTING.md#o-nome-genesi)). A única assinatura é o texto "Tecnologia Syntel
  Soluções", no rodapé da documentação.

## Antes de mudar

- Confira `git status` e preserve as mudanças que já estavam lá.
- Confirme convenções e comandos nos arquivos. Questão aberta não se resolve por conveniência no código.

## Ao mudar

- Conforme o risco, avalie comportamento, CSS distribuído, tipos, teclado, foco, temas, localização e consumo fora do monorepo. O que funciona pelo workspace pode falhar
  no pacote instalado.
- Justifique dependência ou abstração nova.
- Uma página de texto se escreve uma vez, em `apps/docs/src/docs`; o que muda por tecnologia vai em `<Framework>` ou `<In>`. O menu fica em
  `apps/docs/.storybook/navigation.js`.
- A aparência da documentação (`--doc-*`) não chega aos exemplos, e a dos exemplos não chega a ela.
- Capacidade nova que se possa ver entra também no Framework Playground, só pela entrada pública.
- Atualize testes, histórias e documentação junto. Mudança que alguém de fora nota leva um changeset.
- Testes visuais, testes automáticos de acessibilidade e revisão humana se complementam. Investigue a diferença antes de atualizar uma referência.

## Comandos

| Comando | Para quê |
|---|---|
| `corepack pnpm install` | Instala o workspace. Node em `.nvmrc` |
| `corepack pnpm test` | Testes de todos os pacotes |
| `corepack pnpm build` | CSS dos tokens, tipos e o pacote React |
| `corepack pnpm --filter @genesi/react typecheck` | Tipos do React, sem gerar arquivos |
| `corepack pnpm storybook`, `storybook:react` | A documentação, nas portas 6006 e 6007 |
| `corepack pnpm build-storybook` | Os dois Storybooks do site, estáticos. As conferências abaixo os leem; para o React, `--dir storybook-static/react` |
| `corepack pnpm --filter @genesi/docs <conferência>` | `a11y`, `interaction`, `server`, `site`, `navigation`, `playground`, `visual parity`, `catalog --check` |
| `node distribution/pack.mjs --out <pasta>` | Os cinco pacotes em arquivos, para instalar num projeto ou conferir |
| `node distribution/check.mjs`, `node examples/check.mjs`, `node quality/size.mjs` | As provas num projeto de fora, com `--out <pasta>` |
| `corepack pnpm changeset` | Registra uma mudança a publicar |

Nunca diga que um comando passou sem tê-lo executado nesta tarefa. Commit, push, versão e publicação, só quando pedidos.

## Ao encerrar

Relate o que mudou, as verificações executadas com o resultado de cada uma, as limitações e a próxima ação. Separe o que está concluído do que é proposta.
