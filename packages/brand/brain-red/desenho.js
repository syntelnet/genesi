// Descontinuado: use drawing.js. Os nomes antigos, em português, valem até a próxima versão.
import * as drawing from './drawing.js'

export const LOGO = drawing.LOGO_SIZE
export const CAIXA = drawing.BOX_SIZE
export const VIEWBOX_DO_LOGO = drawing.LOGO_VIEWBOX
export const CAMINHOS = drawing.PATHS
export const pontosDoCaminho = drawing.pathPoints
export const comprimentoDe = drawing.lengthOf
export const ATRASOS_DO_LOGO = drawing.LOGO_DELAYS
export const CONTORNO = drawing.OUTLINE
export const PERIMETRO_DO_CONTORNO = drawing.OUTLINE_PERIMETER
export const LADOS = drawing.SIDES
export const PINOS_POR_LADO = drawing.PINS_PER_SIDE
export const BORDA_DAS_TRILHAS = drawing.TRACK_EDGE
export const TRILHAS = drawing.TRACKS.map(({ d, length, tip }) => ({ d, comprimento: length, ponta: tip }))
