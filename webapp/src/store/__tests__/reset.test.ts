import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { exportState, resetAll, STORAGE_KEY, useDashboard } from '../useDashboard'

const preRestoreKey = `${STORAGE_KEY}.pre-restore`

const note = {
  id: 'reset-note',
  title: 'Před resetem',
  content: 'obsah',
  date: '2026-12-09',
  tags: [] as string[],
  pinned: false,
}

beforeEach(() => {
  localStorage.clear()
  useDashboard.setState({ notes: [note] })
})

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('resetAll verified backup gate', () => {
  it('aborts the reset when the pre-restore read-back does not match', () => {
    localStorage.setItem(STORAGE_KEY, 'main-data')
    const setItem = localStorage.setItem.bind(localStorage)
    vi.spyOn(localStorage, 'setItem').mockImplementation((key: string, value: string) => {
      setItem(key, key === preRestoreKey ? `${value} ` : value)
    })

    const result = resetAll()

    expect(result.ok).toBe(false)
    expect(result.error).toBeDefined()
    expect(result.removed).toEqual([])
    expect(localStorage.getItem(STORAGE_KEY)).toBe('main-data')
    expect(useDashboard.getState().notes).toEqual([note])
  })

  it('aborts the reset when the pre-restore write throws', () => {
    localStorage.setItem(STORAGE_KEY, 'main-data')
    const setItem = localStorage.setItem.bind(localStorage)
    vi.spyOn(localStorage, 'setItem').mockImplementation((key: string, value: string) => {
      if (key === preRestoreKey) throw new Error('quota exceeded')
      setItem(key, value)
    })

    const result = resetAll()

    expect(result.ok).toBe(false)
    expect(localStorage.getItem(STORAGE_KEY)).toBe('main-data')
    expect(useDashboard.getState().notes).toEqual([note])
  })
})

describe('resetAll aggregate result', () => {
  it('keeps the verified pre-restore slot and clears the reset keys on success', async () => {
    localStorage.setItem(STORAGE_KEY, 'main-data')
    localStorage.setItem(`${STORAGE_KEY}.backup`, 'backup')
    localStorage.setItem(`${STORAGE_KEY}.backup.prev`, 'backup-prev')
    localStorage.setItem('astrophysics-theme', 'dark')
    const expected = exportState()

    const result = resetAll()

    expect(result.ok).toBe(true)
    expect(result.failed).toEqual([])
    expect(result.removed).toContain(STORAGE_KEY)
    expect(result.removed).not.toContain(preRestoreKey)
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    expect(localStorage.getItem(`${STORAGE_KEY}.backup`)).toBeNull()
    expect(localStorage.getItem(`${STORAGE_KEY}.backup.prev`)).toBeNull()
    expect(localStorage.getItem('astrophysics-theme')).toBeNull()
    const slot = localStorage.getItem(preRestoreKey)
    expect(slot).toBe(expected)
    expect(JSON.parse(slot as string).notes).toEqual([note])
    expect(useDashboard.getState().notes).not.toEqual([note])
    await Promise.resolve()
  })

  it('reports failed keys, keeps the restore slot and does not apply seeds', () => {
    localStorage.setItem(STORAGE_KEY, 'main-data')
    localStorage.setItem('astrophysics-theme', 'dark')
    const removeItem = localStorage.removeItem.bind(localStorage)
    vi.spyOn(localStorage, 'removeItem').mockImplementation((key: string) => {
      if (key === 'astrophysics-theme') throw new Error('blocked')
      removeItem(key)
    })

    const result = resetAll()

    expect(result.ok).toBe(false)
    expect(result.failed).toEqual(['astrophysics-theme'])
    expect(result.removed).toContain(STORAGE_KEY)
    expect(result.error).toBeDefined()
    expect(localStorage.getItem('astrophysics-theme')).toBe('dark')
    expect(localStorage.getItem(preRestoreKey)).not.toBeNull()
    expect(useDashboard.getState().notes).toEqual([note])
  })
})
