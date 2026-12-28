import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PublicItem } from '../src/protocol'
import type { Mp4Sound } from './mp4-sound'
import { KEY } from './tv-device'
import type { Backing, TvOriginal } from './tv-original'
import { createOriginal } from './tv-original'
import type { RemoteAction } from './tv-remote'
import { bindRemote } from './tv-remote'
import { createWideEntry } from './tv-wide'

const VOICE: Mp4Sound = {
  type: 'audio/mp4',
  seconds: 60,
  rate: 48000,
  startsAt: 0,
  frameSeconds: 0.02,
  frames: 3000,
  opening: () => new Uint8Array(1),
  fragment: () => new Uint8Array(1),
  adts: () => new Uint8Array(1),
}

vi.mock('./mp4-sound', () => ({
  readMp4Sound: () => VOICE,
}))

interface HistoryStub {
  stack: string[]
  index: number
  leftPage: boolean
  back(): void
  pushState(state: unknown, unused: string): void
}

function createHarness(initialWide: boolean, startStack: string[]) {
  const win = new EventTarget()
  const doc = Object.assign(new EventTarget(), {
    getElementById: () => ({ className: '' }),
  })
  const history: HistoryStub = {
    stack: [...startStack],
    index: startStack.length - 1,
    leftPage: false,
    pushState(_state: unknown, _unused: string) {
      this.stack = this.stack.slice(0, this.index + 1)
      this.stack.push('/tv#entry')
      this.index = this.stack.length - 1
    },
    back() {
      if (this.index === 0) return
      this.index -= 1
      if (this.stack[this.index] === 'before') {
        this.leftPage = true
        return
      }
      // Real browsers dispatch popstate asynchronously after history.back().
      window.setTimeout(() => {
        if (!this.leftPage) win.dispatchEvent(new Event('popstate'))
      }, 0)
    },
  }
  const winObj = Object.assign(win, {
    history,
    crypto: globalThis.crypto,
    AudioContext: function () {},
    setTimeout: globalThis.setTimeout.bind(globalThis),
    clearTimeout: globalThis.clearTimeout.bind(globalThis),
  })
  vi.stubGlobal('window', winObj)
  vi.stubGlobal('document', doc)
  vi.stubGlobal('AudioContext', function () {})
  vi.stubGlobal('fetch', async () => ({
    ok: true,
    arrayBuffer: async () => new ArrayBuffer(1),
  }))

  let wide = initialWide
  const actions: RemoteAction[] = []
  let wideChanges = 0

  const render = (): void => {
    wideEntry.follow(wide || original.view().hasArrows)
  }
  const setWide = (next: boolean): void => {
    if (wide !== next) wideChanges += 1
    wide = next
    render()
  }
  const original: TvOriginal = createOriginal({
    send: () => undefined,
    onChange: render,
    onNote: () => undefined,
  })
  const wideEntry = createWideEntry(() =>
    original.view().hasArrows ? original.act('cancel') : setWide(false),
  )
  const backing: Backing = {
    position: () => 5,
    isOn: () => true,
    isRunning: () => true,
    isWaiting: () => false,
    context: () => null,
    play: () => undefined,
    setLevel: () => undefined,
  }
  original.load(
    {
      id: 'one',
      media: { kind: 'example', id: 'one' },
    } as unknown as PublicItem,
    backing,
  )

  bindRemote({
    onAction(action) {
      actions.push(action)
      if (action === 'back') {
        if (!wide) return false
        setWide(false)
        return true
      }
      return original.act(action)
    },
    isSliding: () => original.view().hasArrows,
    onTouch: () => undefined,
    onNote: () => undefined,
  })

  async function ready(): Promise<void> {
    original.tick(new Blob(['voice']))
    await vi.advanceTimersByTimeAsync(100)
    render()
  }

  function keydown(code: number): Event {
    const event = Object.assign(new Event('keydown', { cancelable: true }), {
      keyCode: code,
      which: code,
      key: '',
      repeat: false,
    })
    doc.dispatchEvent(event)
    doc.dispatchEvent(
      Object.assign(new Event('keyup', { cancelable: true }), {
        keyCode: code,
        which: code,
        key: '',
      }),
    )
    return event
  }

  /** Simulates LG webOS Back: keydown 461 followed immediately by history.back(). */
  async function pressWebOsBack(): Promise<Event> {
    const ev = keydown(461)
    history.back()
    await vi.advanceTimersByTimeAsync(20)
    return ev
  }

  return {
    ready,
    keydown,
    pressWebOsBack,
    original,
    history,
    actions,
    isWide: () => wide,
    wideChanges: () => wideChanges,
  }
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('TV Back handling with history entry', () => {
  it('full screen, slider closed: keydown 461 + history.back() leaves full screen only, stays on party page', async () => {
    const tv = createHarness(true, ['before', '/tv'])
    await tv.ready()
    expect(tv.isWide()).toBe(true)

    await tv.pressWebOsBack()

    expect(tv.history.leftPage).toBe(false)
    expect(tv.isWide()).toBe(false)
    expect(tv.wideChanges()).toBe(1)
  })

  it('full screen, slider open: keydown 461 + history.back() cancels slider only, stays full screen and on party page', async () => {
    const tv = createHarness(true, ['before', '/tv'])
    await tv.ready()
    tv.original.act('slide')
    tv.original.act('louder')
    expect(tv.original.view()).toMatchObject({
      on: true,
      level: 60,
      hasArrows: true,
    })

    await tv.pressWebOsBack()

    expect(tv.history.leftPage).toBe(false)
    expect(tv.isWide()).toBe(true)
    expect(tv.wideChanges()).toBe(0)
    expect(tv.original.view()).toMatchObject({
      on: false,
      level: 50,
      hasArrows: false,
    })

    // A second Back press now leaves full screen without leaving the party page.
    await tv.pressWebOsBack()
    expect(tv.history.leftPage).toBe(false)
    expect(tv.isWide()).toBe(false)
    expect(tv.wideChanges()).toBe(1)
  })

  it('not full screen, slider open: keydown 461 + history.back() cancels slider only, stays on party page', async () => {
    const tv = createHarness(false, ['before', '/tv'])
    await tv.ready()
    tv.original.act('slide')
    tv.original.act('louder')
    expect(tv.original.view()).toMatchObject({
      on: true,
      level: 60,
      hasArrows: true,
    })

    await tv.pressWebOsBack()

    expect(tv.history.leftPage).toBe(false)
    expect(tv.isWide()).toBe(false)
    expect(tv.wideChanges()).toBe(0)
    expect(tv.original.view()).toMatchObject({
      on: false,
      level: 50,
      hasArrows: false,
    })
  })

  it('not full screen, slider closed: keydown 461 is ignored and 10009 leaves app unhandled', async () => {
    const tv = createHarness(false, ['before', '/tv'])
    await tv.ready()

    const ev461 = tv.keydown(461)
    const ev10009 = tv.keydown(10009)

    expect(ev461.defaultPrevented).toBe(false)
    expect(ev10009.defaultPrevented).toBe(false)
    expect(tv.history.leftPage).toBe(false)
    expect(tv.isWide()).toBe(false)
    expect(tv.wideChanges()).toBe(0)
  })

  it('Samsung 10009 (no history.back): cancels slider, leaves full screen, and passes through when plain', async () => {
    // Full screen, slider open -> Back #1 cancels slider only, stays full screen on /tv.
    const tv = createHarness(true, ['before', '/tv'])
    await tv.ready()
    tv.original.act('slide')
    tv.original.act('louder')

    const ev1 = tv.keydown(10009)
    await vi.advanceTimersByTimeAsync(20)
    expect(ev1.defaultPrevented).toBe(true)
    expect(tv.history.leftPage).toBe(false)
    expect(tv.isWide()).toBe(true)
    expect(tv.wideChanges()).toBe(0)
    expect(tv.original.view()).toMatchObject({
      on: false,
      level: 50,
      hasArrows: false,
    })

    // Full screen, slider closed -> Back #2 leaves full screen only, stays on /tv.
    const ev2 = tv.keydown(10009)
    await vi.advanceTimersByTimeAsync(20)
    expect(ev2.defaultPrevented).toBe(true)
    expect(tv.history.leftPage).toBe(false)
    expect(tv.isWide()).toBe(false)
    expect(tv.wideChanges()).toBe(1)

    // Not full screen, slider closed -> Back #3 leaves key to the TV (not prevented).
    const ev3 = tv.keydown(10009)
    await vi.advanceTimersByTimeAsync(20)
    expect(ev3.defaultPrevented).toBe(false)
    expect(tv.history.leftPage).toBe(false)

    // Not full screen, slider open -> Back cancels slider only, stays on /tv.
    tv.original.act('slide')
    tv.original.act('louder')
    const ev4 = tv.keydown(10009)
    await vi.advanceTimersByTimeAsync(20)
    expect(ev4.defaultPrevented).toBe(true)
    expect(tv.history.leftPage).toBe(false)
    expect(tv.isWide()).toBe(false)
    expect(tv.original.view()).toMatchObject({
      on: false,
      level: 50,
      hasArrows: false,
    })
  })

  it('PC Escape still cancels an open slider and leaves full screen without double action', async () => {
    const tv = createHarness(true, ['before', '/tv'])
    await tv.ready()
    tv.original.act('slide')
    tv.original.act('louder')

    tv.keydown(KEY.escape)
    await vi.advanceTimersByTimeAsync(20)
    expect(tv.history.leftPage).toBe(false)
    expect(tv.isWide()).toBe(true)
    expect(tv.original.view()).toMatchObject({
      on: false,
      level: 50,
      hasArrows: false,
    })

    tv.keydown(KEY.escape)
    await vi.advanceTimersByTimeAsync(20)
    expect(tv.history.leftPage).toBe(false)
    expect(tv.isWide()).toBe(false)
  })

  it('closes any end card (counting, held, waiting, replay) on LG history Back, Samsung 10009, and Escape without leaving /tv', async () => {
    for (const kind of ['counting', 'held', 'waiting', 'replay'] as const) {
      for (const method of ['webos', 'tizen', 'escape'] as const) {
        const win = new EventTarget()
        const doc = Object.assign(new EventTarget(), {
          getElementById: () => ({ className: '' }),
        })
        const history: HistoryStub = {
          stack: ['before', '/tv'],
          index: 1,
          leftPage: false,
          pushState(_state: unknown, _unused: string) {
            this.stack = this.stack.slice(0, this.index + 1)
            this.stack.push('/tv#entry')
            this.index = this.stack.length - 1
          },
          back() {
            if (this.index === 0) return
            this.index -= 1
            if (this.stack[this.index] === 'before') {
              this.leftPage = true
              return
            }
            window.setTimeout(() => {
              if (!this.leftPage) win.dispatchEvent(new Event('popstate'))
            }, 0)
          },
        }
        vi.stubGlobal(
          'window',
          Object.assign(win, {
            history,
            setTimeout: globalThis.setTimeout.bind(globalThis),
            clearTimeout: globalThis.clearTimeout.bind(globalThis),
          }),
        )
        vi.stubGlobal('document', doc)

        let onScore: string | null = kind
        let continues = 0
        const dismiss = (): boolean => {
          if (onScore === null) return false
          continues += 1
          onScore = null
          sync()
          return true
        }
        const entry = createWideEntry(() => {
          dismiss()
        })
        const sync = (): void => {
          entry.follow(onScore !== null)
        }
        bindRemote({
          onAction(action) {
            if (action === 'back') return dismiss()
            return false
          },
          isSliding: () => false,
          onTouch: () => undefined,
          onNote: () => undefined,
        })
        sync()

        const sendKey = (code: number): Event => {
          const ev = Object.assign(new Event('keydown', { cancelable: true }), {
            keyCode: code,
            which: code,
            key: '',
            repeat: false,
          })
          doc.dispatchEvent(ev)
          doc.dispatchEvent(
            Object.assign(new Event('keyup', { cancelable: true }), {
              keyCode: code,
              which: code,
              key: '',
            }),
          )
          return ev
        }

        if (method === 'webos') {
          sendKey(461)
          history.back()
        } else if (method === 'tizen') {
          const ev = sendKey(KEY.backTizen)
          expect(ev.defaultPrevented).toBe(true)
        } else {
          const ev = sendKey(KEY.escape)
          expect(ev.defaultPrevented).toBe(true)
        }
        await vi.advanceTimersByTimeAsync(20)

        expect(history.leftPage, `${kind}/${method} must stay on /tv`).toBe(
          false,
        )
        expect(onScore, `${kind}/${method} must close card`).toBeNull()
        expect(continues, `${kind}/${method} must continue once`).toBe(1)

        // From the plain page afterwards, Back still leaves /tv.
        const plainTizen = sendKey(KEY.backTizen)
        expect(plainTizen.defaultPrevented).toBe(false)
        history.back()
        await vi.advanceTimersByTimeAsync(20)
        expect(history.leftPage, `${kind}/${method} plain back leaves`).toBe(
          true,
        )
      }
    }
  })
})
