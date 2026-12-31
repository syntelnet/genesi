// O que os tipos publicados cobrem hoje no Vue: só funções e composables. Os componentes não têm declaração
import { useTheme } from '@syntelnet/ui-vue/composables/useTheme'
import { useMessages } from '@syntelnet/ui-vue/lib/messages'
import { genesi } from '@syntelnet/ui-vue/lib/genesi'
// @ts-expect-error componente sem tipos (lacuna conhecida, VUE-05): se passar a ter, esta linha falha e deve sair
import { Button } from '@syntelnet/ui-vue/button'

const close: string = useMessages().dialog.close
export const accepted = [useTheme, genesi({ messages: { locale: 'en-US' } }), close, Button]
// @ts-expect-error grupo de textos inexistente
export const refused = genesi({ messages: { naoExiste: {} } })
