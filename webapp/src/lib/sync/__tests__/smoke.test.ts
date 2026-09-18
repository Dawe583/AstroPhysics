import { describe, it, expect, vi, beforeEach } from 'vitest'
import { pullLatest, resetSyncState, getSyncGeneration, SYNC_SLOT } from '../syncStore'
import { ApiError, NetworkError } from '../client'

const { mockLatestSnapshot } = vi.hoisted(() => ({ mockLatestSnapshot: vi.fn() }))

vi.mock('../client', () => ({
  api: { latestSnapshot: mockLatestSnapshot, saveSnapshot: vi.fn(), conflictVersion: vi.fn() },
  ApiError: class ApiError extends Error { status: number; body: unknown; constructor(s:number,b:unknown,m?:string){super(m||`err ${s}`);this.status=s;this.body=b} },
  NetworkError: class NetworkError extends Error { constructor(){super('net')} },
}))

describe('smoke', () => {
  beforeEach(() => { vi.clearAllMocks(); resetSyncState() })
  it('null', async () => {
    mockLatestSnapshot.mockResolvedValue(null)
    expect(await pullLatest()).toEqual({ ok: true, applied: false, version: null })
  })
})
