// ============================================================
// use-sung-start: a sung run waits for the microphone, and starts
// nothing without it
// ============================================================

import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SungStartHandle } from './use-sung-start'
import { useSungStart } from './use-sung-start'

/** The permission prompt, answered when the test says so. */
const prompt = {
  allow: (): void => undefined,
  refuse: (): void => undefined,
}
/** The drill's microphone. */
let open = false
const capture = {
  acquire: vi.fn(
    () =>
      new Promise<void>((resolve, reject) => {
        prompt.allow = () => {
          open = true
          resolve()
        }
        prompt.refuse = () =>
          reject(new DOMException('Permission denied', 'NotAllowedError'))
      }),
  ),
  release: vi.fn(() => {
    open = false
  }),
  held: () => open,
}
const run = vi.fn<(sung: boolean) => void>()

/** The singer's own choice. */
let choice: 'tap' | 'mic'
const sings = (): boolean => choice === 'mic'

let begin: SungStartHandle
let leave: () => void

beforeEach(() => {
  open = false
  choice = 'mic'
  capture.acquire.mockClear()
  capture.release.mockClear()
  run.mockReset()
  createRoot((dispose) => {
    begin = useSungStart(capture)
    leave = dispose
  })
})
afterEach(() => leave())

describe('useSungStart', () => {
  it('starts a tapped run inside the tap, and hands the microphone back', () => {
    open = true
    choice = 'tap'
    void begin.start(sings, run)

    expect(run.mock.calls).toEqual([[false]])
    expect(open).toBe(false)
    expect(capture.acquire).not.toHaveBeenCalled()
  })

  it('starts a sung run once the microphone is open, and says that it waits', async () => {
    const started = begin.start(sings, run)
    expect(begin.waiting()).toBe(true)
    expect(run).not.toHaveBeenCalled()

    prompt.allow()
    await started
    expect(run.mock.calls).toEqual([[true]])
    expect(begin.waiting()).toBe(false)
    expect(begin.refused()).toBe(false)
  })

  it('sings on inside the tap where the last run left the microphone open', () => {
    open = true
    void begin.start(sings, run)

    expect(run.mock.calls).toEqual([[true]])
    expect(capture.acquire).not.toHaveBeenCalled()
    expect(capture.release).not.toHaveBeenCalled()
  })

  it('starts nothing where the microphone is refused, and says so until the next start', async () => {
    const started = begin.start(sings, run)
    prompt.refuse()
    await started

    expect(run).not.toHaveBeenCalled()
    expect(begin.refused()).toBe(true)
    expect(begin.waiting()).toBe(false)
    // The device goes back: another room may ask for it.
    expect(capture.release).toHaveBeenCalledTimes(1)

    choice = 'tap'
    await begin.start(sings, run)
    expect(begin.refused()).toBe(false)
    expect(run.mock.calls).toEqual([[false]])
  })

  it('takes one start while the prompt is open', async () => {
    const first = begin.start(sings, run)
    await begin.start(sings, run)
    prompt.allow()
    await first

    expect(capture.acquire).toHaveBeenCalledTimes(1)
    expect(run).toHaveBeenCalledTimes(1)
  })

  it('starts a tapped run where the singer turned to tapping meanwhile', async () => {
    const started = begin.start(sings, run)
    choice = 'tap'
    prompt.allow()
    await started

    expect(run.mock.calls).toEqual([[false]])
    expect(open).toBe(false)
  })

  it('starts nothing once the drill is left, and hands the microphone back', async () => {
    const started = begin.start(sings, run)
    leave()
    prompt.allow()
    await started

    expect(run).not.toHaveBeenCalled()
    expect(open).toBe(false)
  })
})
