import { describe, expect, it } from 'vitest'
import { detect, highlight } from './highlight'

const TAG = `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-123"></script>
<script>
  gtag('config', 'AW-123');
</script>`

describe('highlight', () => {
  it('identifica as linguagens registradas', () => {
    expect(detect(TAG)).toBe('xml')
    expect(detect('<meta name="facebook-domain-verification" content="abc123" />')).toBe('xml')
    expect(detect("fbq('init', '123');\nfbq('track', 'PageView');")).toBe('javascript')
    expect(detect('{"id": 1, "ativo": true}')).toBe('json')
    expect(detect('<?php echo 1;')).toBe('php')
  })

  it('texto comum fica sem cor: chave de acesso e códigos de recuperação', () => {
    expect(detect('sk_live_4f8a2c9e1b7d3f6a0c5e8b2d9f1a7c3e')).toBeNull()
    expect(detect('37421-52710\n45538-56011')).toBeNull()
    expect(highlight('37421-52710')).toBeNull()
  })

  it('devolve o código escapado, com o nome da linguagem', () => {
    const result = highlight('<script>alert("<b>")</script>')
    expect(result.label).toBe('HTML')
    expect(result.html).toContain('hljs-tag')
    expect(result.html).not.toContain('<b>')
    expect(highlight('a = 1', 'html').label).toBe('HTML')
    expect(highlight('a', 'cobol')).toBeNull()
  })
})
