# Roteiro

O que falta, em ordem. O que já existe está na [documentação](https://syntelnet.github.io/genesi/); o que mudou, no `CHANGELOG.md` de cada pacote. Datas não entram aqui.

## Agora

1. **Primeira publicação no npm** dos cinco pacotes `@genesi/*` ([como](distribution/RELEASE.md)).
2. **Uso em projetos de verdade.** É o que leva uma peça de `preview` a `stable` e o que mostra a próxima lacuna.

## Mais peças com receita

Oito peças deixam uma identidade trocar a forma e a disposição das partes: botão, campo de texto, campo de formulário, caixa, opção, chave, janela e superfície. Nas outras, a
identidade muda os valores (cor, canto, medida, fonte), e não a forma. A ordem das próximas:

1. `Textarea`, `Label`, `SearchInput`, `FieldGroup` e `ChipGroup`, que aparecem ao lado das que já têm.
2. `Select`, `Combobox` e os menus.
3. As demais, conforme um projeto precisar.

## Defeitos conhecidos

| O quê | Onde |
|---|---|
| O controle que se desativa ao chegar ao limite perde o foco: a seta da última página, da última foto, do mês final | `Pagination`, `Carousel`, `Calendar` |
| O Tab para em cada opção enquanto nada foi escolhido. O React renomeia o campo ao redesenhar, e o navegador perde o grupo | `RadioGroup` em React, no Chromium |
| Os sinais de marcado e de parcial são do Lucide: a identidade muda tamanho e cor, e trocar o desenho só se faz em cada uso | `Checkbox` |
| Da direita para a esquerda não tem suporte nem conferência | Todas |

## Antes da 1.0

- Dois design systems de fora em uso, com atualizações de versão feitas sem copiar arquivo do framework.
- Escuta com leitor de tela e uso em celular por uma pessoa ([roteiros](quality/README.md#roteiros-curtos)).
- As oito peças com receita em `stable`, e a decisão sobre as que não terão.

## Fora do plano

Geração de PPTX ou DOCX, construtor visual de páginas, ícones próprios, um terceiro adaptador e tema visual pronto além do neutro.
