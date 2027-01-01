import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ClientMessage, PublicItem, PublicState } from '../src/protocol'
import type { Mp4Sound } from './mp4-sound'
import type { Backing, TvOriginal } from './tv-original'
import { createOriginal } from './tv-original'

/** A made-up voice of 60 seconds, 50 frames to each. It is decoded in pieces of
 * 8 seconds. */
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
  readMp4Sound: (file: ArrayBuffer) => {
    if (file.byteLength > 5) throw new Error('no moov')
    return VOICE
  },
}))
const voice = () => new Blob(['voice'])

/** What a line of pieces plays into. */
interface Gain {
  isConnected: boolean
}
interface Started {
  when: number
  offset: number
  lasts: number
  stopped: boolean
  into: Gain | null
  onended: (() => void) | null
  isOver: boolean
}

class FakeContext {
  static decodes = true
  /** How long that takes. */
  static decodeMs = 0
  static last: FakeContext | null = null
  state = 'running'
  currentTime = 0
  destination = {}
  readonly started: Started[] = []
  resume = vi.fn(async () => {
    this.state = 'running'
  })
  suspend = vi.fn(async () => {
    this.state = 'suspended'
  })
  close = vi.fn(async () => undefined)
  constructor() {
    FakeContext.last = this
  }
  createGain() {
    const set = vi.fn()
    const node = {
      isConnected: false,
      connect: () => {
        node.isConnected = true
      },
      disconnect: () => {
        node.isConnected = false
      },
      gain: {
        value: 0,
        setValueAtTime: set,
        linearRampToValueAtTime: set,
        setTargetAtTime: set,
        cancelScheduledValues: vi.fn(),
      },
    }
    return node
  }
  /** Time goes on, and what has played to its end says so. */
  pass(seconds: number): void {
    this.currentTime += seconds
    for (const each of this.started) {
      if (each.isOver || each.when + each.lasts > this.currentTime) continue
      each.isOver = true
      each.onended?.()
    }
  }
  createBufferSource() {
    const source = {
      when: 0,
      offset: 0,
      lasts: 0,
      stopped: false,
      into: null as Gain | null,
      onended: null as (() => void) | null,
      isOver: false,
      connect: (into: Gain) => {
        source.into = into
      },
      disconnect: vi.fn(),
      start: (when: number, offset: number, lasts: number) => {
        this.started.push(Object.assign(source, { when, offset, lasts }))
      },
      stop: () => {
        source.stopped = true
      },
    }
    return source
  }
  decodeAudioData(
    _bytes: ArrayBuffer,
    done: (buffer: { duration: number }) => void,
    failed: (error: Error) => void,
  ): void {
    if (!FakeContext.decodes) failed(new Error('no decoder'))
    else if (FakeContext.decodeMs === 0) done({ duration: 100 })
    else setTimeout(() => done({ duration: 100 }), FakeContext.decodeMs)
  }
}

const song = (id: string, kind = 'phone') =>
  ({ id, media: { kind, id } }) as unknown as PublicItem
const said = (on: boolean, level = 50, id?: string) =>
  ({
    original: { on, level, here: true, ...(id === undefined ? {} : { id }) },
  }) as unknown as PublicState

let sent: ClientMessage[]
let notes: string[]
let original: TvOriginal
/** The backing, which moves on with the clock. */
let backing: Backing & {
  at: number
  runs: boolean
  waits: boolean
  levels: number[]
}

/** The song goes on for so long, and the voice with it. */
async function run(ms: number, from: Blob | null = voice(), rate = 1) {
  for (let gone = 0; gone < ms; gone += 50) {
    if (backing.runs) backing.at += 0.05 * rate
    const { last } = FakeContext
    if (last !== null && last.state === 'running') last.pass(0.05)
    original.tick(from)
    await vi.advanceTimersByTimeAsync(50)
  }
}
const sounding = () => {
  const { last } = FakeContext
  return last === null
    ? []
    : last.started.filter(
        ({ when, lasts, stopped, into }) =>
          !stopped &&
          into?.isConnected === true &&
          when <= last.currentTime &&
          when + lasts > last.currentTime,
      )
}
/** How far the voice is behind the backing now, in seconds. A piece after the
 * first begins with the four frames its decoder needs. */
const behind = () => {
  const [now] = sounding()
  const { currentTime } = FakeContext.last!
  const inPiece = currentTime - now.when + now.offset
  const starts = Math.floor(backing.at / 8) * 8
  return backing.at - (starts + inPiece - (starts === 0 ? 0 : 0.08))
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('window', globalThis)
  vi.stubGlobal('AudioContext', FakeContext)
  FakeContext.decodes = true
  FakeContext.decodeMs = 0
  FakeContext.last = null
  sent = []
  notes = []
  original = createOriginal({
    send: (message) => sent.push(message),
    onChange: () => undefined,
    onNote: (line) => notes.push(line),
  })
  backing = {
    at: 0,
    runs: true,
    waits: false,
    levels: [],
    position: () => backing.at,
    isOn: () => true,
    isRunning: () => backing.runs,
    isWaiting: () => backing.waits,
    context: () => null,
    play: vi.fn(),
    setLevel: (level) => backing.levels.push(level),
  }
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('the original singer on the TV', () => {
  it('has a button once the voice is here, and no sound before a press', async () => {
    original.load(song('one'), backing)
    await run(500, null)
    expect(original.view()).toMatchObject({ here: false, on: false })
    expect(original.act('original')).toBe(false)
    await run(500)
    expect(original.view().here).toBe(true)
    expect(sent).toEqual([{ t: 'originalHere', itemId: 'one' }])
    // The TV's sound is left alone until somebody wants the voice.
    expect(FakeContext.last).toBeNull()
  })

  it('fetches an example song’s voice once the backing sounds', async () => {
    const fetched = vi.fn(async () => new Response('voice'))
    vi.stubGlobal('fetch', fetched)
    backing.runs = false
    original.load(song('one', 'example'), backing)
    await run(500, null)
    expect(fetched).not.toHaveBeenCalled()
    backing.runs = true
    await run(500, null)
    expect(fetched).toHaveBeenCalledTimes(1)
    expect(original.view().here).toBe(true)
  })

  it('goes on without it where it can’t be fetched', async () => {
    vi.stubGlobal('fetch', async () => new Response('', { status: 404 }))
    original.load(song('one', 'example'), backing)
    await run(500, null)
    expect(original.view().here).toBe(false)
    expect(notes).toEqual(['no original singer: Error: HTTP 404'])
  })

  it('has none for a sound it can’t read', async () => {
    original.load(song('one'), backing)
    await run(500, new Blob(['a WAV, say']))
    expect(original.view().here).toBe(false)
    expect(notes.join()).toContain('no original singer')
  })

  it('sings where the backing is, softer or louder, and off again', async () => {
    original.load(song('one'), backing)
    await run(3000)
    original.act('original')
    expect(sent[sent.length - 1]).toMatchObject({
      t: 'original',
      on: true,
      level: 50,
    })
    await run(1500)
    expect(sounding()).toHaveLength(1)
    expect(original.isHeard()).toBe(true)
    expect(Math.abs(behind())).toBeLessThan(0.02)
    // Over the seam to the next piece.
    await run(6000)
    expect(sounding()).toHaveLength(1)
    expect(Math.abs(behind())).toBeLessThan(0.02)

    original.act('level-90')
    await run(100)
    expect(backing.levels[backing.levels.length - 1]).toBeCloseTo(0.2)
    original.act('original')
    await run(1200)
    expect(sounding()).toHaveLength(0)
    expect(backing.levels[backing.levels.length - 1]).toBe(1)
    expect(original.isHeard()).toBe(false)
  })

  it('is back at once after a line without it, and leaves the TV’s sound running', async () => {
    original.load(song('one'), backing)
    await run(200)
    original.act('original')
    await run(5000)
    const context = FakeContext.last!
    const decoding = vi.spyOn(context, 'decodeAudioData')
    // From the first piece into the second, where nobody hears it.
    original.act('off')
    await run(4500)
    expect(sounding()).toHaveLength(0)
    decoding.mockClear()
    original.act('original')
    await run(100)
    expect(sounding()).toHaveLength(1)
    expect(Math.abs(behind())).toBeLessThan(0.02)
    expect(decoding).not.toHaveBeenCalled()
    expect(FakeContext.last).toBe(context)
    expect(context.suspend).not.toHaveBeenCalled()
  })

  it('leaves the TV’s sound alone at once where the song stands without it', async () => {
    original.load(song('one'), backing)
    await run(200)
    original.act('original')
    await run(1500)
    const context = FakeContext.last!
    original.act('off')
    await run(500)
    expect(context.suspend).not.toHaveBeenCalled()
    // Some TVs have one player, and the voice may have taken it.
    backing.position = () => 2.2
    await run(1500)
    expect(context.suspend).toHaveBeenCalledTimes(1)
    backing.position = () => backing.at
    await run(1000)
    expect(context.resume).not.toHaveBeenCalled()
    expect(sounding()).toHaveLength(0)
  })

  it('leaves it alone in a pause too, and comes back after it', async () => {
    original.load(song('one'), backing)
    await run(200)
    original.act('original')
    await run(1500)
    const context = FakeContext.last!
    original.act('off')
    await run(500)
    backing.runs = false
    await run(100)
    expect(context.suspend).toHaveBeenCalledTimes(1)
    backing.runs = true
    await run(500)
    expect(context.resume).not.toHaveBeenCalled()
    original.act('original')
    await run(1000)
    expect(sounding()).toHaveLength(1)
    expect(Math.abs(behind())).toBeLessThan(0.02)
  })

  it('gives the TV its sound back once nobody has wanted the voice for a while', async () => {
    original.load(song('one'), backing)
    await run(200)
    original.act('original')
    await run(1500)
    const context = FakeContext.last!
    original.act('original')
    await run(19_000)
    expect(context.suspend).not.toHaveBeenCalled()
    await run(2000)
    expect(context.suspend).toHaveBeenCalledTimes(1)
    const decoding = vi.spyOn(context, 'decodeAudioData')
    await run(20_000)
    expect(decoding).not.toHaveBeenCalled()
    expect(context.resume).not.toHaveBeenCalled()

    original.act('original')
    await run(1000)
    expect(sounding()).toHaveLength(1)
    expect(Math.abs(behind())).toBeLessThan(0.02)
  })

  it('is moved when the two clocks part, and never the backing', async () => {
    original.load(song('one'), backing)
    await run(200)
    original.act('original')
    await run(1500)
    // A player half a percent too fast would be 150 ms ahead after 30 seconds.
    for (let n = 0; n < 30; n += 1) {
      await run(1000, voice(), 1.005)
      expect(Math.abs(behind()), `after ${n + 1} s`).toBeLessThan(0.04)
    }
    expect(original.describe()).toMatch(/moved [1-9]/)
  })

  it('stands still with the backing, and goes on with it', async () => {
    original.load(song('one'), backing)
    await run(200)
    original.act('original')
    await run(1500)
    backing.runs = false
    await run(500)
    expect(sounding()).toHaveLength(0)
    backing.runs = true
    await run(1000)
    expect(sounding()).toHaveLength(1)
    expect(Math.abs(behind())).toBeLessThan(0.02)
  })

  it('gives way where the voice stops the backing, and stays away', async () => {
    original.load(song('one'), backing)
    await run(200)
    original.act('level-90')
    await run(1500)
    expect(backing.levels[backing.levels.length - 1]).toBeCloseTo(0.2)
    expect(original.isToBlame()).toBe(true)
    expect(original.view().here).toBe(false)
    expect(sent[sent.length - 1]).toEqual({ t: 'originalHere', itemId: '' })
    expect(backing.levels[backing.levels.length - 1]).toBe(1)
    original.stop()
    original.load(song('two'), backing)
    await run(1000)
    expect(original.view().here).toBe(false)
  })

  it('sees a backing that only stands still too, and starts it again', async () => {
    original.load(song('one'), backing)
    await run(200)
    original.act('original')
    await run(1500)
    backing.position = () => 1.7
    await run(4000)
    expect(notes.join()).toContain('the backing stood still')
    expect(backing.play).toHaveBeenCalled()
  })

  it('is heard again after a piece that was decoded too late', async () => {
    FakeContext.decodeMs = 900
    original.load(song('one'), backing)
    // The first piece ends at 8 seconds, and the next one isn't there by then.
    await run(6400)
    original.act('level-90')
    let isGap = false
    for (let n = 0; n < 30; n += 1) {
      await run(100)
      const softer = backing.levels[backing.levels.length - 1] < 1
      if (backing.at > 8 && sounding().length === 0) isGap = true
      // The backing is never soft for long beside a voice that isn't there.
      if (n > 0 && sounding().length === 0 && softer) await run(100)
      if (sounding().length === 0)
        expect(backing.levels[backing.levels.length - 1]).toBe(1)
    }
    expect(isGap).toBe(true)
    await run(1000)
    expect(sounding()).toHaveLength(1)
    expect(Math.abs(behind())).toBeLessThan(0.02)
    expect(backing.levels[backing.levels.length - 1]).toBeCloseTo(0.2)
  })

  it('leaves the backing at full after its own end', async () => {
    original.load(song('one'), backing)
    backing.at = 55
    await run(200)
    original.act('level-90')
    await run(2000)
    expect(backing.levels[backing.levels.length - 1]).toBeCloseTo(0.2)
    await run(5000)
    expect(backing.levels[backing.levels.length - 1]).toBe(1)
    expect(original.view().here).toBe(true)
  })

  it('comes back after a wait for the connection, and stays on this TV', async () => {
    vi.stubGlobal('fetch', async () => new Response('voice'))
    const wait = async (ms: number) => {
      backing.runs = false
      backing.waits = true
      await run(ms, null)
      backing.runs = true
      backing.waits = false
    }
    original.load(song('one', 'example'), backing)
    await run(200, null)
    original.act('original')
    await run(1500, null)
    await wait(3000)
    expect(backing.levels[backing.levels.length - 1]).toBe(1)
    expect(backing.play).toHaveBeenCalledTimes(1)
    await run(1500, null)
    expect(sounding()).toHaveLength(1)
    // The second time it's off for this song, and there for the next one.
    await wait(3000)
    expect(original.view().here).toBe(false)
    original.stop()
    backing.at = 0
    original.load(song('two', 'example'), backing)
    await run(1500, null)
    expect(original.view()).toMatchObject({ here: true, on: true })
    expect(sounding()).toHaveLength(1)
  })

  it('isn’t to blame for a pause later in the song', async () => {
    original.load(song('one'), backing)
    await run(200)
    original.act('original')
    await run(9000)
    expect(original.isToBlame()).toBe(false)
  })

  it('leaves the backing alone when the page can’t decode', async () => {
    FakeContext.decodes = false
    original.load(song('one'), backing)
    await run(200)
    original.act('original')
    await run(500)
    expect(original.view().here).toBe(false)
    expect(notes.join()).toContain('no decoder')
    expect(backing.levels.every((level) => level === 1)).toBe(true)
  })

  it('starts the next song as the last one was', async () => {
    original.load(song('one'), backing)
    original.follow(said(true, 30))
    original.stop()
    backing.at = 0
    original.load(song('two'), backing)
    await run(1500)
    expect(sent[sent.length - 1]).toEqual({ t: 'originalHere', itemId: 'two' })
    expect(original.view()).toMatchObject({ on: true, level: 30 })
    expect(sounding()).toHaveLength(1)
  })

  it('keeps a press until the room has it, against an older word', async () => {
    original.load(song('one'), backing)
    await run(200)
    original.act('original')
    original.follow(said(false))
    expect(original.view().on).toBe(true)
    original.follow(said(true))
    original.follow(said(false))
    expect(original.view().on).toBe(false)
  })

  it('closes the slider five seconds after the last press, and reopens on press', async () => {
    let changes = 0
    original = createOriginal({
      send: (message) => sent.push(message),
      onChange: () => {
        changes += 1
      },
      onNote: (line) => notes.push(line),
    })
    original.load(song('one'), backing)
    await run(200)
    // Pressing the button while off turns it on and opens the slider.
    original.act('original')
    expect(original.view()).toMatchObject({
      on: true,
      level: 50,
      hasArrows: true,
    })
    await run(4100)
    // Still open after 4.1 s; clicking a level resets the 5 s timer.
    expect(original.view()).toMatchObject({ on: true, hasArrows: true })
    original.act('level-70')
    await run(4100)
    expect(original.view()).toMatchObject({
      on: true,
      level: 70,
      hasArrows: true,
    })
    const beforeClose = changes
    await run(1000)
    expect(original.view()).toMatchObject({
      on: true,
      level: 70,
      hasArrows: false,
    })
    expect(changes).toBeGreaterThan(beforeClose)

    // While closed and on, pressing the button opens the slider again.
    const sentBefore = sent.length
    original.act('original')
    expect(original.view()).toMatchObject({
      on: true,
      level: 70,
      hasArrows: true,
    })
    expect(sent.length).toBe(sentBefore)

    // Pressing it while open turns the singer off.
    original.act('original')
    expect(original.view()).toMatchObject({ on: false, hasArrows: false })
  })

  it('gives a remote’s arrows the slider only while it is open', async () => {
    original.load(song('one'), backing)
    await run(200)
    original.act('slide')
    expect(original.view()).toMatchObject({ on: true, hasArrows: true })
    original.act('louder')
    original.act('louder')
    original.act('softer')
    expect(original.view().level).toBe(60)
    for (let n = 0; n < 9; n += 1) original.act('louder')
    expect(original.view().level).toBe(90)
    await run(4900)
    expect(original.view()).toMatchObject({ on: true, hasArrows: true })
    await run(200)
    expect(original.view()).toMatchObject({
      on: true,
      level: 90,
      hasArrows: false,
    })
    original.act('slide')
    expect(original.view()).toMatchObject({ on: true, hasArrows: true })
    original.act('leave')
    expect(original.view()).toMatchObject({ on: true, hasArrows: false })
    original.act('slide')
    original.act('original')
    expect(original.view()).toMatchObject({ on: false, hasArrows: false })
  })

  it('has Off left of 10, keeps on leave, and restores prior setting on cancel', async () => {
    original.load(song('one'), backing)
    await run(200)
    // Starts off at level 50. Left opens and turns on at 50.
    original.act('slide')
    expect(original.view()).toMatchObject({
      on: true,
      level: 50,
      hasArrows: true,
    })
    original.act('louder')
    expect(original.view()).toMatchObject({ on: true, level: 60 })
    // Back restores what was there before opening (off at 50) and closes.
    original.act('cancel')
    expect(original.view()).toMatchObject({
      on: false,
      level: 50,
      hasArrows: false,
    })
    expect(sent[sent.length - 1]).toMatchObject({
      t: 'original',
      on: false,
      level: 50,
    })

    // Open again, move to 60 and keep with OK ('leave').
    original.act('slide')
    original.act('louder')
    original.act('leave')
    expect(original.view()).toMatchObject({
      on: true,
      level: 60,
      hasArrows: false,
    })

    // Open at 60, step Left all the way down to 10, then one more Left -> Off.
    original.act('slide')
    for (let n = 0; n < 5; n += 1) original.act('softer')
    expect(original.view()).toMatchObject({
      on: true,
      level: 10,
      hasArrows: true,
    })
    original.act('softer')
    expect(original.view()).toMatchObject({ on: false, hasArrows: true })
    // Server echoing our own Off stop must not close the slider.
    original.follow(said(false, original.view().level))
    expect(original.view()).toMatchObject({ on: false, hasArrows: true })
    // Right from Off returns to 10.
    original.act('louder')
    expect(original.view()).toMatchObject({
      on: true,
      level: 10,
      hasArrows: true,
    })
    // Back from here puts back on@60 from before the slider opened.
    original.act('cancel')
    expect(original.view()).toMatchObject({
      on: true,
      level: 60,
      hasArrows: false,
    })

    // Step to Off and keep with OK; later Left reopens at last kept level (60).
    original.act('slide')
    for (let n = 0; n < 6; n += 1) original.act('softer')
    expect(original.view()).toMatchObject({ on: false, hasArrows: true })
    original.act('leave')
    expect(original.view()).toMatchObject({ on: false, hasArrows: false })
    original.act('slide')
    expect(original.view()).toMatchObject({
      on: true,
      level: 60,
      hasArrows: true,
    })

    // Clicking Off works too, keeping the slider open until closed or timed out.
    original.act('off')
    expect(original.view()).toMatchObject({ on: false, hasArrows: true })
    await run(5100)
    expect(original.view()).toMatchObject({ on: false, hasArrows: false })
  })

  it('coalesces rapid arrow steps and flushes the final setting on close', async () => {
    original.load(song('one'), backing)
    await run(200)
    original.act('slide')
    sent.length = 0
    for (let n = 0; n < 4; n += 1) original.act('louder')
    expect(original.view().level).toBe(90)
    // Only the first step went out immediately; the rest wait or flush on OK.
    expect(sent).toEqual([
      expect.objectContaining({ t: 'original', on: true, level: 60 }),
    ])
    original.act('leave')
    expect(sent).toEqual([
      expect.objectContaining({ t: 'original', on: true, level: 60 }),
      expect.objectContaining({ t: 'original', on: true, level: 90 }),
    ])
  })

  it('never opens the slider for a change from the host’s phone', async () => {
    original.load(song('one'), backing)
    await run(200)
    original.follow(said(true, 70))
    expect(original.view()).toMatchObject({
      on: true,
      level: 70,
      hasArrows: false,
    })
    original.follow(said(true, 30))
    expect(original.view()).toMatchObject({
      on: true,
      level: 30,
      hasArrows: false,
    })
    // Turning it off from the phone closes an open slider, and turning it back
    // on from the phone leaves it closed.
    original.act('slide')
    expect(original.view().hasArrows).toBe(true)
    original.follow(said(false, 30))
    expect(original.view()).toMatchObject({ on: false, hasArrows: false })
    original.follow(said(true, 30))
    expect(original.view()).toMatchObject({ on: true, hasArrows: false })
  })

  it('returns to a guest’s phone slider change on Back instead of overriding it', async () => {
    original.load(song('one'), backing)
    await run(200)
    // Started off at 50; TV opens slider (on at 50), room echoes, guest moves to 80.
    original.act('slide')
    original.follow(said(true, 50))
    original.follow(said(true, 80))
    expect(original.view()).toMatchObject({
      on: true,
      level: 80,
      hasArrows: true,
    })
    // Back immediately keeps the guest's 80 (does not revert to off@50).
    original.act('cancel')
    expect(original.view()).toMatchObject({
      on: true,
      level: 80,
      hasArrows: false,
    })

    // Reopen at 80, TV steps down, room echoes, guest moves to 40 within cooldown,
    // TV steps to 60, then presses Back -> returns to guest's 40.
    original.act('slide')
    original.act('softer') // 70
    original.follow(said(true, 70))
    await run(100)
    original.follow(said(true, 40))
    expect(original.view()).toMatchObject({
      on: true,
      level: 40,
      hasArrows: true,
    })
    original.act('louder') // 50
    original.act('louder') // 60
    original.act('cancel')
    expect(original.view()).toMatchObject({
      on: true,
      level: 40,
      hasArrows: false,
    })
  })

  it('tracks TV sends by id across repeated broadcasts, quick cancel, offline presses, reconnect, guest races, and old rooms', async () => {
    original.load(song('one'), backing)
    await run(200)
    const lastId = (): string => {
      const msg = [...sent].reverse().find((m) => m.t === 'original') as
        | { t: 'original'; id?: string }
        | undefined
      return msg?.id ?? ''
    }

    // 1. Second broadcast carrying 60 during 350 ms cooldown while 70 waits -> 70 still sent.
    original.follow(said(true, 50, 'prev0'))
    original.act('slide')
    sent.length = 0
    original.act('louder') // 60 sent with id1
    const id1 = lastId()
    expect(id1).toMatch(/^[a-zA-Z0-9]{1,16}$/)
    await run(50)
    original.act('louder') // 70 queued
    original.follow(said(true, 60, id1)) // 1st echo of 60
    original.follow(said(true, 60, id1)) // 2nd broadcast (e.g. cheer) still at 60
    await run(400) // cooldown flushes 70 with id2
    const id2 = lastId()
    expect(id2).not.toBe(id1)
    expect(original.view()).toMatchObject({ on: true, level: 70 })
    original.follow(said(true, 70, id2))
    original.act('leave')

    // 2. off@50 -> on@50 -> cancel off@50: pre-edit off@50 then late own echo on@50 stays off.
    original.follow(said(false, 50, id2))
    original.act('slide') // on@50 sent with idOn
    const idOn = lastId()
    await run(40)
    original.act('cancel') // off@50 sent with idOff
    const idOff = lastId()
    expect(idOff).not.toBe(idOn)
    original.follow(said(false, 50, id2)) // pre-edit broadcast
    original.follow(said(true, 50, idOn)) // TV's own late echo of on@50
    expect(original.view()).toMatchObject({ on: false, level: 50 })
    original.follow(said(false, 50, idOff))
    expect(original.view()).toMatchObject({ on: false, level: 50 })

    // 3. Guest change before TV's press is ignored; guest change after TV's press wins and drops queued step.
    original.follow(said(true, 50, idOff))
    original.act('slide')
    sent.length = 0
    original.act('louder') // 60 sent (idBefore)
    const idBefore = lastId()
    original.act('louder') // 70 queued
    // Guest changed to 30 BEFORE TV's 60 reached room (carries older idOff) -> ignored.
    original.follow(said(true, 30, idOff))
    expect(original.view()).toMatchObject({ on: true, level: 70 })
    // Guest changed to 30 AFTER TV's 60 reached room (carries idBefore) -> wins, drops queued 70.
    original.follow(said(true, 30, idBefore))
    expect(original.view()).toMatchObject({
      on: true,
      level: 30,
      hasArrows: true,
    })
    await run(500)
    expect(sent.filter((m) => m.t === 'original')).toHaveLength(1)
    // Back now returns to guest's 30.
    original.act('cancel')
    expect(original.view()).toMatchObject({
      on: true,
      level: 30,
      hasArrows: false,
    })

    // 4. 500 presses offline, then reconnect (tellAgain) forgets id and takes room state.
    for (let i = 0; i < 500; i += 1) {
      original.act(i % 2 === 0 ? 'level-60' : 'level-70')
    }
    original.tellAgain()
    original.follow(said(true, 40, 'room99'))
    expect(original.view()).toMatchObject({ on: true, level: 40 })

    // 5. Line drops with something unsent in cooldown -> reconnect drops queued step and takes room state.
    original.act('slide')
    sent.length = 0
    original.act('louder') // 50 sent
    original.act('louder') // 60 queued in cooldown
    original.tellAgain()
    original.follow(said(true, 40, 'room99'))
    await run(500)
    expect(original.view()).toMatchObject({ on: true, level: 40 })
    expect(sent.filter((m) => m.t === 'original')).toHaveLength(1)
  })

  it('falls back to main’s window against an older room that sends no id', async () => {
    original.load(song('one'), backing)
    await run(200)
    original.act('original') // on@50
    original.follow(said(false, 50)) // stale without id -> ignored within ASKED_MS
    expect(original.view().on).toBe(true)
    await run(2100) // past ASKED_MS -> takes room state
    original.follow(said(false, 50))
    expect(original.view().on).toBe(false)
  })
})
