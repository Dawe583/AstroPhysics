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
