'use client'
import { forwardRef } from 'react'
import { ColorPicker as Picker, type ColorPickerProps } from '../components/color-picker/ColorPicker'

const SWATCHES = ['#960018', '#0F62FE', '#0043CE', '#198038', '#005D5D', '#8A3FFC', '#D02670', '#DA1E28', '#B28600', '#525252']

/**
 * Cor de uma categoria ou destaque, em #RRGGBB. Digitar o código, escolher uma das sugestões
 * ou abrir o seletor do sistema ("Outra cor").
 *
 * Rota de transição: é o ColorPicker neutro com o carmim da Syntel à frente das sugestões.
 */
export const ColorPicker = forwardRef<HTMLInputElement, ColorPickerProps>(function ColorPicker({ swatches = SWATCHES, ...props }, ref) {
  return <Picker ref={ref} swatches={swatches} {...props} />
})
