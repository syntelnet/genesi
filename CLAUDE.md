# Genesi: orientações de trabalho

Monorepo pnpm dos pacotes `@syntelnet/*`, em transição de design system da Syntel Soluções a framework.

| Leia | Para saber |
|---|---|
| [VISION.md](VISION.md) | Destino, fronteiras entre framework, design system e produto, questões abertas |
| [ROADMAP.md](ROADMAP.md) | Fases, dependências, evidências e critérios para retirar contratos antigos |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Onde cada coisa mora, nomes, idioma, forma e cor, histórias, commits |
| [README.md](README.md) | Instalação, temas e pacotes atuais |

README, CONTRIBUTING e Storybook ainda descrevem o Genesi como o design system da Syntel. Valem como regra do código
atual; a visão diz para onde ele vai. Não os reescreva fora de uma tarefa que peça isso.

## Antes de mudar

- Identifique a tarefa pedida e o critério de aceite. Leia a ficha fornecida e só a parte pertinente do roteiro. Se a
  ficha não foi fornecida, peça: ela não está no repositório.
- Execute só o incremento pedido. Não avance para outra fase por conta própria.
- Confira `git status` e preserve as mudanças que já estavam lá.
- Confirme convenções e comandos nos arquivos. Uma questão aberta na visão não se resolve por conveniência no código.

## O que preservar

- APIs públicas, compatibilidade documentada, licenças e autoria. Nome trocado continua valendo, com aviso, como diz o
  CONTRIBUTING. `packages/brand` tem licença própria, fora da MIT.
- A separação entre framework e identidades: preferência visual de uma organização não vira regra do framework, e o
  framework não depende do design system de ninguém. Não crie vínculos novos com `@syntelnet/brand`.
- A privacidade dos consumidores: nenhum nome, dado, tela ou material privado em código, exemplo, teste, documento ou
  commit. `/docs/` é anotação local, ignorada pelo Git: não a cite em arquivo público.

## Ao mudar

- Mantenha React e Vue equivalentes, cada um com exemplos idiomáticos.
- Conforme o risco, avalie comportamento, CSS distribuído, tipos, teclado, foco, temas, localização e consumo fora do
  monorepo. O que funciona pelo workspace pode falhar no pacote instalado.
- Justifique dependência ou abstração nova. Decisão de impacto duradouro registra alternativas e consequências.
- Capacidade nova do framework que se possa ver entra também no Framework Playground, só pela entrada pública.
- Atualize testes, histórias e documentação junto. Mudança que alguém de fora nota leva um changeset.
- Testes visuais, testes automáticos de acessibilidade e revisão humana se complementam: nenhum substitui o outro.
  Investigue a diferença antes de atualizar uma referência ou aprovar uma mudança visual.

## Comandos

Definidos no `package.json` da raiz e dos pacotes, no CONTRIBUTING e em `.github/workflows/ci.yml`. Node em `.nvmrc`.

| Comando | Finalidade |
|---|---|
| `corepack pnpm install` | Instala as dependências do workspace |
| `corepack pnpm test` | Testes de todos os pacotes que os têm |
| `corepack pnpm build` | Tokens, logotipos, tipos e o pacote React |
| `corepack pnpm --filter @syntelnet/ui-react typecheck` | Tipos do pacote React, sem gerar arquivos |
| `corepack pnpm storybook` | Documentação Vue, na porta 6006 |
| `corepack pnpm storybook:react` | Documentação React, na porta 6007 |
| `corepack pnpm build-storybook` | Os dois Storybooks, estáticos |
| `corepack pnpm --filter @syntelnet/docs a11y` | Acessibilidade das histórias Vue; exige o Storybook estático |
| `corepack pnpm --filter @syntelnet/docs a11y --dir storybook-static/react` | O mesmo, nas histórias React |
| `corepack pnpm --filter @syntelnet/docs playground` | O roteiro do Framework Playground; exige o Storybook estático. Para React, `--dir storybook-static/react`; com um servidor aberto, `--url` |
| `corepack pnpm changeset` | Registra uma mudança a publicar |

Nunca diga que um comando passou sem tê-lo executado nesta tarefa. Commit, push, versão e publicação, só quando pedidos.

## Ao encerrar

Relate o que mudou, as verificações executadas e o resultado de cada uma, limitações, pendências e a próxima ação.
Separe o que está concluído do que é proposta. Atualize a situação no roteiro só com a evidência da fase em mãos.
