// ============================================================
// Where a song may be separated on the device, and that every way asks
// ============================================================

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { actAsIphone } from '@/tests/helpers/iphone-navigator'

const made = vi.hoisted(() => vi.fn())
vi.mock('./vocal-separator', () => ({
  VocalSeparator: class {
    status = 'idle'
    constructor() {
      made()
    }
    initialize = (): Promise<void> => Promise.reject(new Error('not here'))
    destroy = (): void => {}
  },
}))

import { getUvrProcessingMode, setUvrProcessingMode, uvrProcessingMode, uvrProcessingModeKnown, } from '@/stores/uvr-store'
import { splitsHere } from './splits-here'
import { offlineCloudSeparationMessage, withBrowserModeFallbackHint, } from './uvr-api'
import { preInitModel, runUvrPipeline } from './uvr-processing-pipeline'

let leave: () => void = () => {}
afterEach(() => {
  leave()
  leave = () => {}
  sessionStorage.clear()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
  made.mockClear()
})

describe('splitsHere', () => {
  it('says yes on a computer', () => {
    expect(splitsHere()).toBe(true)
  })

  it('says no on an iPhone, and on an iPad that calls itself a Mac', () => {
    leave = actAsIphone()
    expect(splitsHere()).toBe(false)
    leave()
    leave = actAsIpad()
    expect(splitsHere()).toBe(false)
  })

  it('says yes for ?split=here, until the tab is closed', () => {
    leave = actAsIphone()
    window.history.replaceState(null, '', '/karaoke-night?split=here')
    expect(splitsHere()).toBe(true)
    window.history.replaceState(null, '', '/#/karaoke')
    expect(splitsHere()).toBe(true)
    sessionStorage.clear()
    expect(splitsHere()).toBe(false)
  })
})

describe('on an iPhone', () => {
  it('sends a song to our servers, whatever another device saved', () => {
    localStorage.setItem('pitchperfect_uvr-processing-mode', 'local')
    leave = actAsIphone()
    expect(uvrProcessingMode()).toBe('server')
    expect(getUvrProcessingMode()).toBe('server')
    expect(uvrProcessingModeKnown()).toBe(true)
  })

  it('leaves the choice saved for the other devices alone', () => {
    leave = actAsIphone()
    setUvrProcessingMode('local')
    expect(localStorage.getItem('pitchperfect_uvr-processing-mode')).toBeNull()
  })

  it('never makes a separator, also for a caller that asks for one', async () => {
    leave = actAsIphone()
    const why = /more memory than an iPhone/u
    await expect(preInitModel()).rejects.toThrow(why)
    await expect(
      runUvrPipeline(new File(['x'], 'song.mp3'), 'one', 'local', {
        onProgress: () => {},
        onComplete: () => {},
        onError: () => {},
      }),
    ).rejects.toThrow(why)
    expect(made).not.toHaveBeenCalled()
  })

  it('never names the browser mode as the way out', () => {
    leave = actAsIphone()
    expect(offlineCloudSeparationMessage()).not.toMatch(/Browser mode/u)
    expect(
      withBrowserModeFallbackHint(
        'Server processing is not available right now. Use Browser mode instead.',
      ),
    ).toBe('Server processing is not available right now.')
  })
})

it('makes a separator as before on a computer', async () => {
  await expect(preInitModel()).rejects.toThrow('not here')
  expect(made).toHaveBeenCalledOnce()
})

it('has one place that makes a separator, and it asks', () => {
  const makers: string[] = []
  const look = (folder: string): void => {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const path = join(folder, entry.name)
      if (entry.isDirectory()) look(path)
      else if (
        /\.tsx?$/u.test(entry.name) &&
        !/\.test\.tsx?$/u.test(entry.name) &&
        /new VocalSeparator\(|vocal-separator\.worker/u.test(
          readFileSync(path, 'utf8').replace(/^\s*(\/\/|\*).*$/gmu, ''),
        )
      )
        makers.push(path)
    }
  }
  look('src')
  expect(makers.sort()).toEqual([
    'src/lib/uvr-processing-pipeline.ts',
    'src/lib/vocal-separator.ts',
  ])
})
