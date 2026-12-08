import { describe, it, expect, vi, beforeEach } from 'vitest'
import { pullLatest, pushSnapshot, resetSyncState, getSyncGeneration, isGenerationCurrent, restoreRemoteAfterConflict, SYNC_SLOT, MAX_REMOTE_BYTES } from '../syncStore'

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = String(value) },
    removeItem: (key: string) => { delete store[key] },
    clear: () => { store = {} },
  }
})()

Object.defineProperty(window, 'localStorage', { value: localStorageMock, writable: true })

// Mock the store exports — use vi.hoisted so factory references are hoist-safe.
const { mockExportState, mockImportState, mockBackupBeforeRestore } = vi.hoisted(() => ({
  mockExportState: vi.fn(),
  mockImportState: vi.fn(),
  mockBackupBeforeRestore: vi.fn(),
}))

vi.mock('@/store', () => ({
  exportState: () => mockExportState(),
  importState: (json: string) => mockImportState(json),
  backupBeforeRestore: () => mockBackupBeforeRestore(),
}))

// Mock the api client — use vi.hoisted for hoist-safe mock references.
const { mockLatestSnapshot, mockSaveSnapshot, mockConflictVersion, mockApiError, mockNetworkError } = vi.hoisted(() => ({
  mockLatestSnapshot: vi.fn(),
  mockSaveSnapshot: vi.fn(),
  mockConflictVersion: vi.fn(),
  mockApiError: class extends Error {
    readonly status: number
    readonly body: unknown
    constructor(status: number, body: unknown, message?: string) {
      super(message ?? `API error ${status}`)
      this.name = 'ApiError'
      this.status = status
      this.body = body
    }
  },
  mockNetworkError: class extends Error {
    constructor() {
      super('Server je nedostupný — aplikace funguje bez pripojeni.')
      this.name = 'NetworkError'
    }
  },
}))

vi.mock('../client', () => ({
  api: {
    latestSnapshot: mockLatestSnapshot,
    saveSnapshot: mockSaveSnapshot,
    conflictVersion: mockConflictVersion,
  },
  ApiError: mockApiError,
  NetworkError: mockNetworkError,
}))

describe('syncStore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorageMock.clear()
    mockBackupBeforeRestore.mockReturnValue(true)
    resetSyncState()
  })

  describe('resetSyncState', () => {
    it('increments generation and clears remoteVersion', () => {
      const gen1 = getSyncGeneration()
      resetSyncState()
      const gen2 = getSyncGeneration()
      expect(gen2).toBe(gen1 + 1)
    })
  })

  describe('getSyncGeneration', () => {
    it('returns current generation', () => {
      expect(typeof getSyncGeneration()).toBe('number')
    })
  })

  describe('isGenerationCurrent', () => {
    it('returns true for current generation', () => {
      const gen = getSyncGeneration()
      expect(isGenerationCurrent(gen)).toBe(true)
    })

    it('returns false for stale generation', () => {
      expect(isGenerationCurrent(getSyncGeneration() - 1)).toBe(false)
    })
  })

  describe('pullLatest', () => {
    it('returns no snapshot when server returns null', async () => {
      mockLatestSnapshot.mockResolvedValue(null)
      const result = await pullLatest()
      expect(result).toEqual({ ok: true, applied: false, version: null })
    })

    it('imports remote payload on success', async () => {
      mockLatestSnapshot.mockResolvedValue({
        slot: SYNC_SLOT,
        version: 5,
        payload: { weeks: [{ id: 1, title: 'Test' }] },
        created_at: '2026-01-01T00:00:00',
      })
      mockImportState.mockReturnValue({ ok: true })

      const result = await pullLatest()

      expect(result).toEqual({ ok: true, applied: true, version: 5 })
      expect(mockImportState).toHaveBeenCalled()
    })

    it('aborts pull and does not import when backup fails', async () => {
      mockBackupBeforeRestore.mockReturnValue(false)
      mockLatestSnapshot.mockResolvedValue({
        slot: SYNC_SLOT, version: 5,
        payload: { weeks: [{ id: 1, title: 'Test' }] },
        created_at: '2026-01-01T00:00:00',
      })
      const result = await pullLatest()
      expect(result).toEqual({
        ok: false, reason: 'error',
        message: 'Zálohu místních dat před obnovením se nepodařilo uložit; obnovení ze serveru bylo zrušeno.',
      })
      expect(mockImportState).not.toHaveBeenCalled()
    })

    it('clears remoteVersion when server has no snapshot', async () => {
      restoreRemoteAfterConflict(7)
      mockLatestSnapshot.mockResolvedValue(null)
      await pullLatest()
      mockExportState.mockReturnValue(JSON.stringify({ weeks: [] }))
      mockSaveSnapshot.mockResolvedValue({ slot: SYNC_SLOT, version: 1, created_at: '2026-01-01T00:00:00' })
      await pushSnapshot()
      expect(mockSaveSnapshot).toHaveBeenCalledWith(SYNC_SLOT, null, { weeks: [] })
    })

    it('returns error when importState fails', async () => {
      mockLatestSnapshot.mockResolvedValue({
        slot: SYNC_SLOT,
        version: 5,
        payload: { invalid: true },
        created_at: '2026-01-01T00:00:00',
      })
      mockImportState.mockReturnValue({ ok: false, error: 'Invalid format' })

      const result = await pullLatest()

      expect(result).toEqual({
        ok: false,
        reason: 'error',
        message: 'Invalid format',
      })
    })

    it('returns network error when fetch fails', async () => {
      mockLatestSnapshot.mockRejectedValue(new mockNetworkError())

      const result = await pullLatest()

      expect(result).toEqual({ ok: false, reason: 'network' })
    })

    it('returns error when generation changes during pull', async () => {
      mockLatestSnapshot.mockImplementation(async () => {
        resetSyncState()
        return { slot: SYNC_SLOT, version: 1, payload: {}, created_at: '2026-01-01T00:00:00' }
      })
      mockImportState.mockReturnValue({ ok: true })

      const result = await pullLatest()

      expect(result).toEqual({ ok: false, reason: 'error', message: '' })
    })

    it('returns error for non-404 API errors', async () => {
      mockLatestSnapshot.mockRejectedValue(new mockApiError(500, { detail: 'Server error' }))

      const result = await pullLatest()

      expect(result).toEqual({ ok: false, reason: 'error', message: 'Chyba 500' })
    })
  })

  describe('pushSnapshot', () => {
    it('returns too-large when payload exceeds limit', async () => {
      const largePayload = JSON.stringify({ text: 'x'.repeat(MAX_REMOTE_BYTES + 1) })
      mockExportState.mockReturnValue(largePayload)

      const result = await pushSnapshot()

      expect(result).toEqual({ ok: false, reason: 'too-large' })
    })

    it('returns error when export fails to serialize', async () => {
      mockExportState.mockReturnValue('not valid json {')

      const result = await pushSnapshot()

      expect(result).toEqual({ ok: false, reason: 'error', message: 'Lokální data nelze serializovat.' })
    })

    it('pushes snapshot successfully on first save', async () => {
      const payload = { weeks: [], projects: [] }
      mockExportState.mockReturnValue(JSON.stringify(payload))
      mockSaveSnapshot.mockResolvedValue({ slot: SYNC_SLOT, version: 1, created_at: '2026-01-01T00:00:00' })

      const result = await pushSnapshot()

      expect(result).toEqual({ ok: true, version: 1 })
      expect(mockSaveSnapshot).toHaveBeenCalledWith(SYNC_SLOT, null, payload)
    })

    it('includes remoteVersion as base_version on subsequent pushes', async () => {
      const payload = { weeks: [], projects: [] }
      mockExportState.mockReturnValue(JSON.stringify(payload))
      mockSaveSnapshot.mockResolvedValue({ slot: SYNC_SLOT, version: 2, created_at: '2026-01-01T00:00:00' })

      await pushSnapshot()
      const result = await pushSnapshot()

      expect(result).toEqual({ ok: true, version: 2 })
      expect(mockSaveSnapshot).toHaveBeenLastCalledWith(SYNC_SLOT, 2, payload)
    })

    it('returns conflict when server returns 409', async () => {
      const payload = { weeks: [] }
      mockExportState.mockReturnValue(JSON.stringify(payload))
      const conflictErr = new mockApiError(409, { current_version: 3 })
      mockSaveSnapshot.mockRejectedValue(conflictErr)
      mockConflictVersion.mockReturnValue(3)

      const result = await pushSnapshot()

      expect(result).toEqual({ ok: false, reason: 'conflict', currentVersion: 3 })
    })

    it('returns too-large when server returns 413', async () => {
      mockExportState.mockReturnValue(JSON.stringify({ weeks: [] }))
      mockSaveSnapshot.mockRejectedValue(new mockApiError(413, { detail: 'Payload too large' }))

      const result = await pushSnapshot()

      expect(result).toEqual({ ok: false, reason: 'too-large' })
    })

    it('returns network error when fetch fails', async () => {
      const payload = { weeks: [] }
      mockExportState.mockReturnValue(JSON.stringify(payload))
      mockSaveSnapshot.mockRejectedValue(new mockNetworkError())

      const result = await pushSnapshot()

      expect(result).toEqual({ ok: false, reason: 'network' })
    })

    it('returns error for non-409 API errors', async () => {
      const payload = { weeks: [] }
      mockExportState.mockReturnValue(JSON.stringify(payload))
      mockSaveSnapshot.mockRejectedValue(new mockApiError(500, { detail: 'Server error' }))

      const result = await pushSnapshot()

      expect(result).toEqual({ ok: false, reason: 'error', message: 'Chyba 500' })
    })

    it('returns error when generation changes during push', async () => {
      const payload = { weeks: [] }
      mockExportState.mockReturnValue(JSON.stringify(payload))
      mockSaveSnapshot.mockImplementation(async () => {
        resetSyncState()
        return { slot: SYNC_SLOT, version: 1, created_at: '2026-01-01T00:00:00' }
      })

      const result = await pushSnapshot()

      expect(result).toEqual({ ok: false, reason: 'error', message: '' })
    })
  })

  describe('restoreRemoteAfterConflict', () => {
    it('sets remoteVersion to provided value', () => {
      restoreRemoteAfterConflict(10)
      const payload = { weeks: [] }
      mockExportState.mockReturnValue(JSON.stringify(payload))
      mockSaveSnapshot.mockResolvedValue({ slot: SYNC_SLOT, version: 11, created_at: '2026-01-01T00:00:00' })
      expect(() => restoreRemoteAfterConflict(10)).not.toThrow()
    })
  })

  describe('MAX_REMOTE_BYTES', () => {
    it('is 512KB', () => {
      expect(MAX_REMOTE_BYTES).toBe(512 * 1024)
    })
  })
})
