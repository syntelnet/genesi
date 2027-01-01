# Exemplos

Os arquivos que a documentação mostra para copiar. Só usam caminhos públicos dos pacotes, com dados fictícios.

| Pasta | O que tem |
|---|---|
| `vue/`, `react/` | Um exemplo por peça que lê receitas, com o nome dela; `FirstScreen`, a tela do tutorial; e `OptionCard`, a opção que vira cartão |
| `project/vue/`, `project/react/` | O projeto do tutorial **Primeira tela**, com os comandos em `install.sh` |
| `design-system/` | O modelo de um design system em pacote próprio, para usar em vários projetos |

O Storybook mostra o próprio arquivo, com `<Example name="Button" />`, e o índice em texto (`llms/button.md`) o traz inteiro. Não há cópia para atualizar.

```sh
corepack pnpm build
node examples/check.mjs --out ~/exemplos              # com os pacotes deste checkout
node examples/check.mjs --out ~/exemplos --registry   # os comandos do tutorial, com o que está no npm hoje
```

A conferência instala fora do workspace, compila com os tipos, usa cada exemplo pelo teclado, roda o axe nos dois temas e provoca os erros comuns dos tutoriais. Instala
também o design system do modelo num projeto de cada tecnologia, e confere que os valores e a forma chegam às peças, à janela e ao tema escuro.

Exemplo novo: um arquivo em cada pasta, com o mesmo nome, e o comportamento dele em `PIECES`, no `check.mjs`. Sem isso, a conferência não começa.

## Criar um design system a partir do modelo

Copie `design-system/` para um repositório novo e troque o nome em `package.json`, em `identity.json` e em `src/index.js`.

| Arquivo | O que é |
|---|---|
| `identity.json` | Os valores: cores dos dois modos, cantos, medidas e fontes |
| `src/index.js` | A forma: só as receitas que mudam. Os tipos estão ao lado, em `index.d.ts` |
| `src/styles.css` | O que o projeto importa: o CSS gerado e o aviso para o Tailwind ler as receitas |
| `build.mjs` | Gera `dist/identity.css`, e para se houver erro nos dados |
| `identity.test.mjs` | Os valores e as receitas passam na conferência do Genesi. Ponha aqui também o gosto da identidade: "nenhum botão tem sombra" |

O pacote pede `@genesi/recipes` como dependência do projeto (*peer*), para não haver duas cópias. Quem usa instala os dois, importa o `styles.css` depois do do Genesi.,
põe o nome no `<html>` e envolve o app em `GenesiScope` com a identidade.
