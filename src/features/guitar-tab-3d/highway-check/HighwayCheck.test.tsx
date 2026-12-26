// The frame-rate screen: a start, three runs, numbers to copy.
import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Run from './highway-run'
import type { HighwayRunOptions, HighwayRunResult } from './highway-run'

const runs = vi.hoisted(() => ({
  asked: [] as string[],
  play: null as null | ((options: unknown) => Promise<unknown>),
}))

const awake = vi.hoisted(() => [] as boolean[])

vi.mock('@/components/room-kit/screen-awake', () => ({
  createScreenAwake: () => ({ set: (on: boolean) => void awake.push(on) }),
}))
vi.mock('./highway-run', async (importOriginal) => ({
  ...(await importOriginal<typeof Run>()),
  emptyFrames: () =>
    Promise.resolve(Array.from({ length: 60 }, (_, index) => (index * 50) / 3)),
  runHighway: (options: HighwayRunOptions) => {
    runs.asked.push(options.settings.id)
    return runs.play?.(options)
  },
}))

import { HighwayCheck } from './HighwayCheck'

const played = (options: unknown): Promise<HighwayRunResult> => {
  const { settings } = options as HighwayRunOptions
  const fps = { full: 41.26, reduced: 59.97, today: 30.01 }[settings.id]
  return Promise.resolve({
    settings,
    reading: {
      frames: Math.round(fps * 10),
      seconds: 10,
      fps,
      slowestSecond: Math.floor(fps),
      late: 0,
      drawTypical: 3,
      drawSlow: 6,
    },
    scale: 2,
    drainMs: 1,
  })
}

const turn = (width: number, height: number): void => {
  vi.stubGlobal('innerWidth', width)
  vi.stubGlobal('innerHeight', height)
}

const press = (name: string | RegExp): void => {
  fireEvent.click(screen.getByRole('button', { name }))
}

beforeEach(() => {
  runs.asked = []
  awake.length = 0
  runs.play = played
  turn(393, 852)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('the frame-rate screen', () => {
  it('plays the three runs in order and shows what each came to', async () => {
    render(() => <HighwayCheck />)
    press(/^Start/u)

    await waitFor(() => screen.getByTestId('highway-fps-today'))
    expect(runs.asked).toEqual(['full', 'reduced', 'today'])
    expect(screen.getByTestId('highway-fps-full').textContent).toBe('41.3')
    expect(screen.getByTestId('highway-fps-reduced').textContent).toBe('60.0')
    expect(screen.getByTestId('highway-fps-today').textContent).toBe('30.0')
  })

  it('keeps the screen on for the runs, and no longer', async () => {
    render(() => <HighwayCheck />)
    expect(awake).toEqual([])
    press(/^Start/u)
    expect(awake).toEqual([true])

    await waitFor(() => screen.getByTestId('highway-fps-today'))
    expect(awake).toEqual([true, false])
  })

  it('copies the report it shows', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    vi.stubGlobal('navigator', {
      ...navigator,
      userAgent: 'a phone',
      clipboard: { writeText },
    })
    render(() => <HighwayCheck />)
    press(/^Start/u)
    await waitFor(() => screen.getByTestId('highway-check-report'))
    press('Copy the numbers')

    await waitFor(() => screen.getByRole('button', { name: 'Copied' }))
    expect(writeText).toHaveBeenCalledWith(
      screen.getByTestId('highway-check-report').textContent,
    )
  })

  it('selects the report where the clipboard is refused', async () => {
    vi.stubGlobal('navigator', {
      ...navigator,
      userAgent: 'a phone',
      clipboard: { writeText: () => Promise.reject(new Error('refused')) },
    })
    render(() => <HighwayCheck />)
    press(/^Start/u)
    const report = await waitFor(() =>
      screen.getByTestId('highway-check-report'),
    )
    press('Copy the numbers')

    await waitFor(() =>
      expect(window.getSelection()?.toString()).toBe(report.textContent),
    )
  })

  it('can be started again after a run that broke', async () => {
    const thrown = new Error('no canvas')
    const seen: unknown[] = []
    const note = (reason: unknown): void => void seen.push(reason)
    process.on('unhandledRejection', note)
    runs.play = () => Promise.reject(thrown)
    render(() => <HighwayCheck />)
    press(/^Start/u)

    await waitFor(() => screen.getByText(/^Stopped before the end/u))
    expect(awake).toEqual([true, false])
    // Still an error like any other, for whoever listens for them.
    await waitFor(() => expect(seen).toEqual([thrown]))
    process.off('unhandledRejection', note)

    runs.play = played
    press(/^Start/u)
    await waitFor(() => screen.getByTestId('highway-fps-today'))
  })

  it('gives no reading of a run that was stopped', async () => {
    runs.play = (options) =>
      new Promise((resolve) => {
        ;(options as HighwayRunOptions).signal?.addEventListener('abort', () =>
          resolve(null),
        )
      })
    render(() => <HighwayCheck />)
    press(/^Start/u)
    await waitFor(() => expect(runs.asked).toEqual(['full']))
    press('Stop')

    await waitFor(() => screen.getByText(/^Stopped before the end/u))
    expect(awake).toEqual([true, false])
    expect(runs.asked).toEqual(['full'])
    expect(screen.queryByTestId('highway-check-report')).toBeNull()
  })

  it('asks for the phone to be held upright only while it is sideways', () => {
    turn(852, 393)
    render(() => <HighwayCheck />)
    expect(screen.getByTestId('highway-check-sideways')).toBeTruthy()

    turn(393, 852)
    fireEvent(window, new Event('resize'))
    expect(screen.queryByTestId('highway-check-sideways')).toBeNull()
  })

  it('has a way out only where its host gives one', () => {
    const onClose = vi.fn()
    render(() => <HighwayCheck />)
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull()
    cleanup()

    render(() => <HighwayCheck onClose={onClose} />)
    press('Close')
    expect(onClose).toHaveBeenCalledOnce()
  })
})
