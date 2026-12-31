# Uma identidade em dados

**Experimental: pode mudar ou sair em qualquer versão, sem manter o nome antigo. Não use em produto.**

Cores, medidas, sombras, tempos e fontes de uma identidade ficam num arquivo de dados. O pacote confere o arquivo e gera o
CSS. A forma das peças (o que é compacto, arredondado, em que ordem) fica nas receitas, em
`@syntelnet/recipes/experimental`.

## Exemplo mínimo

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
import { identityCss, validateIdentity } from '@syntelnet/tokens/experimental'

const mar = JSON.parse(readFileSync('mar.json', 'utf8'))
console.log(validateIdentity(mar).warnings)
writeFileSync('src/identidade.css', identityCss(mar)) // com erro nos dados, para aqui e diz quais são
```

A entrada do app, nesta ordem: o Tailwind, a folha do framework e a identidade.

```js
import './tailwind.css'
import '@syntelnet/tokens/experimental.css'
import './identidade.css'
```

Depois, `<GenesiScope>` em volta do trecho ou do app. Para a identidade valer também no que abre fora dele, ponha os atributos no
`<html>`: `<html data-genesi-scope="mar" data-genesi-mode="light">`. Só com os atributos, sem `GenesiScope`, cores, fontes e
cantos valem, e a altura e os tempos de botão e campo continuam os publicados.
Um exemplo completo, com duas identidades em Vue e React, está em
[experiments/identity](https://github.com/syntelnet/genesi/tree/main/experiments/identity).

## De onde vem cada valor

| Camada | Onde se escreve | Vira variável CSS? |
|---|---|---|
| Referência | `palette`: os tons da identidade | Não. O tom entra pelo valor |
| Papel | `base`, `modes`, `density`, com os nomes do contrato (`ROLES`) | Sim, `--primary` |
| Decisão de uma peça | Na receita da identidade | Não. Um papel como `--button-bg` multiplicaria nomes públicos sem ganho |

São três eixos, e cada papel pertence a um só. Por isso não há disputa entre eles.

| Eixo | Chave | Atributo | O que muda |
|---|---|---|---|
| Marca | `name` | `data-genesi-scope` | Tudo |
| Modo | `modes.light`, `modes.dark` | `data-genesi-mode` | Cores, sombras e opacidade do vidro |
| Densidade | `density.<nome>` | `data-genesi-density` | `control-height` e `gutter` |

## Regras

- **Obrigatórios:** os 14 papéis do exemplo, em cada modo declarado. O claro é sempre necessário; o escuro, não.
- **Padrão:** papel opcional que falta usa outro da mesma identidade (`link` usa `primary`) ou um valor neutro (canto `0px`,
  fonte do sistema). Nunca usa o valor da página.
- **Grupo:** `success`, `warning` e `info` se declaram juntos ou não se declaram. As cinco cores de gráfico também. Sem o
  grupo, a conferência avisa e a peça fica sem cor.
- **Um modo não completa o outro:** papel opcional declarado só no claro é erro.
- **Herança:** um escopo dentro de outro não herda valores. O `GenesiScope` herda o modo e a densidade, quando não diz os
  seus; só com os atributos, não.
- **Precedência:** classe no uso, receita da identidade, CSS da identidade, folha do framework.
- **Fonte:** a identidade diz a família. Nada aqui carrega arquivo de fonte: o projeto importa a sua.
- **Impressão:** o escuro só vale na tela. No papel, o trecho sai claro. Tamanho e margem da página ficam com o projeto.
- **Movimento reduzido:** é garantia do framework e vence os tempos da identidade.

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

## Entradas

| Entrada | Para quê |
|---|---|
| `@syntelnet/tokens/experimental` | `validateIdentity`, `identityCss`, `resolveIdentity` (valores finais, para quem não usa CSS), `contrast`, `toDtcg`, `fromDtcg`, `ROLES` e `GROUPS` |
| `@syntelnet/tokens/experimental.css` | A folha do framework para os escopos. Serve com qualquer CSS |
| `@syntelnet/tokens/experimental/theme.css` | Entrada neutra do Tailwind 4: os nomes, sem cor, fonte nem regra de fora dos escopos |
| `@syntelnet/tokens/experimental/tailwind` | O mesmo, para o Tailwind 3 |

O tema atual (`theme.css` ou `tailwind`) também serve de base: a página continua como está, e só os escopos mudam.

## Variáveis atuais e papéis

As 63 variáveis publicadas continuam com o mesmo nome e o mesmo valor. Nenhuma foi trocada ou retirada. Quem quiser passar
para dados escreve os valores de hoje nestes papéis:

| Hoje | Nos dados | Observação |
|---|---|---|
| 62 das variáveis de `@syntelnet/tokens/css` | O mesmo nome, sem `--` | A lista está em `ROLES` |
| `--brand-symbol` | Não há | É da marca da Syntel, e não de uma identidade qualquer. Continua publicada |
| Regra `.on-page` | `field-on-page` | Hoje cita `field-on-layer` no claro e `layer` no escuro. É o padrão do papel |
| Regra `.on-card` | `field-on-card` | Hoje cita `layer` no claro e `field-on-layer` no escuro. É o padrão do papel |
| Inter e Archivo, fixas no tema | `font-text`, `font-heading`, `font-heading-variation`, `font-heading-word-spacing` | Papéis novos |
| Tempos e curvas escritos nas receitas | `duration-fast`, `duration-normal`, `curve-standard`, `curve-entrance`, `curve-exit` | Papéis novos |
| Altura de 40 px do botão e do campo | `control-height` | Papel novo |

No tema atual, os papéis novos não são declarados: são consultados, com o valor de hoje como reserva. **Um projeto que já usa
um destes nomes para outra coisa passa a mudar o Genesi, mesmo sem identidade.** Nesse caso, troque o nome no projeto.

| Nome | Onde aparece |
|---|---|
| `--font-text` | Texto da página (`font-sans`) |
| `--font-heading`, `--font-heading-variation`, `--font-heading-word-spacing` | Títulos |
| `--curve-standard` | Transições sem curva própria |
| `--duration-normal`, `--curve-entrance`, `--curve-exit` | Janela (`DialogContent`) |

`--duration-fast` e `--control-height` só agem dentro de um `GenesiScope`.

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
