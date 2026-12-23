// ============================================================
// About: the app's own, without the web's rows
// ============================================================
//
// S6 step 9 (8b). The mark, the version and build, the two policies, the web
// page for deleting an account and a way to write, then the privacy line. The
// web's GitHub link, the third-party badge and the pills for rooms the app
// does not have stay on the web. A test build says that it is one, and which
// server it talks to; the store's build says its version and nothing more.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CONTACT_FORM_URL } from '@/lib/contact-links'
import { DELETE_ACCOUNT_URL, PRIVACY_URL, TERMS_URL } from '@/lib/legal-links'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { pushed, resetRunShell } from '../run-shell-store'
import { AboutScreen } from './AboutScreen'
import type * as DeviceFactsModule from './device-facts'
import { loadDeviceFacts } from './device-facts'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  API_BASE_URL: 'https://api-dev.mercurypitch.com',
}))
vi.mock('./device-facts', async (importOriginal) => ({
  ...(await importOriginal<typeof DeviceFactsModule>()),
  loadDeviceFacts: vi.fn(),
}))

let view: RenderedShell | null = null

function link(id: string): HTMLAnchorElement | null {
  return document.querySelector<HTMLAnchorElement>(
    `[data-settings-row="${id}"]`,
  )
}

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

const IPHONE = {
  model: 'iPhone17,3',
  system: 'iOS 26.0',
  version: '0.6.0 (380)',
}

beforeEach(() => {
  vi.mocked(loadDeviceFacts).mockResolvedValue(IPHONE)
})

afterEach(() => {
  view?.unmount()
  view = null
  vi.unstubAllEnvs()
})

describe('About', () => {
  it('names the app with its version and build (8b)', async () => {
    view = renderShell(() => <AboutScreen />)
    await settle()

    expect(view.container.textContent).toContain('MercuryPitch')
    expect(view.container.textContent).toContain('Version 0.6.0 (380)')
  })

  it('says under the version that a test build is one, and on which server', async () => {
    view = renderShell(() => <AboutScreen />)
    await settle()
    const said = view.container.querySelector(
      '[data-testid="about-test-build"]',
    )

    expect(said?.textContent).toBe('Test build, dev server')
    expect(said?.previousElementSibling?.className).toBe('mp-about__version')
  })

  it('says the version alone in the store build', async () => {
    vi.stubEnv('VITE_PORTABLE_CONSOLE', 'false')
    vi.resetModules()
    const facts = await import('./device-facts')
    vi.mocked(facts.loadDeviceFacts).mockResolvedValue(IPHONE)
    const { AboutScreen: StoreAbout } = await import('./AboutScreen')
    view = renderShell(() => <StoreAbout />)
    await settle()

    expect(
      view.container.querySelector('.mp-about')?.lastElementChild?.textContent,
    ).toBe('Version 0.6.0 (380)')
    expect(view.container.textContent).not.toMatch(/test build|server/iu)
  })

  it('opens the policies and the contact form outside the app', async () => {
    view = renderShell(() => <AboutScreen />)
    await settle()

    expect(link('about-privacy')?.getAttribute('href')).toBe(PRIVACY_URL)
    expect(link('about-terms')?.getAttribute('href')).toBe(TERMS_URL)
    expect(link('about-contact')?.getAttribute('href')).toBe(CONTACT_FORM_URL)
    expect(link('about-privacy')?.getAttribute('target')).toBe('_blank')
  })

  it('links the web page for deleting an account, drawn and opened like the policies', async () => {
    view = renderShell(() => <AboutScreen />)
    await settle()
    const row = link('about-delete-account')

    expect(row?.getAttribute('href')).toBe(DELETE_ACCOUNT_URL)
    expect(row?.textContent).toBe('Account deletion')
    expect(row?.getAttribute('target')).toBe('_blank')
    expect(row?.getAttribute('rel')).toBe('noopener noreferrer')
    expect(row?.className).toBe(link('about-terms')?.className)
  })

  it("carries none of the web's rows", async () => {
    view = renderShell(() => <AboutScreen />)
    await settle()
    const hrefs = [...view.container.querySelectorAll('a')].map(
      (a) => a.getAttribute('href') ?? '',
    )

    expect(hrefs.some((href) => href.includes('github.com'))).toBe(false)
    expect(view.container.querySelector('img[src*="peerpush"]')).toBeNull()
  })

  it('opens Licenses and credits from its last row, and reads nothing for it', async () => {
    const read = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', read)
    resetRunShell()
    view = renderShell(() => <AboutScreen />)
    await settle()
    const rows = [
      ...document.querySelectorAll<HTMLElement>('[data-settings-row]'),
    ]
    const row = rows.at(-1)

    expect(row?.getAttribute('data-settings-row')).toBe('about-licenses')
    expect(row?.tagName).toBe('BUTTON')
    expect(row?.textContent).toBe('Licenses and credits')
    expect(read).not.toHaveBeenCalled()

    row?.click()

    expect(pushed()).toBe('licenses')
    expect(read).not.toHaveBeenCalled()
    resetRunShell()
    vi.unstubAllGlobals()
  })

  it('ends on the privacy line', async () => {
    view = renderShell(() => <AboutScreen />)
    await settle()
    const screen = view.container.querySelector('[data-testid="about-screen"]')

    expect(screen?.lastElementChild?.textContent?.trim()).toBe(
      'Only you can hear you.',
    )
  })
})
