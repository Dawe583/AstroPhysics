import { describe, it, expect, beforeEach } from 'vitest'
import { lockBodyScroll } from '../overlayStack'

beforeEach(() => { document.body.style.overflow = '' })

describe('lockBodyScroll', () => {
  it('restores only after all locks released (LIFO)', () => {
    document.body.style.overflow = 'clip'
    const a = lockBodyScroll()
    const b = lockBodyScroll()
    expect(document.body.style.overflow).toBe('hidden')
    b()
    expect(document.body.style.overflow).toBe('hidden')
    a()
    expect(document.body.style.overflow).toBe('clip')
  })

  it('restores only after all locks released (out-of-order)', () => {
    document.body.style.overflow = 'scroll'
    const a = lockBodyScroll()
    const b = lockBodyScroll()
    a()  // outer releases first
    expect(document.body.style.overflow).toBe('hidden')
    b()
    expect(document.body.style.overflow).toBe('scroll')
  })

  it('unlock is idempotent per lock', () => {
    const a = lockBodyScroll()
    const b = lockBodyScroll()
    a(); a(); a()
    expect(document.body.style.overflow).toBe('hidden')
    b()
    expect(document.body.style.overflow).toBe('')
  })
})
