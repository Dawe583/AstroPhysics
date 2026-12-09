import { format } from 'date-fns'
import { describe, it, expect } from 'vitest'
import { clamp, isOverdue, percent } from '../utils'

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
})
