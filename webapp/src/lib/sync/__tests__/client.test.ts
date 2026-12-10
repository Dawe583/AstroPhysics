import { it, expect, vi, afterEach } from 'vitest'
import { api, NetworkError } from '../client'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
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

it('falls back to AbortController timeout when AbortSignal.timeout is unavailable', async () => {
  vi.useFakeTimers()
  // Simulate a browser without AbortSignal.timeout: calling it throws,
  // which is the path createTimeoutSignal() must survive with a real signal.
  vi.spyOn(AbortSignal, 'timeout').mockImplementation(() => {
    throw new TypeError('AbortSignal.timeout is not a function')
  })
  let capturedSignal: AbortSignal | undefined
  vi.stubGlobal('fetch', vi.fn((_url: unknown, init?: RequestInit) => new Promise((_resolve, reject) => {
    capturedSignal = init?.signal ?? undefined
    capturedSignal?.addEventListener('abort', () => reject(capturedSignal?.reason))
  })))
  const pending = api.latestSnapshot('main')
  pending.catch(() => undefined)
  await vi.advanceTimersByTimeAsync(10_000)
  expect(capturedSignal).toBeInstanceOf(AbortSignal)
  await expect(pending).rejects.toBeInstanceOf(NetworkError)
})

it('clears the fallback timeout timer after a settled request', async () => {
  vi.useFakeTimers()
  vi.spyOn(AbortSignal, 'timeout').mockImplementation(() => {
    throw new TypeError('AbortSignal.timeout is not a function')
  })
  let capturedSignal: AbortSignal | undefined
  vi.stubGlobal('fetch', vi.fn(async (_url: unknown, init?: RequestInit) => {
    capturedSignal = init?.signal ?? undefined
    return {
      ok: true, status: 200,
      json: async () => ({ slot: 'main', version: 1, payload: null, created_at: '' }),
    }
  }))
  await expect(api.latestSnapshot('main')).resolves.toMatchObject({ version: 1 })
  await vi.advanceTimersByTimeAsync(10_000)
  expect(capturedSignal).toBeInstanceOf(AbortSignal)
  expect(capturedSignal?.aborted).toBe(false)
})

it('clears the fallback timeout timer after a rejected request', async () => {
  vi.useFakeTimers()
  vi.spyOn(AbortSignal, 'timeout').mockImplementation(() => {
    throw new TypeError('AbortSignal.timeout is not a function')
  })
  let capturedSignal: AbortSignal | undefined
  vi.stubGlobal('fetch', vi.fn(async (_url: unknown, init?: RequestInit) => {
    capturedSignal = init?.signal ?? undefined
    throw new Error('network down')
  }))
  await expect(api.latestSnapshot('main')).rejects.toBeInstanceOf(NetworkError)
  await vi.advanceTimersByTimeAsync(10_000)
  expect(capturedSignal).toBeInstanceOf(AbortSignal)
  expect(capturedSignal?.aborted).toBe(false)
})

it('does not map syntax errors during success body read to NetworkError', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({
    ok: true, status: 200,
    json: async () => { throw new SyntaxError('Unexpected token') },
  })))
  await expect(api.latestSnapshot('main')).rejects.toBeInstanceOf(SyntaxError)
})
