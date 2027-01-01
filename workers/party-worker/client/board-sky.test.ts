// @vitest-environment jsdom
// ============================================================
// Party scoreboard sky — a portrait that can't be had, and what closing frees
// ============================================================

import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import './board'

/** The portraits drawn in each place since the last look, by canvas. */
const drawn = new Map<HTMLCanvasElement, Set<string>>()
let missing = ''

/** Comes at once, or fails. */
class Picture {
  onload?: () => void
  onerror?: () => void
  name = ''
  set src(url: string) {
    this.name = (url.split('/').pop() ?? '').replace('.webp', '')
    void Promise.resolve().then(() =>
      this.name === missing ? this.onerror?.() : this.onload?.(),
    )
  }
}

/** A canvas that only remembers whose portrait was drawn on it. */
function pen(this: HTMLCanvasElement, kind: string): unknown {
  if (kind !== '2d') return null
  const pixels = { data: new Uint8ClampedArray(116 * 144 * 4) }
  const known: Record<string, unknown> = {
    globalAlpha: 1,
    getImageData: () => pixels,
    createImageData: () => pixels,
    drawImage: ({ name }: Picture) => {
      if (name === undefined || Number(known.globalAlpha) < 0.5) return
      drawn.set(this, (drawn.get(this) ?? new Set()).add(name))
    },
  }
  return new Proxy(known, {
    get: (at, key: string) =>
      key in at ? at[key] : () => ({ addColorStop: () => undefined }),
  })
}

const easels = (): HTMLCanvasElement[] =>
  [].slice.call(document.querySelectorAll('.board-portrait'))
const places = (): string[][] =>
  easels().map((canvas) => [...(drawn.get(canvas) ?? [])])

beforeEach(() => {
  vi.useFakeTimers()
  drawn.clear()
  document.body.innerHTML = '<div></div>'
  HTMLCanvasElement.prototype.getContext = pen as never
  vi.stubGlobal('Image', Picture)
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  vi.stubGlobal('fetch', async () => ({
    ok: true,
    arrayBuffer: async () => new ArrayBuffer(0),
  }))
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('keeps the one before in that place, and the others go on', async () => {
  missing = 'paul-robeson'
  const board = window.PartyBoard?.open(
    document.body.firstElementChild as HTMLElement,
  )
  const singers = [90, 80, 70, 60].map((score, n) => ({
    guestId: `g${n}`,
    name: `Singer ${n}`,
    songs: 1,
    cheers: 0,
    score,
    itemId: `i${n}`,
    title: `Song ${n}`,
  }))
  board?.show(singers, () => null)
  await vi.advanceTimersByTimeAsync(60000)
  const [left, middle, right] = places()
  expect(right).toEqual(['edith-piaf'])
  expect(left?.length).toBeGreaterThan(4)
  expect(middle?.length).toBeGreaterThan(4)

  missing = ''
  await vi.advanceTimersByTimeAsync(20000)
  expect(places()[2]).toContain('paul-robeson')

  const hung = easels()
  board?.close()
  expect(hung.map(({ width, height }) => width + height)).toEqual([0, 0, 0])
})
