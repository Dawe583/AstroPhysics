import { describe, it, expect, vi, beforeEach } from 'vitest'
import { pullLatest, resetSyncState, getSyncGeneration, SYNC_SLOT } from '../syncStore'
import { ApiError, NetworkError } from '../client'

const { mockLatestSnapshot, mockSaveSnapshot, mockConflictVersion } = vi.hoisted(() => ({
  mockLatestSnapshot: vi.fn(), mockSaveSnapshot: vi.fn(), mockConflictVersion: vi.fn(),
}))

vi.mock('../client', () => {
  const actual = vi.importActual('../client') as typeof import('../client')
  return {
    api: { latestSnapshot: mockLatestSnapshot, saveSnapshot: mockSaveSnapshot, conflictVersion: mockConflictVersion },
    ApiError: actual.ApiError, NetworkError: actual.NetworkError,
  }
})

describe('smokeA', () => {
  beforeEach(() => { vi.clearAllMocks(); resetSyncState() })
  it('null', async () => {
    mockLatestSnapshot.mockResolvedValue(null)
    expect(await pullLatest()).toEqual({ ok: true, applied: false, version: null })
  })
})
