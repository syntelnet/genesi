# @genesi/tokens

Os temas do [Genesi.](https://github.com/syntelnet/genesi): os papéis de cor, medida, sombra, tempo e fonte que as peças usam,
e as ferramentas para escrever uma identidade em dados. Traz pronta a identidade neutra, cinza e azul, com a fonte do sistema.

```sh
npm install @genesi/tokens
```

Quem usa `@genesi/vue` ou `@genesi/react` já o recebe: o `styles.css` de cada um importa o daqui.

| Entrada | Para quê |
|---|---|
| `@genesi/tokens/styles.css` | O tema completo no Tailwind 4: os nomes, a folha dos escopos e a identidade neutra |
| `@genesi/tokens/tailwind.css` | Só os nomes, para o Tailwind 4 |
| `@genesi/tokens/tailwind` | Só os nomes, no preset do Tailwind 3 |
| `@genesi/tokens/scope.css` | A folha dos escopos. Serve com qualquer CSS |
| `@genesi/tokens/neutral.css` | Os valores da identidade neutra |
| `@genesi/tokens/neutral.json` | A identidade neutra em dados, para começar a sua a partir dela |
| `@genesi/tokens` | `validateIdentity`, `identityCss`, `resolveIdentity` (valores finais, para quem não usa CSS), `contrast`, `toDtcg`, `fromDtcg`, `ROLES` e `GROUPS` |

O tema vale onde estiver o atributo. Para o app inteiro, no `<html>`:

```html
<html data-genesi-scope="neutral" data-genesi-mode="light">
```

`data-genesi-mode="dark"` liga o escuro, e a classe `dark:` do Tailwind o segue.

## Uma identidade própria

Cores, medidas, sombras, tempos e fontes ficam num arquivo de dados. O pacote confere o arquivo e gera o CSS. A forma das peças
(o que é compacto, arredondado, em que ordem) fica nas receitas, em `@genesi/recipes`.

`mar.json`, com os papéis obrigatórios:

```json
{
  "name": "mar",
  "palette": { "azul": "#0b5563" },
  "base": { "font-text": ["Georgia", "serif"], "corner-control": "0.5rem" },
  "modes": {
    "light": {
      "background": "#ffffff", "layer": "#eef3f4", "layer-hover": "#dde7e9", "overlay": "#000000",
      "foreground": "#14262a", "muted-foreground": "#4a5f64", "placeholder": "#5a6e73",
      "primary": "{palette.azul}", "primary-hover": "#083f4a", "primary-foreground": "#ffffff",
      "border": "#cbd8db", "border-strong": "#6f868b", "ring": "{primary}", "error": "#b02020"
    }
  }
}
```

Um script do projeto, antes de montar o app:

```js
import { readFileSync, writeFileSync } from 'node:fs'
import { identityCss, validateIdentity } from '@genesi/tokens'

const mar = JSON.parse(readFileSync('mar.json', 'utf8'))
console.log(validateIdentity(mar).warnings)
writeFileSync('src/identidade.css', identityCss(mar)) // com erro nos dados, para aqui e diz quais são
```

No CSS do app, depois do `styles.css`, importe `identidade.css`. No `<html>`, troque `neutral` por `mar`. Para pôr a identidade só
num trecho da página, use `<GenesiScope>`, do pacote da sua tecnologia: ele leva os atributos também para as janelas que o trecho
abre. Um exemplo com duas identidades, em Vue e React, está em
[consumers/identity](https://github.com/syntelnet/genesi/tree/main/consumers/identity).

## De onde vem cada valor

| Camada | Onde se escreve | Vira variável CSS? |
|---|---|---|
| Referência | `palette`: os tons da identidade | Não. O tom entra pelo valor |
| Papel | `base`, `modes`, `density`, com os nomes do contrato (`ROLES`) | Sim, `--primary` |
| Decisão de uma peça | Na receita da identidade | Não. Um papel como `--button-bg` multiplicaria nomes públicos sem ganho |

São três eixos, e cada papel pertence a um só. Por isso não há disputa entre eles.

| Eixo | Chave | Atributo | O que muda |
|---|---|---|---|
| Identidade | `name` | `data-genesi-scope` | Tudo |
| Modo | `modes.light`, `modes.dark` | `data-genesi-mode` | Cores, sombras e opacidade do vidro |
| Densidade | `density.<nome>` | `data-genesi-density` | `control-height` e `gutter` |

## Regras

- **Obrigatórios:** os 14 papéis do exemplo, em cada modo declarado. O claro é sempre necessário; o escuro, não.
- **Padrão:** papel opcional que falta usa outro da mesma identidade (`link` usa `primary`) ou um valor neutro (canto `0px`,
  fonte do sistema). Nunca usa o valor da página.
- **Grupo:** `success`, `warning` e `info` se declaram juntos ou não se declaram. As cinco cores de gráfico também. Sem o
  grupo, a conferência avisa e a peça fica sem cor.
- **Fundo suave de situação:** `success`, `warning`, `error` e `info` têm três papéis opcionais cada: `warning-soft` (fundo),
  `warning-soft-foreground` (texto) e `warning-soft-muted-foreground` (texto de apoio). `Notice` e `Toast` os usam. Sem eles, o
  fundo é `layer`, com os textos de sempre. Quando um é declarado, a conferência mede o contraste dos textos e do ícone.
- **Sem transparência:** um papel guarda cor opaca, para o contraste poder ser medido. Se o desenho traz uma camada transparente,
  como preto a 8%, declare a cor que ela dá sobre o fundo: sobre branco, `#ebebeb`. Ou aplique a transparência na classe: `bg-primary/10`.
- **Um modo não completa o outro:** papel opcional declarado só no claro é erro.
- **Herança:** um escopo diz só o que muda. O modo, a densidade ou a identidade que ele não disser vêm do escopo de fora e, sem
  nenhum, do `<html>`. Quando a identidade muda, não sobra valor da anterior.
- **Precedência:** classe no uso, receita da identidade, CSS da identidade, folha do framework.
- **Fonte:** a identidade diz a família. Nada aqui carrega arquivo de fonte: o projeto importa a sua.
- **Impressão:** o escuro só vale na tela. No papel, o trecho sai claro. Tamanho e margem da página ficam com o projeto.
- **Movimento reduzido:** é garantia do framework e vence os tempos da identidade.
- **`dark:` do Tailwind:** vale em qualquer trecho dentro de um escopo escuro, mesmo num escopo claro posto dentro dele. Prefira os
  papéis, que já mudam com o modo.

## O que a conferência diz

Cada frase começa pelo caminho do valor. Erro impede a geração:

```text
modes.light.primary: {palette.azu} não existe; você quis dizer "palette.azul"?
modes.light.ring: o apelido dá a volta: ring → link → ring; um deles precisa de um valor
base.corner-control: "8" está sem unidade; escreva "8px"
palette.Azul: repete palette.azul, só com outra caixa; dê nomes diferentes
modes.light.error: papel obrigatório ausente (erro)
```

Contraste abaixo do WCAG 2.2 AA, grupo não declarado e lista de fontes sem família genérica são avisos, porque dependem de
onde a identidade usa cada papel. Chave repetida num arquivo JSON não é percebida: o próprio JSON fica com a última.

## Troca com outras ferramentas

`toDtcg` e `fromDtcg` leem e escrevem um **subconjunto** do formato do Design Tokens Community Group, 2025.10. Serve para
levar valores de uma ferramenta a outra. A fonte continua sendo o arquivo da identidade, porque o formato não tem lugar para
modo, densidade, papel obrigatório nem padrão.

```js
const { files, lost } = toDtcg(mar)          // files.base, files.light, files.dark, files.density
const { source, lost: fora } = fromDtcg({ name: 'mar', light, dark, roles: { 'cor.texto.padrao': 'foreground' } })
```

| | |
|---|---|
| Tipos | `color` (srgb), `dimension`, `number`, `duration`, `cubicBezier`, `fontFamily`, `shadow` |
| Apelidos | `{grupo.nome}`, dentro do mesmo arquivo |
| `$type` | No token ou no grupo |
| Recusado, com mensagem | `$ref`, `$extends`, `$root`, cor em texto (`"#1a2b3c"`), cor com transparência num papel, token sem tipo |
| Fora | Os outros tipos e os arquivos do Resolver |
| Perdido, listado em `lost` | Na saída: eixos da fonte, espaço entre palavras, apelido para outro arquivo e apelido em sombra com transparência. Na entrada: `$description`, `$extensions`, `$deprecated`, gama maior que srgb e token que não é cor nem tem papel |

Não é suporte completo ao formato, e nenhuma ferramenta de design foi testada: só arquivos escritos para os testes.

Licença [MIT](LICENSE).
