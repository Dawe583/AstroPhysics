import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { runInNewContext } from 'node:vm'
import { describe, expect, it, vi } from 'vitest'

const source = readFileSync('public/sw.js', 'utf8')
const core = ['/', '/index.html', '/assets/main.js', '/assets/vendor.js', '/assets/theme.css']
const shell = [...core, '/icon-192.png', '/offline.html']

// Exercise the actual install event; failed updates must reject waitUntil,
// otherwise the browser may activate an unusable shell and evict the last good one.
function install(fault?: { url: string; mime?: string }) {
  const entries = new Map<string, Response>()
  const add = async (url: string) => {
    if (fault?.url === url && !fault.mime) throw new Error('network failure')
    const normal = url.endsWith('.js') ? 'text/javascript; charset=utf-8'
      : url.endsWith('.css') ? 'text/css' : 'text/html'
    const type = fault?.url === url ? fault.mime : normal
    entries.set(url, new Response('body', { headers: { 'Content-Type': type! } }))
  }
  const cache = {
    add,
    addAll: async (urls: string[]) => Promise.all(urls.map(add)),
    match: async (url: string) => entries.get(url),
  }
  const listeners: Record<string, (event: unknown) => void> = {}
  const self = {
    location: { origin: 'https://example.test' },
    __ASTROLAB_SHELL__: shell,
    addEventListener(type: string, handler: (event: unknown) => void) { listeners[type] = handler },
  }
  const caches = { open: async () => cache, delete: vi.fn(async () => true) }
  runInNewContext(source, { self, caches, URL, console: { warn: vi.fn() } })
  let ready: Promise<unknown> | undefined
  listeners.install({ waitUntil(task: Promise<unknown>) { ready = task } })
  expect(ready).toBeDefined()
  return { ready, entries, deleted: caches.delete }
}

describe('offline shell installation', () => {
  it.each(core)('does not activate with a missing %s', async (url) => {
    await expect(install({ url }).ready).rejects.toThrow()
  })

  it.each([
    ['/assets/main.js', 'text/html; charset=UTF-8'],
    ['/assets/vendor.js', 'text/plain'],
    ['/assets/theme.css', 'text/html'],
    ['/index.html', 'application/json'],
  ])('refuses incorrect content served as HTTP 200: %s (%s)', async (url, mime) => {
    const { ready, deleted } = install({ url, mime })
    await expect(ready).rejects.toThrow()
    expect(deleted).toHaveBeenCalledExactlyOnceWith('astrolab-__BUILD__')
  })

  it('still installs the complete core without a nonessential icon', async () => {
    const { ready, entries } = install({ url: '/icon-192.png' })
    await ready
    expect(entries.has('/icon-192.png')).toBe(false)
    expect(core.every((url) => entries.has(url))).toBe(true)
  })

  it('retains the complete valid shell including optional assets', async () => {
    const { ready, entries } = install()
    await ready
    expect(shell.every((url) => entries.has(url))).toBe(true)
  })
})

it('refuses a build missing a declared stylesheet or a preloaded dependency', () => {
  const root = mkdtempSync(join(tmpdir(), 'Astro Lab '))
  try {
    mkdirSync(join(root, 'scripts'))
    mkdirSync(join(root, 'dist/assets'), { recursive: true })
    const script = join(root, 'scripts/generate-sw-precache.mjs')
    copyFileSync('scripts/generate-sw-precache.mjs', script)
    copyFileSync('public/sw.js', join(root, 'dist/sw.js'))
    writeFileSync(join(root, 'dist/index.html'), [
      '<script type="module" src="/assets/app.js"></script>',
      '<link rel="modulepreload" href="/assets/vendor.js">',
      '<link rel="stylesheet" href="/assets/style.css">',
    ].join('\n'))
    writeFileSync(join(root, 'dist/assets/app.js'), 'export {}')
    const generate = () => spawnSync(process.execPath, [script], { encoding: 'utf8' })
    const incomplete = generate()
    expect(incomplete.status).toBe(1)
    expect(incomplete.stderr).toContain('/assets/style.css')
    expect(incomplete.stderr).toContain('/assets/vendor.js')
    expect(readFileSync(join(root, 'dist/sw.js'), 'utf8')).toBe(source)
    writeFileSync(join(root, 'dist/assets/vendor.js'), 'export {}')
    writeFileSync(join(root, 'dist/assets/style.css'), 'body {}')
    expect(generate().status).toBe(0)
    expect(readFileSync(join(root, 'dist/sw.js'), 'utf8')).not.toContain('__BUILD__')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
