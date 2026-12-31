// Como cada tipo de daltonismo, e a folha em cinza, veem uma cor. Matrizes para RGB linear, as mesmas no teste da paleta e no filtro da tela
export const VISION = {
  comum: { label: 'Como é', matrix: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] },
  // Machado, Oliveira e Fernandes (2009), ausência completa de cada cone
  protanopia: { label: 'Protanopia', matrix: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]] },
  deuteranopia: { label: 'Deuteranopia', matrix: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]] },
  tritanopia: { label: 'Tritanopia', matrix: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]] },
  cinza: { label: 'Cinza', matrix: [[0.2126, 0.7152, 0.0722], [0.2126, 0.7152, 0.0722], [0.2126, 0.7152, 0.0722]] },
}
/** Os valores de um feColorMatrix do SVG, que já calcula em RGB linear */
export const filterValues = (/** @type {number[][]} */ matrix) => [...matrix.map((row) => [...row, 0, 0]), [0, 0, 0, 1, 0]].flat().join(' ')
