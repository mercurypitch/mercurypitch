// ============================================================
// What the phone says its language is
// ============================================================
//
// The device plugin natively, the web view's navigator elsewhere. Both are
// fakes here: whether the plugin reports the phone's language inside a web
// view that declares English alone is a check on a real phone.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const platform = vi.hoisted(() => ({
  native: true,
  tag: (): Promise<{ value: string }> => Promise.resolve({ value: 'es-ES' }),
}))

vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => platform.native },
}))
vi.mock('@capacitor/device', () => ({
  Device: { getLanguageTag: () => platform.tag() },
}))

import { deviceLanguageTags, nativeLanguageTag, webViewLanguages, } from './device-language'

beforeEach(() => {
  platform.native = true
  platform.tag = () => Promise.resolve({ value: 'es-ES' })
  vi.stubGlobal('navigator', { language: 'en-US', languages: ['en-US', 'fr'] })
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("the device's languages", () => {
  it("are the plugin's language tag on a phone", async () => {
    await expect(deviceLanguageTags()).resolves.toEqual(['es-ES'])
  })

  it("are the web view's own on the web", async () => {
    platform.native = false

    await expect(deviceLanguageTags()).resolves.toEqual(['en-US', 'fr'])
  })

  it("fall back to the web view's, and say so once, when the plugin fails", async () => {
    platform.tag = () => Promise.reject(new Error('not implemented'))
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)

    await expect(deviceLanguageTags()).resolves.toEqual(['en-US', 'fr'])
    expect(warn).toHaveBeenCalledTimes(1)
  })
})

describe('what the Developer screen prints', () => {
  it("is the plugin's tag on a phone, and nothing on the web", async () => {
    const onPhone = await nativeLanguageTag()
    platform.native = false

    expect(onPhone).toBe('es-ES')
    await expect(nativeLanguageTag()).resolves.toBeNull()
  })

  it("is the web view's list, or its one language where it has no list", () => {
    const list = webViewLanguages()
    vi.stubGlobal('navigator', { language: 'hr-HR', languages: [] })

    expect(list).toEqual(['en-US', 'fr'])
    expect(webViewLanguages()).toEqual(['hr-HR'])
  })
})
