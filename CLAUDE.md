# Genesi. Orientações de trabalho

Monorepo pnpm do Genesi., a base em React e Vue para construir design systems. Os pacotes publicados se chamam `@syntelnet/*` e ainda trazem o tema e a marca da
Syntel Soluções; a distribuição sem marca existe, mas não tem nome definitivo nem está no npm.

| Leia | Para saber |
|---|---|
| [VISION.md](VISION.md) | Destino, fronteiras entre framework, design system e produto, questões abertas |
| [ROADMAP.md](ROADMAP.md) | Fases, dependências, evidências e critérios para retirar contratos antigos |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Onde cada coisa mora, nomes, idioma, forma e cor, histórias, commits |
| [README.md](README.md) | Instalação, temas e pacotes atuais |

README, CONTRIBUTING e Storybook apresentam o Genesi. como produto independente. Ao mexer neles:

- O nome público é **Genesi.**, em letra, sem símbolo e sempre com o ponto, que faz parte do logotipo e leva a cor `primary`. Vale no meio da frase; em código, não. A regra
  está no [CONTRIBUTING](CONTRIBUTING.md#o-nome-genesi). A única assinatura é o texto "Tecnologia Syntel Soluções" no rodapé; sem rodapé, sem crédito.
- Nome de pacote, link do repositório, autoria, histórico e licença ficam como são.
- Diga sempre se algo está **publicado**, é **experimental**, é **candidato local** ou é **exemplo**. Os números saem de `inventory/catalog.csv`.
- React e Vue têm o mesmo peso. Uma página de texto se escreve uma vez, em `apps/docs/src/docs`; o que muda por tecnologia vai em `<Framework>` ou `<In>`, e nada
  do outro lado aparece. O menu, as tecnologias e os endereços que mudaram ficam em `apps/docs/.storybook/navigation.js`.
- A aparência da documentação (`--doc-*`, em `apps/docs/.storybook`) não chega aos exemplos, e a dos exemplos (`apps/docs/.storybook/identity`) não chega a ela.
- O que é da marca (`apps/docs/src/brand`, `src/legacy`, `BrainRed`, `SyntelCredit`) sai só no Storybook de compatibilidade. Não o apague: quem já instalou
  depende dele.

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
| `corepack pnpm build-storybook` | Os dois Storybooks do site, estáticos |
| `corepack pnpm --filter @syntelnet/docs site` | O site sem marca, e a moldura separada dos exemplos; exige o Storybook estático. Para React, `--dir storybook-static/react` |
| `corepack pnpm --filter @syntelnet/docs navigation` | A navegação: escolher a tecnologia, buscar, trocar, voltar, endereços antigos. Exige o Storybook estático dos dois lados |
| `corepack pnpm build-storybook:compat` | Os mesmos, com o tema publicado e o que é da marca, em `apps/docs/compat-static`. Não vai para o site |
| `corepack pnpm --filter @syntelnet/docs compat` | O tema, as fontes e as peças da marca, para quem já usa; exige o de compatibilidade. Para React, `--dir compat-static/react` |
| `corepack pnpm --filter @syntelnet/docs a11y` | Acessibilidade das histórias Vue; exige o Storybook estático |
| `corepack pnpm --filter @syntelnet/docs a11y --dir storybook-static/react` | O mesmo, nas histórias React |
| `corepack pnpm --filter @syntelnet/docs playground` | O roteiro do Framework Playground; exige o Storybook estático. Para React, `--dir storybook-static/react`; com um servidor aberto, `--url` |
| `node --test quality/*.test.mjs architecture/*.test.mjs` | As regras de peso, e o registro das depreciações contra o código |
| `corepack pnpm changeset` | Registra uma mudança a publicar |

Nunca diga que um comando passou sem tê-lo executado nesta tarefa. Commit, push, versão e publicação, só quando pedidos.

## Ao encerrar

Relate o que mudou, as verificações executadas e o resultado de cada uma, limitações, pendências e a próxima ação.
Separe o que está concluído do que é proposta. Atualize a situação no roteiro só com a evidência da fase em mãos.
