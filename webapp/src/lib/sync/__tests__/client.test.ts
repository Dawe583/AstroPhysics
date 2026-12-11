import { describe, it, expect, vi, afterEach } from 'vitest'
import { api, ApiError, NetworkError } from '../client'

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
  const pending = api.latestSnapshot('main').catch((err) => err)
  await vi.advanceTimersByTimeAsync(5_000)
  await expect(pending).resolves.toBeInstanceOf(NetworkError)
  await vi.advanceTimersByTimeAsync(10_000)
  expect(capturedSignal).toBeInstanceOf(AbortSignal)
  expect(capturedSignal?.aborted).toBe(false)
})

describe('bounded GET retry', () => {
  it('retries a transient network failure and succeeds', async () => {
    vi.useFakeTimers()
    const fetchMock = vi.fn()
      .mockRejectedValueOnce(new TypeError('offline'))
      .mockResolvedValueOnce({
        ok: true, status: 200,
        json: async () => ({ slot: 'main', version: 3, payload: null, created_at: '' }),
      })
    vi.stubGlobal('fetch', fetchMock)

    const pending = api.latestSnapshot('main')
    await vi.advanceTimersByTimeAsync(5_000)

    await expect(pending).resolves.toMatchObject({ version: 3 })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('honours Retry-After before retrying a 429 GET', async () => {
    vi.useFakeTimers()
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({
        ok: false, status: 429,
        headers: { get: (name: string) => (name === 'Retry-After' ? '2' : null) },
        json: async () => ({ detail: 'slow down' }),
      })
      .mockResolvedValueOnce({
        ok: true, status: 200,
        json: async () => ({ slot: 'main', version: 1, payload: null, created_at: '' }),
      })
    vi.stubGlobal('fetch', fetchMock)

    const pending = api.latestSnapshot('main')
    await vi.advanceTimersByTimeAsync(1_999)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1)

    await expect(pending).resolves.toMatchObject({ version: 1 })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('gives up after three attempts on persistent network failure', async () => {
    vi.useFakeTimers()
    const fetchMock = vi.fn(async () => { throw new TypeError('offline') })
    vi.stubGlobal('fetch', fetchMock)

    const pending = api.latestSnapshot('main').catch((err) => err)
    await vi.advanceTimersByTimeAsync(5_000)

    await expect(pending).resolves.toBeInstanceOf(NetworkError)
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('never retries a write', async () => {
    vi.useFakeTimers()
    const fetchMock = vi.fn(async () => { throw new TypeError('offline') })
    vi.stubGlobal('fetch', fetchMock)

    await expect(api.saveSnapshot('main', null, { weeks: [] })).rejects.toBeInstanceOf(NetworkError)
    await vi.advanceTimersByTimeAsync(5_000)

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('does not retry a non-retryable GET status', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: false, status: 401,
      json: async () => ({ detail: 'unauthorized' }),
    }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(api.me()).resolves.toBeNull()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})

describe('api.quotaExceeded', () => {
  it('is true only for 403 with detail "Too many slots"', () => {
    const err = new ApiError(403, { detail: 'Too many slots' })
    expect(() => api.quotaExceeded(err)).not.toThrow()
    expect(api.quotaExceeded(err)).toBe(true)
  })

  it.each([
    ['403 Forbidden origin', new ApiError(403, { detail: 'Forbidden origin' })],
    ['403 Registration is disabled', new ApiError(403, { detail: 'Registration is disabled' })],
    ['403 detail array of strings', new ApiError(403, { detail: ['Too many slots'] })],
    ['403 detail array of objects', new ApiError(403, { detail: [{ msg: 'Too many slots' }] })],
    ['403 detail number', new ApiError(403, { detail: 123 })],
    ['403 detail null', new ApiError(403, { detail: null })],
    ['403 detail nested object', new ApiError(403, { detail: { message: 'Too many slots' } })],
    ['403 null body', new ApiError(403, null)],
    ['403 string body', new ApiError(403, 'string body')],
    ['403 array body', new ApiError(403, ['array'])],
    ['403 number body', new ApiError(403, 42)],
    ['409 Too many slots', new ApiError(409, { detail: 'Too many slots' })],
    ['non-ApiError string', 'x'],
    ['non-ApiError null', null],
    ['non-ApiError plain Error', new Error('boom')],
  ])('is false (and never throws) for %s', (_label, err) => {
    expect(() => api.quotaExceeded(err)).not.toThrow()
    expect(api.quotaExceeded(err)).toBe(false)
  })
})

it('does not map syntax errors during success body read to NetworkError', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({
    ok: true, status: 200,
    json: async () => { throw new SyntaxError('Unexpected token') },
  })))
  await expect(api.latestSnapshot('main')).rejects.toBeInstanceOf(SyntaxError)
})
