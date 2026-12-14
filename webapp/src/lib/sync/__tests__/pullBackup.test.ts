import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { exportState, STORAGE_KEY, useDashboard } from '@/store'
import { api } from '../client'
import { cancelPendingSync, pullLatest, resetSyncState, SYNC_SLOT } from '../syncStore'

vi.mock('../client', () => ({
  api: { latestSnapshot: vi.fn() },
  ApiError: class extends Error {},
  NetworkError: class extends Error {},
}))

const key = `${STORAGE_KEY}.pre-restore`
const note = (id: string, title: string) => ({
  id, title, content: 'abc', date: '2026-12-09', tags: [], pinned: false,
})
const recovery = JSON.stringify({ notes: [note('prior', 'Previous backup')] })
const local = note('local', 'Current')
const valid = { notes: [note('one', 'Same'), note('two', 'Same')] }
const offer = (payload: unknown) => vi.mocked(api.latestSnapshot).mockResolvedValueOnce({
  slot: SYNC_SLOT, version: 5, payload, created_at: '2026-01-01T00:00:00',
})

describe('pullLatest with the real dashboard importer', () => {
  beforeEach(() => {
    resetSyncState()
    useDashboard.setState({ notes: [local] })
    localStorage.setItem(key, recovery)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  for (const [name, payload] of Object.entries({
    future: { schemaVersion: 999, ...valid },
    malformed: { notes: 'invalid' },
    duplicates: { notes: [note('same', 'First'), note('same', 'Second')] },
    serialization: { toJSON() { throw new Error('cannot serialize') } },
    cancelled: { toJSON() { cancelPendingSync(); return valid } },
  })) {
    it(`keeps the existing recovery copy and dashboard on rejection: ${name}`, async () => {
      offer(payload)
      const before = useDashboard.getState()
      const write = vi.spyOn(localStorage, 'setItem')
      const result = await pullLatest()
      expect(result.ok).toBe(false)
      if (name === 'cancelled') expect(result).toEqual({ ok: false, reason: 'error', message: '' })
      expect(write).not.toHaveBeenCalled()
      expect(localStorage.getItem(key)).toBe(recovery)
      expect(useDashboard.getState()).toBe(before)
    })
  }

  it('writes and verifies exactly one current backup before replacing the dashboard', async () => {
    offer(valid)
    const before = exportState()
    const write = vi.spyOn(localStorage, 'setItem')
    const read = vi.spyOn(localStorage, 'getItem')
    const apply = vi.fn()
    const unsubscribe = useDashboard.subscribe(apply)
    try {
      expect(await pullLatest()).toEqual({ ok: true, applied: true, version: 5 })
    } finally {
      unsubscribe()
    }
    expect(write).toHaveBeenCalledTimes(1)
    expect(write).toHaveBeenCalledWith(key, before)
    expect(read).toHaveBeenCalledWith(key)
    expect(apply).toHaveBeenCalledTimes(1)
    expect(write.mock.invocationCallOrder[0]).toBeLessThan(read.mock.invocationCallOrder[0])
    expect(read.mock.invocationCallOrder[0]).toBeLessThan(apply.mock.invocationCallOrder[0])
    expect(useDashboard.getState().notes).toEqual(valid.notes)
  })

  it('keeps the server-specific failure when backup verification fails', async () => {
    offer(valid)
    const before = useDashboard.getState()
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {})
    expect(await pullLatest()).toEqual({
      ok: false, reason: 'error',
      message: 'Zálohu místních dat před obnovením se nepodařilo uložit; obnovení ze serveru bylo zrušeno.',
    })
    expect(localStorage.getItem(key)).toBe(recovery)
    expect(useDashboard.getState()).toBe(before)
  })
})
