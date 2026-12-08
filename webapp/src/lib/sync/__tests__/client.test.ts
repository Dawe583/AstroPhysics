import { it, expect, vi, afterEach } from 'vitest'
import { api, NetworkError } from '../client'

afterEach(() => {
  vi.unstubAllGlobals()
})

it('maps timeout during success body read to NetworkError', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({
    ok: true, status: 200,
    json: async () => { throw new DOMException('timed out', 'TimeoutError') },
  })))
  await expect(api.latestSnapshot('main')).rejects.toBeInstanceOf(NetworkError)
})

it('maps abort during error body read to NetworkError', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({
    ok: false, status: 500,
    json: async () => { throw new DOMException('aborted', 'AbortError') },
  })))
  await expect(api.latestSnapshot('main')).rejects.toBeInstanceOf(NetworkError)
})

it('does not map syntax errors during success body read to NetworkError', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({
    ok: true, status: 200,
    json: async () => { throw new SyntaxError('Unexpected token') },
  })))
  await expect(api.latestSnapshot('main')).rejects.toBeInstanceOf(SyntaxError)
})
