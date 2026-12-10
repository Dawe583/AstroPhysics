import { format } from 'date-fns'
import { describe, it, expect } from 'vitest'
import { clamp, isOverdue, percent, pluralWord, safeWebUrl } from '../utils'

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
})
