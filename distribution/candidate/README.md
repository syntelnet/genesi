# Candidato do Genesi. Framework

Esta pasta basta para instalar o framework numa máquina que nunca viu o repositório dele. Versão {{versao}}, conteúdo `{{conteudo}}`.

O que já está no npm é o que [releases.json](https://github.com/syntelnet/genesi/blob/main/distribution/releases.json) diz. O que estiver lá, instale de lá: esta pasta é para ensaiar antes.

Origem: revisão {{origem}}.

## Comece por aqui

```sh
node conferir.mjs                 # a pasta chegou inteira
cd exemplos/react                 # ou exemplos/vue
npm ci
npx playwright install chromium   # só para o teste
npm run build && npm run typecheck && npm test
```

O npm busca as bibliotecas de fora. Os pacotes daqui vêm só de `pacotes/`.

| Pasta | O que tem |
|---|---|
| `pacotes/` | O framework, sem marca, fonte nem crédito. É o que um design system novo instala. `pacotes/notas/` diz o que mudou |
| `publicados/` | Os `@syntelnet/*` com a versão que os changesets pendentes pedem. Servem para ensaiar a migração de quem já usa, e trazem a marca, com a licença dela |
| `api/` | O que cada entrada exporta, e a ficha de cada peça em Vue e em React |
| `exemplos/` | Um projeto pequeno em cada framework, com uma identidade fictícia, trava e teste de uso |
| `atualizacao/` | Um projeto por troca de versão, com a trava de antes e a de depois. É o que a prova instala, usa e desfaz |
| `origem/` | O diff que ainda não estava gravado, quando havia um |
| `manifesto.json` | Origem, ambiente, versões, dependências e SHA-256 de cada arquivo |

| Pacote | Versão | Arquivo | SHA-256 |
|---|---|---|---|
{{pacotes}}

Dependências entre eles: `@genesi/vue` → `@genesi/base` e `@genesi/react` → `@genesi/base`, sempre na versão exata. Um projeto instala
a base e um adaptador, e só pode haver **uma** cópia da base: com duas, a identidade de uma não chega às peças da outra.

## Usar num repositório novo

1. Copie os dois tarballs do seu framework para dentro do repositório, por exemplo em `vendor/genesi/`, e grave-os no Git. A trava guarda o resumo deles.
2. No `package.json`, peça os dois por arquivo: `"@genesi/base": "file:vendor/genesi/…tgz"` e o adaptador. Se o repositório for um pacote que outros
   instalam, o pedido é outro: veja [abaixo](#um-design-system-em-pacote-próprio).
3. No `.npmrc`, feche o escopo: `@genesi:registry=http://127.0.0.1:9/`. **Não pule este passo:** com ele, se
   faltar um pacote a instalação para, em vez de procurá-lo no npm.
4. Copie de `exemplos/` o que servir: `identity.json` (valores), `src/recipes.js` (forma) e `identity.mjs` (gera o CSS).

Com o pnpm, a base precisa também de uma linha no `pnpm-workspace.yaml`, porque o adaptador a pede pela versão:

```yaml
overrides:
  '@genesi/base': file:vendor/genesi/genesi-base-….tgz
```

**TypeScript no Vue:** os componentes não têm tipos. Copie `exemplos/vue/src/env.d.ts`, ou o projeto estrito não compila.
**Nuxt:** ponha `build: { transpile: ['@genesi/vue'] }`. Sem isso o projeto compila e o servidor responde 500, porque o Node não abre `.vue`.
**Next.js:** nada a configurar.

Um repositório novo **não** deve apontar para a pasta do framework, nem com `npm link` nem com alias: o que se quer saber é se o pacote basta.

### Um design system em pacote próprio

O pacote que outros projetos instalam **não pode pedir o framework por `file:` em `dependencies`**: o caminho não existe no projeto de quem instala, e o
npm para com `ENOENT`. Ele pede a versão exata a quem o usa, e fica com os tarballs só para desenvolver:

```json
{
  "name": "@exemplo/design-system",
  "version": "1.0.0",
  "type": "module",
  "files": ["src"],
  "exports": { ".": "./src/index.js", "./styles.css": "./src/styles.css" },
  "peerDependencies": {
    "@genesi/base": "{{versao}}",
    "@genesi/react": "{{versao}}"
  },
  "devDependencies": {
    "@genesi/base": "file:vendor/genesi/genesi-base-{{versao}}.tgz",
    "@genesi/react": "file:vendor/genesi/genesi-react-{{versao}}.tgz"
  }
}
```

A folha dele traz a do framework, os valores e as classes das receitas, que o Tailwind não procura sozinho dentro de `node_modules`:

```css
@import '@genesi/react/styles.css';
@import './identity.css';
@source './recipes.js';
```

O projeto que o instala importa `tailwindcss` e depois essa folha. Enquanto o framework não está no npm, ele também recebe os dois tarballs e pede os três por
arquivo. Assim há uma cópia só da base. Em Vue, troque `react` por `vue`. Conferido com npm e pnpm, nos dois frameworks.

## O que já dá para fazer

| Situação | O quê | Evidência |
|---|---|---|
| **Pronto para experimento** | Criar um design system sobre `pacotes/`, em Vue ou em React, com Tailwind 4 e Vite | Os dois exemplos, instalados do zero sem acesso ao repositório de origem |
| **Pronto para experimento** | Desenhar no servidor com Next.js ou Nuxt | Instalado, compilado e usado nos dois |
| **Pronto para integração** | Atualizar um projeto que usa `@syntelnet/*` para `publicados/`, e voltar | Ensaiado com a tela do tutorial, em Vue e em React. Leia antes o que muda, em `publicados/notas/` |

Antes de usar `pacotes/` num produto, saiba que é a série 0.x: a identidade e as receitas são entradas experimentais e podem mudar de nome.

## Cenários de migração

| De | Para | Caminho |
|---|---|---|
| Nada | Um design system próprio | `pacotes/`, a partir de um dos exemplos |
| `@syntelnet/*` do npm | A próxima versão deles | `publicados/`: troque a versão e instale. Mudar código só se a nota da versão pedir |
| `@syntelnet/*` | Um design system próprio | Ainda não ensaiado. Troque projeto a projeto: caminhos, folha de estilo, atributo no `<html>`, e no lugar do crédito, `brand` |

Nunca as duas famílias no mesmo projeto: a configuração de uma não chega às peças da outra.

A lista do que é da marca e passa para o design system da Syntel está em
[architecture/migration.md](https://github.com/syntelnet/genesi/blob/main/architecture/migration.md#lista-de-transferência), no repositório público.
**Copiar, e não mover**, com a licença junto. Fora dele, a marca não é livre: leia o `LICENSE` de `@syntelnet/brand`.

## Atualizar e voltar

Dois candidatos podem ter a mesma versão. Quem os distingue é o `content` do `manifesto.json`, um resumo do conteúdo dos três pacotes neutros. Com o mesmo número e outro
conteúdo, a trava do projeto recusa o arquivo trocado, e precisa ser refeita.

1. Rode `node conferir.mjs` na pasta nova.
2. Guarde `package.json` e a trava do projeto num commit.
3. Troque os tarballs, a **base e o adaptador juntos**, e instale.
4. Compile, confira os tipos e rode os testes do projeto.

Para voltar, devolva os dois arquivos e os tarballs anteriores e rode `npm ci`. No ensaio, a volta deu o mesmo compilado, byte a byte.

## Lacunas

- **Peças com forma aberta:** oito (botão, entrada de texto, campo, superfície, janela, caixa, opção e chave). As outras seguem cores, cantos e fontes, e não a forma.
- **Portais:** só a janela leva a identidade. Lista, menu e dica usam a da página.
- **Tipos no Vue:** não há. No React há, também em NodeNext.
- **Tamanho do texto e espaço interno** ainda não são valores da identidade.
- **Ícones:** `lucide-vue-next`, usado no Vue, foi trocado por `@lucide/vue` pelos autores, e a instalação avisa.
- **Navegador:** a prova é no Chromium. Firefox e Safari de verdade, leitor de tela e inspeção por pessoas não foram feitos.
- **Tailwind 3:** funciona, mas os exemplos daqui são no 4.

## Referência do que está publicado

{{referencia}} Serve para comparar a migração com o comportamento de antes. Fica fora do Git: peça a pasta à mantenedora e
aponte `GENESI_REFERENCE` para ela. Não a regrave.
