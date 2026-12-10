import { describe, it, expect } from 'vitest'
import { renderMarkdownLite, notesToMarkdown, markdownToNotes } from '../markdown'

describe('renderMarkdownLite', () => {
  it('MD1 code span inside link href cannot inject markup', () => {
    const html = renderMarkdownLite('[x](https://e.com/`b`)')
    expect(html).not.toContain('<code')
    expect(html).toContain('href="https://e.com/b"')
  })

  it('MD2 literal NUL sentinel text survives rendering', () => {
    expect(renderMarkdownLite('a\u0000KHC0\u0000b')).toContain('a\u0000KHC0\u0000b')
  })

  it('MD3 linkify does not run inside KaTeX MathML annotation', () => {
    const html = renderMarkdownLite('$[a](https://example.com)$')
    expect(html).toContain('class="katex"')
    expect(html).not.toContain('kh-link')
  })

  it('MD6 apostrophe is escaped', () => {
    expect(renderMarkdownLite("it's")).toBe('<p class="kh-p">it&#39;s</p>')
  })

  it('keeps a dollar sign inside a link href', () => {
    expect(renderMarkdownLite('[x](https://e.com/a$b)')).toContain('href="https://e.com/a$b"')
  })

  it('renders a code span inside a link label', () => {
    expect(renderMarkdownLite('[`c`](https://e.com)')).toContain('<code class="kh-code">c</code>')
  })

  it('renders inline, display and escaped currency LaTeX', () => {
    const html = renderMarkdownLite(String.raw`Hubbleův zákon \(v = H_0d\).
$$
E = mc^2
$$
Cena \$5.`)
    expect(html).toContain('class="katex"')
    expect(html).toContain('class="kh-tex-block"')
    expect(html).toContain('Cena $5')
    expect(html).not.toContain('<p class="kh-p"><div class="kh-tex-block"')
  })

  it('keeps a block formula between both halves of a paragraph', () => {
    const html = renderMarkdownLite('Před vzorcem $$E = mc^2$$ po vzorci.')
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const paragraph = doc.querySelector('.kh-p')
    expect(paragraph?.querySelector('.kh-tex-block math')).not.toBeNull()
    expect(paragraph?.textContent).toMatch(/^Před vzorcem .* po vzorci\.$/)
  })

  it('keeps invalid or untrusted LaTeX inert and visible', () => {
    const html = renderMarkdownLite(String.raw`\(\href{javascript:alert(1)}{x} + \unknownmacro\)`)
    expect(html).toContain('kh-tex-fallback')
    expectNoExecutableSink(html)
  })
})

function expectNoExecutableSink(html: string) {
  const lower = html.toLowerCase()
  expect(lower).not.toContain('<script')
  expect(lower).not.toMatch(/href\s*=\s*["']?\s*(javascript|data|vbscript):/)
  const doc = new DOMParser().parseFromString(html, 'text/html')
  expect(doc.querySelector('script, iframe, object, embed')).toBeNull()
  for (const el of Array.from(doc.querySelectorAll('*'))) {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase()
      expect(name.startsWith('on')).toBe(false)
      if (name === 'href' || name === 'src') {
        expect(attr.value.trim().toLowerCase()).not.toMatch(/^(javascript|data|vbscript):/)
      }
    }
  }
}

describe('renderMarkdownLite XSS negative battery', () => {
  it('XSS0 sink detector flags a live payload', () => {
    expect(() => expectNoExecutableSink('<img src=x onerror=alert(1)>')).toThrow()
    expect(() => expectNoExecutableSink('<a href="javascript:alert(1)">x</a>')).toThrow()
  })

  it('XSS1 raw script tag stays inert', () => {
    expectNoExecutableSink(renderMarkdownLite('<script>alert(1)</script>'))
  })

  it('XSS2 img onerror stays inert', () => {
    expectNoExecutableSink(renderMarkdownLite('<img src=x onerror=alert(1)>'))
  })

  it('XSS3 javascript: markdown link is not linkified', () => {
    expectNoExecutableSink(renderMarkdownLite('[x](javascript:alert(1))'))
  })

  it('XSS4 data: markdown link is not linkified', () => {
    expectNoExecutableSink(renderMarkdownLite('[x](data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==)'))
  })

  it('XSS5 mixed-case schemes are not linkified', () => {
    expectNoExecutableSink(renderMarkdownLite('[x](JaVaScRiPt:alert(1))'))
    expectNoExecutableSink(renderMarkdownLite('[x](DATA:text/html,<script>alert(1)</script>)'))
  })

  it('XSS6 svg onload stays inert', () => {
    expectNoExecutableSink(renderMarkdownLite('<svg onload=alert(1)>'))
  })

  it('XSS7 quotes cannot break out of href or label attributes', () => {
    expectNoExecutableSink(renderMarkdownLite('[x](https://e.com/"onmouseover="alert(1))'))
    expectNoExecutableSink(renderMarkdownLite('[x" onerror="alert(1)](https://e.com)'))
  })

  it('XSS8 html entities stay inert', () => {
    expectNoExecutableSink(renderMarkdownLite('&#60;script&#62;alert(1)&#60;/script&#62;'))
    expectNoExecutableSink(renderMarkdownLite('[x](&#106;avascript:alert(1))'))
    expectNoExecutableSink(renderMarkdownLite('[x](https://e.com/&#34;onerror=&#34;alert(1))'))
  })

  it('XSS9 nested backticks and code spans stay inert', () => {
    expectNoExecutableSink(renderMarkdownLite('``<script>alert(1)</script>``'))
    expectNoExecutableSink(renderMarkdownLite('[x](https://e.com/`" onerror="`)'))
  })

  it('XSS10 katex trust:false blocks href and url commands', () => {
    expectNoExecutableSink(renderMarkdownLite('$\\href{javascript:alert(1)}{x}$'))
    expectNoExecutableSink(renderMarkdownLite('$\\url{javascript:alert(1)}$'))
    expectNoExecutableSink(renderMarkdownLite('$$\\href{javascript:alert(1)}{x}$$'))
  })
})

describe('notes round-trip', () => {
  it('MD4 note round-trip preserves inner headings, tags, date', () => {
    const notes = [
      { title: 'První', date: '2026-01-01', tags: ['astro', 'cz'], content: 'obsah\n# Nadpis\npokračuje\n---' },
      { title: 'Druhá', date: '2026-01-02', tags: [] as string[], content: 'tělo' },
    ]
    expect(markdownToNotes(notesToMarkdown(notes))).toEqual(notes)
  })
})
