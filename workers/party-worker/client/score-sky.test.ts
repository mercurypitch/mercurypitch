// @vitest-environment jsdom
// ============================================================
// Party score sky — who is there once the fireworks are over
// ============================================================

import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createScoreSky } from './score-sky'

/** How long the first picture of a show takes, in milliseconds: a TV hangs for
 * a moment as a song ends. */
let hangs = 0
/** Portraits that can't be had, or not yet. */
let isLost = (_name: string): boolean => false
/** What was asked for and hasn't come. */
let missing: HTMLImageElement[] = []

const nameOf = ({ src }: HTMLImageElement): string =>
  (src.split('/').pop() ?? '').replace('.webp', '')

/** A canvas that takes whatever is drawn on it. */
const pen = (): unknown =>
  new Proxy(
    {
      createImageData: (wide: number, tall: number) => ({
        data: new Uint8ClampedArray(wide * tall * 4),
      }),
    },
    {
      get: (known, key) =>
        Reflect.get(known, key) ?? (() => ({ addColorStop: () => undefined })),
      set: () => true,
    },
  )

/** The page's sky, and the orb in the middle of it. */
let host: HTMLElement
let orb: HTMLElement
let orbTop = 300

/** The portraits that can be seen. */
const visible = (): HTMLImageElement[] =>
  [...host.querySelectorAll<HTMLImageElement>('img.sky-face')].filter(
    ({ style }) => Number(style.opacity) > 0.3,
  )
const isGoing = ({ className }: HTMLElement): boolean =>
  className.includes('is-going')
/** Who stands there. Whoever makes room for the next doesn't count. */
const standing = (): string[] =>
  visible()
    .filter((picture) => !isGoing(picture))
    .map(nameOf)

function play(
  score: number,
  scene: 'score' | 'card' = 'score',
  faces: readonly string[] | null = null,
) {
  const sky = createScoreSky(host)
  const onDone = vi.fn()
  const print = faces === null ? null : { points: [], faces }
  const show = { scene, orb, score, print, quiet: [], onDone }
  sky.play('song', show)
  return { sky, show, onDone }
}

const wait = async (seconds: number): Promise<void> => {
  await vi.advanceTimersByTimeAsync(seconds * 1000)
}
/** Looks at who stands there once a second. */
async function watch(seconds: number): Promise<string[][]> {
  const seen: string[][] = []
  for (let n = 0; n < seconds; n += 1) {
    await wait(1)
    seen.push(standing())
  }
  return seen
}
const everybody = (seen: string[][]): string[] =>
  seen.reduce((all, now) => all.concat(now), [])
/** Until the fireworks are over, and nobody has made room yet. */
async function untilOver({ onDone }: ReturnType<typeof play>): Promise<void> {
  while (onDone.mock.calls.length === 0) await wait(0.1)
}
/** The fireworks for any score are over by then. */
const SHOW_SEC = 16

beforeEach(() => {
  vi.useFakeTimers()
  hangs = 0
  isLost = () => false
  missing = []
  orbTop = 300
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  vi.stubGlobal('requestAnimationFrame', (draw: FrameRequestCallback) => {
    const took = 16 + hangs
    hangs = 0
    return window.setTimeout(() => draw(0), took)
  })
  HTMLCanvasElement.prototype.getContext = pen as never
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true,
    get(this: HTMLImageElement) {
      return this.dataset.src ?? ''
    },
    set(this: HTMLImageElement, url: string) {
      this.dataset.src = url
      if (isLost(nameOf(this))) {
        missing.push(this)
        return
      }
      void Promise.resolve().then(() => this.onload?.(new Event('load')))
    },
  })
  document.body.innerHTML = '<div></div><div></div>'
  ;[host, orb] = Array.from(document.body.children) as HTMLElement[]
  host.getBoundingClientRect = () => new DOMRect(0, 0, 1920, 1010)
  orb.getBoundingClientRect = () => new DOMRect(810, orbTop, 300, 300)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it.each([0, 30, 50, 60, 70, 80, 90, 100])(
  'leaves somebody on both sides after a %i, even where the first picture hangs',
  async (score) => {
    hangs = 1033
    const { onDone } = play(score)
    await wait(SHOW_SEC)
    expect(onDone).toHaveBeenCalledOnce()
    expect(standing()).toHaveLength(2)
  },
)

it('lets them take turns for as long as the card is up', async () => {
  play(75)
  await wait(SHOW_SEC)
  const since = new Map<string, number>()
  const seen = new Set<string>()
  const stood: number[] = []
  for (let now = 0; now < 180_000; now += 100) {
    await wait(0.1)
    const names = standing()
    expect(new Set(names).size).toBe(2)
    for (const [name, from] of since) {
      if (names.includes(name)) continue
      stood.push(now - from)
      since.delete(name)
    }
    for (const name of names) {
      seen.add(name)
      if (since.has(name)) continue
      since.set(name, now)
      if (now === 0) continue
      // One fades in while the other fades out.
      const classes = visible().map(({ className }) => className)
      expect(classes).toContain('sky-face is-coming')
      expect(classes).toContain('sky-face is-going')
    }
  }
  expect(seen.size).toBe(6)
  // It comes for three seconds of these.
  expect(Math.min(...stood.slice(2))).toBeGreaterThan(9000)
  // Two stand there, and one more only while somebody goes.
  expect(host.querySelectorAll('img').length).toBeLessThanOrEqual(3)
})

it('keeps whoever stands there when the next one never comes', async () => {
  play(75)
  await wait(SHOW_SEC)
  const before = standing()
  isLost = () => true
  await wait(120)
  expect(standing()).toEqual(before)
  expect(host.querySelectorAll('img').length).toBeLessThanOrEqual(3)

  // The first that was asked for comes after all, long after its turn.
  for (const late of missing.slice(0, 2)) late.onload?.(new Event('load'))
  expect(standing()).toEqual(before)

  isLost = () => false
  await wait(60)
  expect(standing()).not.toEqual(before)
})

it('has them there again after the page has moved, and they go on', async () => {
  const { sky, show } = play(75)
  await wait(SHOW_SEC)
  orbTop = 260
  sky.play('song', show)
  await wait(3)
  const before = standing()
  expect(before).toHaveLength(2)
  await wait(20)
  expect(standing()).toHaveLength(2)
  expect(standing()).not.toEqual(before)
})

it('takes everybody down with the card', async () => {
  const { sky } = play(75)
  await wait(SHOW_SEC + 6)
  sky.clear()
  await wait(60)
  expect(host.children).toHaveLength(0)
})

it('has the next ones come at once where nobody came in the show', async () => {
  isLost = () => true
  const shown = play(75)
  isLost = () => false
  await untilOver(shown)
  await wait(0.1)
  expect(standing()).toHaveLength(2)
  const before = standing()
  await wait(4)
  expect(standing()).toEqual(before)
})

it('leaves out whoever comes after their place was taken', async () => {
  isLost = () => true
  const shown = play(75)
  isLost = () => false
  const late = missing.slice()
  await untilOver(shown)
  for (const seconds of [0.1, 1, 5]) {
    await wait(seconds)
    for (const picture of late) picture.onload?.(new Event('load'))
    expect(visible().filter((picture) => late.includes(picture))).toEqual([])
  }
})

it('has nobody come back who does not smile after a low score', async () => {
  const own = 'johnny-cash'
  const faces = [own, 'cher', 'adele', 'elvis', 'kurt-cobain', 'sinatra']
  await untilOver(play(30, 'score', faces))
  expect(standing()).toContain(own)
  const later = everybody((await watch(180)).slice(15))
  for (const name of [own, 'adele', 'kurt-cobain'])
    expect(later).not.toContain(name)
  expect(new Set(later).size).toBeGreaterThan(8)
})

it('brings back the two who were closest, too, after a great one', async () => {
  const closest = ['adele', 'kurt-cobain']
  const others = ['cher', 'prince', 'elvis', 'sinatra']
  await untilOver(play(95, 'score', [...closest, ...others]))
  expect(standing().sort()).toEqual(['cher', 'prince'])
  expect(everybody(await watch(60))).toEqual(expect.arrayContaining(closest))
})

it('waits while nobody sees the page', async () => {
  play(75)
  await wait(SHOW_SEC)
  const before = standing()
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
  for (const now of await watch(60)) expect(now).toEqual(before)
  hidden.mockReturnValue(false)
  await wait(10)
  expect(standing()).not.toEqual(before)
})

it.each([30, 75, 95])(
  'has the first two stand still after a %i where less movement is asked for',
  async (score) => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    play(score, 'score', ['cher', 'elvis', 'adele', 'prince', 'sinatra'])
    for (const now of await watch(60))
      expect(now.sort()).toEqual(['cher', 'elvis'])
  },
)

it.each([2, 3])(
  'never has one person on both sides, even if there are only %i',
  async (many) => {
    const faces = ['adele', 'kurt-cobain', 'prince'].slice(0, many)
    await untilOver(play(75, 'score', faces))
    const seen = await watch(60)
    for (const now of seen) expect(new Set(now).size).toBe(2)
    expect(new Set(everybody(seen)).size).toBe(many)
    // Two of them have nobody to make room for.
    const came = visible().filter(({ className }) =>
      /is-coming/.test(className),
    )
    expect(came.length > 0).toBe(many > 2)
  },
)

it('fills the one side that stayed empty, and not the other', async () => {
  isLost = (name) => name === 'kurt-cobain'
  const faces = ['adele', 'kurt-cobain', 'prince', 'cher', 'elvis']
  await untilOver(play(75, 'score', faces))
  await wait(0.1)
  expect(standing().sort()).toEqual(['adele', 'prince'])
})

it('has nobody come late to a card on a phone', async () => {
  isLost = () => true
  await untilOver(play(75, 'card'))
  isLost = () => false
  for (const late of missing) late.onload?.(new Event('load'))
  for (const now of await watch(30)) expect(now).toEqual([])
})

it('leaves the one on a phone where they are', async () => {
  play(75, 'card')
  await wait(SHOW_SEC)
  const before = standing()
  expect(before).toHaveLength(1)
  for (const now of await watch(60)) expect(now).toEqual(before)
})
