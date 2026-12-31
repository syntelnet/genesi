# Exemplos públicos

Os arquivos que a documentação mostra para copiar. Só usam caminhos públicos dos pacotes, sem marca e com dados fictícios.

| Pasta | O que tem |
|---|---|
| `vue/`, `react/` | Um exemplo por peça que lê receitas, com o nome dela; `FirstScreen`, a tela do tutorial; e `OptionCard`, o do caminho de quem desenha (experimental) |
| `project/vue/`, `project/react/` | O projeto do tutorial **Primeira tela**, com os comandos em `install.sh` |

O Storybook mostra o próprio arquivo, com `<Example name="Button" />`, e o índice em texto (`llms/button.md`) o traz inteiro. Não há cópia para atualizar.

```sh
corepack pnpm build
node examples/check.mjs --out ~/exemplos              # com os pacotes deste checkout
node examples/check.mjs --out ~/exemplos --registry   # os comandos do tutorial, com o que está no npm hoje
```

A conferência instala fora do workspace, compila (com os tipos, no React), usa cada exemplo pelo teclado, roda o axe nos dois temas e provoca os dois
erros comuns dos tutoriais. No Vue não há verificação de tipos: propriedade inventada é acusada por `apps/docs/scripts/catalog.mjs --check`.

Exemplo novo: um arquivo em cada pasta, com o mesmo nome, e o comportamento dele em `PIECES`, no `check.mjs`. Sem isso, a conferência não começa.
