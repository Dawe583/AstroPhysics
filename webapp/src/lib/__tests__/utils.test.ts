import { format } from 'date-fns'
import { cs, enGB } from 'date-fns/locale'
import { describe, it, expect } from 'vitest'
import { clamp, dateLocaleFor, isOverdue, localeTagFor, percent, pluralWord, safeWebUrl } from '../utils'
import * as utilsModule from '../utils'

describe('utils', () => {
  it('clamp works', () => {
    expect(clamp(15, 0, 10)).toBe(10)
    expect(clamp(-5, 0, 10)).toBe(0)
    expect(clamp(5, 0, 10)).toBe(5)
  })

  it('percent works', () => {
    expect(percent(3, 12)).toBe(25)
    expect(percent(0, 5)).toBe(0)
    expect(percent(5, 5)).toBe(100)
  })

  it('isOverdue works', () => {
    expect(isOverdue('2000-01-01')).toBe(true)
    expect(isOverdue(undefined)).toBe(false)
    const future = format(new Date(Date.now() + 86400000), 'yyyy-MM-dd')
    expect(isOverdue(future)).toBe(false)
    const today = format(new Date(), 'yyyy-MM-dd')
    expect(isOverdue(today)).toBe(false)
    const yesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd')
    expect(isOverdue(yesterday)).toBe(true)
  })

  it('pluralWord picks Intl.PluralRules forms for cs and en', () => {
    const csForms = { one: 'karta', few: 'karty', other: 'karet' }
    expect(pluralWord('cs', 1, csForms)).toBe('karta')
    expect(pluralWord('cs', 2, csForms)).toBe('karty')
    expect(pluralWord('cs', 5, csForms)).toBe('karet')
    // Intl.PluralRules('cs') in this runtime selects 'other' for 21+ (measured),
    // so compound endings keep the genitive-other form rather than last-digit agreement.
    expect(pluralWord('cs', 21, csForms)).toBe('karet')
    expect(pluralWord('cs', 22, csForms)).toBe('karet')
    expect(pluralWord('cs', 25, csForms)).toBe('karet')
    expect(pluralWord('cs', 101, csForms)).toBe('karet')
    const enForms = { one: 'card', other: 'cards' }
    expect(pluralWord('en', 1, enForms)).toBe('card')
    expect(pluralWord('en', 2, enForms)).toBe('cards')
  })

  it('safeWebUrl allows https and paths, blocks http and script schemes', () => {
    expect(safeWebUrl('https://example.com/x')).toBe('https://example.com/x')
    expect(safeWebUrl('http://example.com')).toBeNull()
    expect(safeWebUrl('/local/path')).toBe('/local/path')
    expect(safeWebUrl('javascript:alert(1)')).toBeNull()
    expect(safeWebUrl('JaVaScRiPt:alert(1)')).toBeNull()
    expect(safeWebUrl('  javascript:alert(1)')).toBeNull()
    expect(safeWebUrl('data:text/html,<script>1</script>')).toBeNull()
    expect(safeWebUrl('//evil.example/x')).toBeNull()
    expect(safeWebUrl(String.fromCharCode(47, 92, 101, 118, 105, 108))).toBeNull()  // /\evil
    expect(safeWebUrl('/\t/evil.example')).toBeNull()
    expect(safeWebUrl('/\n/evil.example')).toBeNull()
    expect(safeWebUrl('/\r/evil.example')).toBeNull()
    expect(safeWebUrl('not a url')).toBeNull()
    expect(safeWebUrl(undefined)).toBeNull()
    expect(safeWebUrl(null)).toBeNull()
    expect(safeWebUrl('')).toBeNull()
  })

  it('safeWebUrl is https-only and rejects every other parsed scheme', () => {
    expect(safeWebUrl('HTTPS://EXAMPLE.COM')).toBe('https://example.com/')
    expect(safeWebUrl(' http://example.com ')).toBeNull()
    expect(safeWebUrl('HTTP://EXAMPLE.COM')).toBeNull()
    expect(safeWebUrl('http:example.com')).toBeNull()
    expect(safeWebUrl('ftp://example.com/x')).toBeNull()
    expect(safeWebUrl('mailto:a@b.c')).toBeNull()
    expect(safeWebUrl('vbscript:msgbox(1)')).toBeNull()
    expect(safeWebUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBeNull()
    expect(safeWebUrl('blob:https://example.com/uuid')).toBeNull()
    expect(safeWebUrl('file:///etc/passwd')).toBeNull()
    expect(safeWebUrl('java\tscript:alert(1)')).toBeNull()
    expect(safeWebUrl('java\nscript:alert(1)')).toBeNull()
    expect(safeWebUrl('\u0001javascript:alert(1)')).toBeNull()
    expect(safeWebUrl('/path?q=1#h')).toBe('/path?q=1#h')
    expect(safeWebUrl('///evil.example')).toBeNull()
  })

  it('locale helpers map cs/en and default to cs; formatCzechDate is gone', () => {
    expect(localeTagFor('cs')).toBe('cs-CZ')
    expect(localeTagFor('en')).toBe('en-GB')
    expect(localeTagFor('de')).toBe('cs-CZ')
    expect(dateLocaleFor('cs')).toBe(cs)
    expect(dateLocaleFor('en')).toBe(enGB)
    expect(dateLocaleFor('de')).toBe(cs)
    const enNum = new Intl.NumberFormat(localeTagFor('en'), { maximumFractionDigits: 1 }).format(1234.5)
    const csNum = new Intl.NumberFormat(localeTagFor('cs'), { maximumFractionDigits: 1 }).format(1234.5)
    expect(enNum).toBe('1,234.5')
    expect(csNum).toContain(',5')
    expect(csNum).not.toContain('.')
    expect((utilsModule as Record<string, unknown>).formatCzechDate).toBeUndefined()
  })
})
