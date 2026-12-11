import { describe, it, expect } from 'vitest'
import { renderMarkdownLite } from '../markdown'
import { markdownToNotes, notesToMarkdown } from '../noteFile'

describe('renderMarkdownLite', () => {
  it('MD1 code span inside link href cannot inject markup', async () => {
    const html = await renderMarkdownLite('[x](https://e.com/`b`)')
    expect(html).not.toContain('<code')
    expect(html).toContain('href="https://e.com/b"')
  })

  it('MD2 literal NUL sentinel text survives rendering', async () => {
    expect(await renderMarkdownLite('a\u0000KHC0\u0000b')).toContain('a\u0000KHC0\u0000b')
  })

  it('MD3 linkify does not run inside KaTeX MathML annotation', async () => {
    const html = await renderMarkdownLite('$[a](https://example.com)$')
    expect(html).toContain('class="katex"')
    expect(html).not.toContain('kh-link')
  })

  it('MD6 apostrophe is escaped', async () => {
    expect(await renderMarkdownLite("it's")).toBe('<p class="kh-p">it&#39;s</p>')
  })

  it('keeps a dollar sign inside a link href', async () => {
    expect(await renderMarkdownLite('[x](https://e.com/a$b)')).toContain('href="https://e.com/a$b"')
  })

  it('renders a code span inside a link label', async () => {
    expect(await renderMarkdownLite('[`c`](https://e.com)')).toContain('<code class="kh-code">c</code>')
  })

  it('MD7 renders multiple formulas in order, repeated formula included', async () => {
    const html = await renderMarkdownLite('první $x^2$ mezi $y^3$ a opakování $x^2$ konec')
    // Three KaTeX blocks, no leftover internal placeholders.
    expect(html.match(/class="katex"/g)).toHaveLength(3)
    expect(html).not.toContain('\u0000KH')
    // Order preserved: prose and formula annotations appear left to right,
    // and the repeated $x^2$ is rendered again at its own position.
    const first = html.indexOf('x^2</annotation>')
    const second = html.indexOf('y^3</annotation>')
    const third = html.indexOf('x^2</annotation>', first + 1)
    expect(first).toBeGreaterThan(-1)
    expect(second).toBeGreaterThan(first)
    expect(third).toBeGreaterThan(second)
    expect(html.indexOf('první')).toBeLessThan(first)
    expect(html.indexOf('mezi')).toBeGreaterThan(first)
    expect(html.indexOf('mezi')).toBeLessThan(second)
    expect(html.indexOf('opakování')).toBeGreaterThan(second)
    expect(html.indexOf('opakování')).toBeLessThan(third)
    expect(html.indexOf('konec')).toBeGreaterThan(third)
  })

  it('renders escaped relations and a single explicit inline variable as accessible math', async () => {
    const html = await renderMarkdownLite('$x < y$\n$x > y$\n$y$')
    const doc = new DOMParser().parseFromString(html, 'text/html')
    expect(doc.querySelectorAll('.katex')).toHaveLength(3)
    expect(Array.from(doc.querySelectorAll('annotation[encoding="application/x-tex"]'), el => el.textContent)).toEqual([
      'x < y', 'x > y', 'y',
    ])
    expect(doc.querySelectorAll('.katex-mathml math')).toHaveLength(3)
  })

  it('MD8 invalid TeX falls back to kh-tex-fallback span, prose intact, no throw', async () => {
    const html = await renderMarkdownLite('před $\\frac{1}$ za')
    expect(html).toContain('class="kh-tex-fallback"')
    expect(html).toContain('$\\frac{1}$')
    expect(html).toContain('před')
    expect(html).toContain('za')
    expect(html.indexOf('před')).toBeLessThan(html.indexOf('kh-tex-fallback'))
    expect(html.indexOf('kh-tex-fallback')).toBeLessThan(html.indexOf('za'))
  })

  it('renders inline, display and escaped currency LaTeX', async () => {
    const html = await renderMarkdownLite(String.raw`Hubbleův zákon \(v = H_0d\).
$$
E = mc^2
$$
Cena \$5.`)
    expect(html).toContain('class="katex"')
    expect(html).toContain('class="kh-tex-block"')
    expect(html).toContain('Cena $5')
    expect(html).not.toContain('<p class="kh-p"><div class="kh-tex-block"')
  })

  it('keeps a block formula between both halves of a paragraph', async () => {
    const html = await renderMarkdownLite('Před vzorcem $$E = mc^2$$ po vzorci.')
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const paragraph = doc.querySelector('.kh-p')
    expect(paragraph?.querySelector('.kh-tex-block math')).not.toBeNull()
    expect(paragraph?.textContent).toMatch(/^Před vzorcem .* po vzorci\.$/)
  })

  it('keeps invalid or untrusted LaTeX inert and visible', async () => {
    const html = await renderMarkdownLite(String.raw`\(\href{javascript:alert(1)}{x} + \unknownmacro\)`)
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

  it('XSS1 raw script tag stays inert', async () => {
    expectNoExecutableSink(await renderMarkdownLite('<script>alert(1)</script>'))
  })

  it('XSS2 img onerror stays inert', async () => {
    expectNoExecutableSink(await renderMarkdownLite('<img src=x onerror=alert(1)>'))
  })

  it('XSS3 javascript: markdown link is not linkified', async () => {
    expectNoExecutableSink(await renderMarkdownLite('[x](javascript:alert(1))'))
  })

  it('XSS4 data: markdown link is not linkified', async () => {
    expectNoExecutableSink(await renderMarkdownLite('[x](data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==)'))
  })

  it('XSS5 mixed-case schemes are not linkified', async () => {
    expectNoExecutableSink(await renderMarkdownLite('[x](JaVaScRiPt:alert(1))'))
    expectNoExecutableSink(await renderMarkdownLite('[x](DATA:text/html,<script>alert(1)</script>)'))
  })

  it('XSS6 svg onload stays inert', async () => {
    expectNoExecutableSink(await renderMarkdownLite('<svg onload=alert(1)>'))
  })

  it('XSS7 quotes cannot break out of href or label attributes', async () => {
    expectNoExecutableSink(await renderMarkdownLite('[x](https://e.com/"onmouseover="alert(1))'))
    expectNoExecutableSink(await renderMarkdownLite('[x" onerror="alert(1)](https://e.com)'))
  })

  it('XSS8 html entities stay inert', async () => {
    expectNoExecutableSink(await renderMarkdownLite('&#60;script&#62;alert(1)&#60;/script&#62;'))
    expectNoExecutableSink(await renderMarkdownLite('[x](&#106;avascript:alert(1))'))
    expectNoExecutableSink(await renderMarkdownLite('[x](https://e.com/&#34;onerror=&#34;alert(1))'))
  })

  it('XSS9 nested backticks and code spans stay inert', async () => {
    expectNoExecutableSink(await renderMarkdownLite('``<script>alert(1)</script>``'))
    expectNoExecutableSink(await renderMarkdownLite('[x](https://e.com/`" onerror="`)'))
  })

  it('XSS10 katex trust:false blocks href and url commands', async () => {
    expectNoExecutableSink(await renderMarkdownLite('$\\href{javascript:alert(1)}{x}$'))
    expectNoExecutableSink(await renderMarkdownLite('$\\url{javascript:alert(1)}$'))
    expectNoExecutableSink(await renderMarkdownLite('$$\\href{javascript:alert(1)}{x}$$'))
  })

  it('XSS11 vbscript: markdown link is not linkified', async () => {
    expectNoExecutableSink(await renderMarkdownLite('[x](vbscript:msgbox(1))'))
  })

  it('XSS12 markdown image syntax never renders an img, data URI or not', async () => {
    const dataUri = await renderMarkdownLite('![x](data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+)')
    expect(dataUri).not.toContain('<img')
    expect(dataUri).not.toContain('kh-link')
    expectNoExecutableSink(dataUri)
    const httpsImg = await renderMarkdownLite('![x](https://e.com/a.png)')
    expect(httpsImg).not.toContain('<img')
    expect(httpsImg).not.toContain('src=')
  })

  it('XSS13 tab and newline obfuscated schemes are not linkified', async () => {
    expectNoExecutableSink(await renderMarkdownLite('[x](java\tscript:alert(1))'))
    expectNoExecutableSink(await renderMarkdownLite('[x](java\nscript:alert(1))'))
  })

  it('XSS14 raw attribute payloads stay escaped text', async () => {
    expectNoExecutableSink(await renderMarkdownLite('<a href="data:text/html,<script>alert(1)</script>">x</a>'))
    expectNoExecutableSink(await renderMarkdownLite('<iframe src="javascript:alert(1)"></iframe>'))
    expectNoExecutableSink(await renderMarkdownLite('<math><mtext><script>alert(1)</script></mtext></math>'))
  })

  it('XSS15 raw tags and attributes are escaped before any renderer tag is inserted', async () => {
    expect(await renderMarkdownLite('<b onclick="x">hi</b>')).toBe('<p class="kh-p">&lt;b onclick=&quot;x&quot;&gt;hi&lt;/b&gt;</p>')
  })
})

describe('renderMarkdownLite link scheme allowlist', () => {
  it('linkifies https only', async () => {
    expect(await renderMarkdownLite('[x](https://e.com/a)')).toContain('<a href="https://e.com/a" target="_blank" rel="noopener noreferrer" class="kh-link">x</a>')
    expect(await renderMarkdownLite('[x](http://e.com/a)')).toBe('<p class="kh-p">[x](http://e.com/a)</p>')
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
