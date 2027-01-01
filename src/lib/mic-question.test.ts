// The phone's question for the microphone: what it does to the app, and
// what comes of the answer. Every room is tried with it in
// apps/mercurypitch/src/shell/mic-question.test.tsx.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { appMoved, askForMic, BACK_IN_FRONT_MS, micQuestionStands, onMicAnswer, } from './mic-question'

let shown: 'visible' | 'hidden' = 'visible'
const page = (now: 'visible' | 'hidden'): void => {
  shown = now
  document.dispatchEvent(new Event('visibilitychange'))
}

const track = (readyState: 'live' | 'ended' = 'live') => ({ readyState })
const streamOf = (one: { readyState: string }): MediaStream =>
  ({ getAudioTracks: () => [one] }) as unknown as MediaStream
const refused = (error: unknown): boolean => error === 'no'

/** A question that waits for `answers`, one after another. */
function asking() {
  const waiting: {
    allow: (stream: MediaStream) => void
    fail: (error: unknown) => void
  }[] = []
  const open = vi.fn(
    async () =>
      new Promise<MediaStream>((resolve, reject) => {
        waiting.push({ allow: resolve, fail: reject })
      }),
  )
  return { open, waiting }
}

async function settle(): Promise<void> {
  for (let i = 0; i < 10; i++) await Promise.resolve()
}

beforeEach(() => {
  vi.useFakeTimers()
  shown = 'visible'
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => shown)
})
afterEach(() => {
  appMoved(true)
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('the answer', () => {
  it('is handed on at once with the app in front', async () => {
    const { open, waiting } = asking()
    const stream = streamOf(track())
    const got = askForMic(open, refused)
    expect(micQuestionStands()).toBe(true)
    waiting[0].allow(stream)
    await expect(got).resolves.toBe(stream)
    expect(micQuestionStands()).toBe(false)
  })

  it.each([
    ['the app is active again', () => appMoved(false), () => appMoved(true)],
    ['the page shows again', () => page('hidden'), () => page('visible')],
  ])('waits until %s', async (_name, goes, comes) => {
    const { open, waiting } = asking()
    const stream = streamOf(track())
    const done = vi.fn()
    void askForMic(open, refused).then(done)
    goes()
    waiting[0].allow(stream)
    await settle()
    expect(done).not.toHaveBeenCalled()
    expect(micQuestionStands()).toBe(true)
    comes()
    await settle()
    expect(done).toHaveBeenCalledWith(stream)
  })

  it('goes on under Control Center, which leaves the page showing', async () => {
    const { open, waiting } = asking()
    const back = vi.fn()
    const stop = onMicAnswer(back)
    const got = askForMic(open, refused)
    appMoved(false)
    waiting[0].allow(streamOf(track()))
    await settle()
    vi.advanceTimersByTime(BACK_IN_FRONT_MS)
    await got
    expect(back).toHaveBeenCalledExactlyOnceWith(true)
    stop()
  })

  it.each([
    ['who stays away', BACK_IN_FRONT_MS],
    // The page slept: its timers ran only as it woke, minutes later.
    ['who comes back much later', 300_000],
  ])('says that a singer is gone %s', async (_name, ms) => {
    const { open, waiting } = asking()
    const back = vi.fn()
    const stop = onMicAnswer(back)
    const got = askForMic(open, refused)
    page('hidden')
    waiting[0].allow(streamOf(track()))
    await settle()
    if (ms > BACK_IN_FRONT_MS) {
      vi.setSystemTime(Date.now() + ms)
      page('visible')
    } else vi.advanceTimersByTime(ms)
    await got
    expect(back).toHaveBeenCalledExactlyOnceWith(false)
    stop()
  })
})

describe('a microphone that the question spoiled', () => {
  it('is opened once more when its track ended behind the question', async () => {
    const { open, waiting } = asking()
    const got = askForMic(open, refused)
    appMoved(false)
    waiting[0].allow(streamOf(track('ended')))
    await settle()
    appMoved(true)
    await settle()
    expect(open).toHaveBeenCalledTimes(2)
    const second = streamOf(track())
    waiting[1].allow(second)
    await expect(got).resolves.toBe(second)
  })

  it('is opened once more when it would not open behind the question', async () => {
    const { open, waiting } = asking()
    const got = askForMic(open, refused)
    page('hidden')
    page('visible')
    waiting[0].fail('not in front')
    await settle()
    expect(open).toHaveBeenCalledTimes(2)
    waiting[1].fail('still not')
    await expect(got).rejects.toBe('still not')
    expect(open).toHaveBeenCalledTimes(2)
  })

  it('is not asked for again after "Don\'t allow"', async () => {
    const { open, waiting } = asking()
    const got = askForMic(open, refused)
    appMoved(false)
    appMoved(true)
    waiting[0].fail('no')
    await expect(got).rejects.toBe('no')
    expect(open).toHaveBeenCalledTimes(1)
  })

  it('is not opened twice where the app never left', async () => {
    const { open, waiting } = asking()
    const got = askForMic(open, refused)
    waiting[0].fail('busy')
    await expect(got).rejects.toBe('busy')
    expect(open).toHaveBeenCalledTimes(1)
  })
})

it('forgets that the app was away once no question stands', async () => {
  // Said before the question, as by a call: the tap is in the app.
  appMoved(false)
  const { open, waiting } = asking()
  const stream = streamOf(track())
  const got = askForMic(open, refused)
  waiting[0].allow(stream)
  await expect(got).resolves.toBe(stream)
})
