// Hora digitada (TimeInput)
const digits = (value, max) => (value || '').replace(/\D/g, '').slice(0, max)

// hh:mm enquanto digita; os dois pontos entram no terceiro número
export const maskTime = (value) => {
  const d = digits(value, 4)
  return d.length > 2 ? `${d.slice(0, 2)}:${d.slice(2)}` : d
}

// Completa o que foi digitado: "8" → "08:00", "830" → "08:30". Hora que não existe vira ''
export const parseTime = (text) => {
  const d = digits(text, 4)
  if (!d) return ''
  const [h, m] = d.length <= 2 ? [d, '00'] : d.length === 3 ? [d.slice(0, 1), d.slice(1)] : [d.slice(0, 2), d.slice(2)]
  const hour = Number(h)
  const minute = Number(m)
  if (hour > 23 || minute > 59) return ''
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}
