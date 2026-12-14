import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { buildEnTranslations } from '../../lib/i18n/translations-en'
import { exportState, importState, flushPendingPersist, hasRestoreBackup, resetAll, restoreBackup, SCHEMA_VERSION, STORAGE_KEY, useDashboard } from '../useDashboard'

const preRestoreKey = `${STORAGE_KEY}.pre-restore`

const note = (id: string, title: string) => ({
  id, title, content: 'obsah', date: '2026-12-09', tags: [] as string[], pinned: false,
})

beforeEach(() => {
  localStorage.clear()
  useDashboard.setState({ notes: [] })
})

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('JSON backup note identity', () => {
  it.each(['import', 'replace', 'restore'])('rejects duplicate note IDs before any write: %s', (mode) => {
    useDashboard.setState({ notes: [note('local', 'Aktuální')] })
    const before = useDashboard.getState()
    const source = JSON.stringify({
      schemaVersion: SCHEMA_VERSION, dark: !before.dark,
      notes: [note('same', 'První'), note('same', 'Druhá')],
    })
    const recovery = mode === 'restore' ? source : JSON.stringify({ notes: [note('prior', 'Původní')] })
    localStorage.setItem(preRestoreKey, recovery)
    const write = vi.spyOn(localStorage, 'setItem')

    const result = mode === 'restore' ? restoreBackup() : importState(source, { replace: mode === 'replace' })

    expect(result.ok).toBe(false)
    expect(result.error).toContain('poznámek se stejným ID')
    expect(buildEnTranslations()[result.error ?? '']).toContain('notes with the same ID')
    expect(useDashboard.getState()).toBe(before)
    expect(localStorage.getItem(preRestoreKey)).toBe(recovery)
    expect(write).not.toHaveBeenCalled()
  })

  it('keeps same-title notes independent when their IDs differ', () => {
    const notes = [note('first', 'Měření'), note('second', 'Měření')]
    expect(importState(JSON.stringify({ notes })).ok).toBe(true)
    useDashboard.getState().togglePin('first')
    expect(useDashboard.getState().notes).toEqual([{ ...notes[0], pinned: true }, notes[1]])
  })
})

describe('restoreBackup', () => {
  it('rejects when no backup exists', () => {
    expect(hasRestoreBackup()).toBe(false)
    expect(restoreBackup().ok).toBe(false)
  })

  it('restores state from a valid verified backup', () => {
    localStorage.setItem(preRestoreKey, JSON.stringify({ schemaVersion: 3, notes: [note('n1', 'Záloha')] }))
    expect(hasRestoreBackup()).toBe(true)
    const result = restoreBackup()
    expect(result.ok).toBe(true)
    expect(useDashboard.getState().notes.map((n) => n.title)).toContain('Záloha')
  })

  it('rejects a corrupt backup without changing current state', () => {
    localStorage.setItem(preRestoreKey, '{not json')
    useDashboard.setState({ notes: [note('current', 'Aktuální')] })
    const result = restoreBackup()
    expect(result.ok).toBe(false)
    expect(useDashboard.getState().notes.map((n) => n.title)).toEqual(['Aktuální'])
  })

  it('rejects an invalid backup shape without changing current state', () => {
    localStorage.setItem(preRestoreKey, JSON.stringify({ garbage: true }))
    useDashboard.setState({ notes: [note('current', 'Aktuální')] })
    const result = restoreBackup()
    expect(result.ok).toBe(false)
    expect(useDashboard.getState().notes.map((n) => n.title)).toEqual(['Aktuální'])
  })

  it('rejects a future-version backup without changing the source or current state', () => {
    const source = JSON.stringify({ schemaVersion: SCHEMA_VERSION + 1, notes: [note('future', 'Budoucí')] })
    localStorage.setItem(preRestoreKey, source)
    useDashboard.setState({ notes: [note('current', 'Aktuální')] })

    expect(restoreBackup().ok).toBe(false)
    expect(localStorage.getItem(preRestoreKey)).toBe(source)
    expect(useDashboard.getState().notes.map((n) => n.title)).toEqual(['Aktuální'])
  })

  it('restores a compatible older backup repeatedly without changing the source', () => {
    const source = JSON.stringify({ schemaVersion: SCHEMA_VERSION - 1, notes: [note('old', 'Starší')] })
    localStorage.setItem(preRestoreKey, source)

    for (let attempt = 0; attempt < 2; attempt++) {
      expect(restoreBackup().ok).toBe(true)
      expect(useDashboard.getState().notes.map((n) => n.title)).toEqual(['Starší'])
      expect(localStorage.getItem(preRestoreKey)).toBe(source)
      useDashboard.setState({ notes: [] })
    }
  })

  it('keeps the source backup intact so restore can run again', () => {
    localStorage.setItem(preRestoreKey, JSON.stringify({ schemaVersion: 3, notes: [note('n1', 'Záloha')] }))
    const sourceBefore = localStorage.getItem(preRestoreKey)
    expect(restoreBackup().ok).toBe(true)
    expect(localStorage.getItem(preRestoreKey)).toBe(sourceBefore)
    useDashboard.setState({ notes: [] })
    expect(restoreBackup().ok).toBe(true)
    expect(useDashboard.getState().notes.map((n) => n.title)).toContain('Záloha')
  })

  it('persists state when called synchronously after resetAll', async () => {
    useDashboard.setState({ notes: [note('n1', 'Před resetem')] })
    // reset schedules a reset persist-block; wait for persistence to flush before snapshotting backup is not needed,
    // resetAll itself captures backup synchronously.
    const resetResult = resetAll()
    expect(resetResult.ok).toBe(true)
    expect(restoreBackup().ok).toBe(true)
    expect(useDashboard.getState().notes.map((n) => n.title)).toContain('Před resetem')
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()  // not yet re-persisted
    await Promise.resolve()
    expect(flushPendingPersist()).toBe(true)
    const persisted = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as { notes?: Array<{ title?: string }> }
    expect((persisted.notes ?? []).map((n) => n.title)).toContain('Před resetem')
  })

  it('restores what reset preserved: full state round-trip after resetAll', () => {
    useDashboard.setState({ notes: [note('n1', 'Před resetem')] })
    const resetResult = resetAll()
    expect(resetResult.ok).toBe(true)
    expect(useDashboard.getState().notes.map((n) => n.title)).not.toContain('Před resetem')
    expect(localStorage.getItem(preRestoreKey)).not.toBeNull()
    const restoreResult = restoreBackup()
    expect(restoreResult.ok).toBe(true)
    expect(useDashboard.getState().notes.map((n) => n.title)).toContain('Před resetem')
  })

  it('export round trip preserves contested library flag in restored backup', () => {
    const raw = JSON.parse(exportState()) as Record<string, unknown>
    raw.library = [{ id: 'l1', title: 'Paper', authors: 'A', year: '2024', kind: 'paper', status: 'to-read', rating: 0, contested: true }]
    localStorage.setItem(preRestoreKey, JSON.stringify(raw))
    expect(restoreBackup().ok).toBe(true)
    expect(useDashboard.getState().library[0]?.contested).toBe(true)
  })
})
