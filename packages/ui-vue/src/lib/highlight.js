// Cor e linguagem de um trecho de código (CodeSnippet). Só as linguagens mais comuns nos projetos, para o pacote ficar
// pequeno; a peça carrega este arquivo só quando há código para colorir.
import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import css from 'highlight.js/lib/languages/css'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import php from 'highlight.js/lib/languages/php'
import xml from 'highlight.js/lib/languages/xml'

/** Linguagens aceitas e o nome que aparece no alto do código. */
export const LANGUAGES = {
  xml: 'HTML',
  javascript: 'JavaScript',
  css: 'CSS',
  json: 'JSON',
  php: 'PHP',
  bash: 'Terminal',
}
Object.entries({ xml, javascript, css, json, php, bash }).forEach(([name, language]) => hljs.registerLanguage(name, language))

// Trecho curto engana a identificação do highlight.js (um código de recuperação vira CSS): os casos claros são
// reconhecidos pelo começo, e o pacote só decide entre JavaScript, CSS e terminal quando o texto parece código.
const LOOKS_LIKE_CODE = /[(){};=<>]/

/** A linguagem do trecho, entre as de LANGUAGES, ou null para texto comum (chave, código de recuperação). */
export function detect(code) {
  const text = code.trim()
  if (text.startsWith('<?php')) return 'php'
  if (text.startsWith('<')) return 'xml'
  if (/^[[{]/.test(text)) {
    try {
      JSON.parse(text)
      return 'json'
    } catch {
      // não é JSON: segue para os outros
    }
  }
  if (!LOOKS_LIKE_CODE.test(text)) return null
  const result = hljs.highlightAuto(text, ['javascript', 'css', 'bash'])
  return result.relevance >= 2 ? result.language : null
}

/**
 * Colore o código. language: um nome de LANGUAGES (ou html), ou 'auto' para identificar.
 * Devolve { html, language, label } ou null para texto comum. O html vem escapado pelo highlight.js.
 */
export function highlight(code, language = 'auto') {
  const name = language === 'auto' ? detect(code) : language === 'html' ? 'xml' : language
  if (!LANGUAGES[name]) return null
  return { html: hljs.highlight(code, { language: name }).value, language: name, label: LANGUAGES[name] }
}
