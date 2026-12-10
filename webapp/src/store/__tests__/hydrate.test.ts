import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  hydrateLibrary,
  importState,
  SCHEMA_VERSION,
  STORAGE_KEY,
  useDashboard,
} from '../useDashboard'

const libraryBase = {
  id: 'lib-1',
  title: 'Test paper',
  authors: 'A. Author',
  year: '2024',
  kind: 'paper' as const,
  status: 'to-read' as const,
  rating: 3,
}

const resourceBase = {
  id: 'res-1',
  title: 'Resource',
  kind: 'link' as const,
}

const projectBase = {
  id: 'proj-1',
  number: 'P-1',
  name: 'Project',
  description: 'Desc',
  status: 'active' as const,
  priority: 'medium' as const,
  progress: 10,
  tags: [] as string[],
}

const noteBase = {
  id: 'note-1',
  title: 'Note',
  content: 'Content',
  date: '2026-12-09',
  tags: [] as string[],
  pinned: false,
}

const importJson = (value: unknown) => importState(JSON.stringify(value), { replace: true })

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  vi.resetModules()
  localStorage.clear()
})

describe('hydrateLibrary contested field', () => {
  it('preserves contested: true', () => {
    const item = hydrateLibrary({ ...libraryBase, contested: true })
    expect(item).not.toBeNull()
    expect(item?.contested).toBe(true)
  })

  it('preserves contested: false as an own property', () => {
    const item = hydrateLibrary({ ...libraryBase, contested: false })
    expect(item).not.toBeNull()
    expect(Object.prototype.hasOwnProperty.call(item, 'contested')).toBe(true)
    expect(item?.contested).toBe(false)
  })

  it('drops contested when it is not a boolean but keeps the item', () => {
    for (const contested of ['true', 1, null, {}, []]) {
      const item = hydrateLibrary({ ...libraryBase, contested })
      expect(item).not.toBeNull()
      expect(Object.prototype.hasOwnProperty.call(item, 'contested')).toBe(false)
    }
  })
})

describe('resource url hydration via importState', () => {
  it('drops javascript: and data: urls, keeps https and path-only urls', () => {
    const result = importJson({
      resources: [
        { ...resourceBase, id: 'res-js', url: 'javascript:alert(1)' },
        { ...resourceBase, id: 'res-data', url: 'data:text/html,<script>alert(1)</script>' },
        { ...resourceBase, id: 'res-https', url: 'https://example.com/paper' },
        { ...resourceBase, id: 'res-path', url: '/research/paper' },
      ],
    })
    expect(result).toEqual({ ok: true })
    const resources = useDashboard.getState().resources
    expect(resources).toHaveLength(4)
    const byId = new Map(resources.map((r) => [r.id, r]))
    expect(byId.get('res-js')?.url).toBeUndefined()
    expect(byId.get('res-data')?.url).toBeUndefined()
    expect(byId.get('res-https')?.url).toBe('https://example.com/paper')
    expect(byId.get('res-path')?.url).toBe('/research/paper')
  })
})

describe('project link hydration via importState', () => {
  it('rejects unsafe hrefs and keeps https and path-only hrefs', () => {
    const result = importJson({
      projects: [
        {
          ...projectBase,
          links: [
            { label: 'script', href: 'javascript:alert(1)' },
            { label: 'data', href: 'data:text/html,<script>alert(1)</script>' },
            { label: 'web', href: 'https://example.com' },
            { label: 'local', href: '/research' },
            { label: 'non-string', href: 42 },
          ],
        },
      ],
    })
    expect(result).toEqual({ ok: true })
    const projects = useDashboard.getState().projects
    expect(projects).toHaveLength(1)
    expect(projects[0].links).toEqual([
      { label: 'web', href: 'https://example.com/' },
      { label: 'local', href: '/research' },
    ])
  })
})

describe('future schemaVersion', () => {
  it('rejects import of a newer schema', () => {
    const result = importState(
      JSON.stringify({ schemaVersion: SCHEMA_VERSION + 1, notes: [noteBase] }),
    )
    expect(result.ok).toBe(false)
    expect(result.error).toBeDefined()
  })

  it('load path falls back and preserves the raw payload as backup', async () => {
    const raw = JSON.stringify({
      schemaVersion: SCHEMA_VERSION + 1,
      notes: [{ ...noteBase, id: 'future-note' }],
    })
    localStorage.setItem(STORAGE_KEY, raw)
    vi.resetModules()
    const mod = await import('../useDashboard')
    mod.initStore()
    const notes = mod.useDashboard.getState().notes
    expect(notes.map((n) => n.id)).not.toContain('future-note')
    expect(notes.length).toBeGreaterThan(0)
    expect(localStorage.getItem(`${STORAGE_KEY}.backup`)).toBe(raw)
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
  })

  it('load path applies a current-version payload (control)', async () => {
    const raw = JSON.stringify({
      schemaVersion: SCHEMA_VERSION,
      notes: [{ ...noteBase, id: 'current-note' }],
    })
    localStorage.setItem(STORAGE_KEY, raw)
    vi.resetModules()
    const mod = await import('../useDashboard')
    mod.initStore()
    expect(mod.useDashboard.getState().notes.map((n) => n.id)).toEqual(['current-note'])
    expect(localStorage.getItem(`${STORAGE_KEY}.backup`)).toBeNull()
  })
})

describe('corrupt persisted data', () => {
  it('preserves invalid JSON and rotates an existing backup on load', async () => {
    const raw = '{invalid json'
    const previousBackup = '{previous backup}'
    localStorage.setItem(STORAGE_KEY, raw)
    localStorage.setItem(`${STORAGE_KEY}.backup`, previousBackup)
    vi.resetModules()
    const mod = await import('../useDashboard')
    mod.initStore()

    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw)
    expect(localStorage.getItem(`${STORAGE_KEY}.backup`)).toBe(raw)
    expect(localStorage.getItem(`${STORAGE_KEY}.backup.prev`)).toBe(previousBackup)
  })
})

describe('importState shape validation', () => {
  it('rejects an object with no recognized collections', () => {
    const result = importState(JSON.stringify({ garbage: true }))
    expect(result.ok).toBe(false)
    expect(result.error).toBeDefined()
  })

  it('rejects a root array', () => {
    const result = importState(JSON.stringify([noteBase]))
    expect(result.ok).toBe(false)
  })

  it('accepts a valid array and hydrates it into the store', () => {
    const result = importJson({ notes: [noteBase] })
    expect(result).toEqual({ ok: true })
    expect(useDashboard.getState().notes).toEqual([noteBase])
  })

  it('accepts an empty array (documented tolerance)', () => {
    const result = importJson({ notes: [] })
    expect(result).toEqual({ ok: true })
    expect(useDashboard.getState().notes).toEqual([])
  })
})

describe('importTasks id rewrite', () => {
  it('rewrites an imported seed-like id so it cannot trigger the seed note', () => {
    useDashboard.setState({ tasks: [] })
    useDashboard.getState().importTasks([
      { id: 't1', title: 'Imported task', done: false, priority: 'low' },
    ])

    const tasks = useDashboard.getState().tasks
    expect(tasks).toHaveLength(1)
    expect(tasks[0].title).toBe('Imported task')
    expect(tasks[0].id).not.toMatch(/^t[1-6]$/)
  })

  it('appends every valid import with a fresh id (no id dedupe)', () => {
    useDashboard.setState({ tasks: [] })
    useDashboard.getState().importTasks([
      { id: 't1', title: 'First', done: true, priority: 'high' },
      { id: 't1', title: 'Second', done: false, priority: 'medium' },
    ])

    const tasks = useDashboard.getState().tasks
    expect(tasks).toHaveLength(2)
    expect(tasks[0].id).not.toBe(tasks[1].id)
    expect(tasks[1].title).toBe('Second')
  })
})
