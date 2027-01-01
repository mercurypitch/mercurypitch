// ============================================================
// Audio memory budget tests — device classing and the native override seam
// ============================================================

import { afterEach, describe, expect, it, vi } from 'vitest'
import { audioMemoryBudget, decodedAudioBudgetBytes, encodedAudioBudgetBytes, nativeDeviceMemoryGb, setNativeDeviceMemoryGb, } from './audio-memory-budget'

const MIB = 1024 * 1024
const GIB = 1024 * MIB

afterEach(() => {
  setNativeDeviceMemoryGb(null)
  vi.unstubAllGlobals()
})

describe('audioMemoryBudget', () => {
  it('gives a reported-mobile device the conservative ceiling', () => {
    const budget = audioMemoryBudget({ mobile: true, deviceMemoryGb: 4 })

    expect(budget.deviceClass).toBe('mobile')
    expect(budget.encodedBytes).toBe(256 * MIB)
    expect(budget.decodedBytes).toBe(384 * MIB)
  })

  it('drops a low-memory phone further still', () => {
    const budget = audioMemoryBudget({ mobile: true, deviceMemoryGb: 2 })

    expect(budget.encodedBytes).toBe(128 * MIB)
    expect(budget.decodedBytes).toBe(192 * MIB)
  })

  it('trusts an explicit desktop claim over a narrow viewport', () => {
    // A desktop browser in a small window is still a desktop.
    const budget = audioMemoryBudget({ mobile: false, matchesPhone: true })

    expect(budget.deviceClass).toBe('desktop')
    expect(budget.encodedBytes).toBe(2 * GIB)
  })

  it('falls back to the window when the platform will not say', () => {
    expect(audioMemoryBudget({ matchesPhone: true }).deviceClass).toBe('mobile')
    expect(audioMemoryBudget({ matchesPhone: false }).deviceClass).toBe(
      'desktop',
    )
  })

  // Safari and Firefox say neither `mobile` nor how much memory there is, so
  // the window answers. jsdom has no matchMedia, so a small one stands in.
  it.each([
    ['a phone upright', 390, 844, true, 'mobile'],
    ['a phone on its side', 844, 390, true, 'mobile'],
    ['a large phone on its side', 932, 430, true, 'mobile'],
    ['a tablet', 1180, 820, true, 'desktop'],
    ['a laptop with a touchscreen', 1366, 768, true, 'desktop'],
    ['a low window on a PC', 1440, 480, false, 'desktop'],
  ] as const)(
    'takes %s (%ix%i) by its window',
    (_, width, height, touch, is) => {
      const feature = (text: string): boolean => {
        const [name, value] = text.replace(/[()]/gu, '').split(':')
        const px = Number.parseInt(value ?? '', 10)
        if (name.trim() === 'max-width') return width <= px
        if (name.trim() === 'max-height') return height <= px
        if (name.trim() === 'pointer') return value.trim() === 'coarse' && touch
        if (name.trim() === 'orientation')
          return value.trim() === (width > height ? 'landscape' : 'portrait')
        throw new Error(`not a feature this stand-in knows: ${text}`)
      }
      vi.stubGlobal('matchMedia', (query: string) => ({
        matches: query
          .split(',')
          .some((part) => part.trim().split(' and ').every(feature)),
      }))

      expect(audioMemoryBudget().deviceClass).toBe(is)
    },
  )

  it('gives a desktop the generous ceiling when memory is unreported', () => {
    const budget = audioMemoryBudget({
      mobile: false,
      deviceMemoryGb: undefined,
    })

    expect(budget.reportedMemoryGb).toBeNull()
    expect(budget.encodedBytes).toBe(2 * GIB)
    expect(budget.decodedBytes).toBe(4 * GIB)
  })

  it('treats the spec-capped 8 the same as any larger machine', () => {
    // navigator.deviceMemory clamps to 8, so a 64 GB workstation and an 8 GB
    // laptop are indistinguishable here. Both get the generous tier.
    expect(
      audioMemoryBudget({ mobile: false, deviceMemoryGb: 8 }),
    ).toMatchObject({ encodedBytes: 2 * GIB, decodedBytes: 4 * GIB })
  })

  it('scales a genuinely small desktop down', () => {
    expect(
      audioMemoryBudget({ mobile: false, deviceMemoryGb: 4 }),
    ).toMatchObject({ encodedBytes: 1 * GIB, decodedBytes: 2 * GIB })
    expect(
      audioMemoryBudget({ mobile: false, deviceMemoryGb: 2 }),
    ).toMatchObject({ encodedBytes: 384 * MIB, decodedBytes: 512 * MIB })
  })
})

describe('setNativeDeviceMemoryGb', () => {
  it('lets a native shell report the real figure the browser hides', () => {
    setNativeDeviceMemoryGb(64)
    const budget = audioMemoryBudget({ mobile: false })

    expect(nativeDeviceMemoryGb()).toBe(64)
    expect(budget.reportedMemoryGb).toBe(64)
    expect(budget.fromNativeReport).toBe(true)
    expect(budget.encodedBytes).toBe(2 * GIB)
  })

  it('lets a native shell report a small phone the browser flatters', () => {
    setNativeDeviceMemoryGb(2)
    const budget = audioMemoryBudget({ mobile: true })

    expect(budget.decodedBytes).toBe(192 * MIB)
  })

  it('ignores a nonsense figure and clears on null', () => {
    setNativeDeviceMemoryGb(Number.NaN)
    expect(nativeDeviceMemoryGb()).toBeNull()

    setNativeDeviceMemoryGb(16)
    setNativeDeviceMemoryGb(null)
    expect(nativeDeviceMemoryGb()).toBeNull()
    expect(audioMemoryBudget({ mobile: false }).fromNativeReport).toBe(false)
  })
})

describe('budget accessors', () => {
  it('read the same numbers the profile reports', () => {
    const budget = audioMemoryBudget()

    expect(encodedAudioBudgetBytes()).toBe(budget.encodedBytes)
    expect(decodedAudioBudgetBytes()).toBe(budget.decodedBytes)
  })
})
