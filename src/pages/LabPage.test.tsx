// ============================================================
// The Lab's gate, and a notice that arrives while it is up
// ============================================================
//
// The native shell draws the app's notices as one pill under the status bar
// (NoticePill.tsx). The Lab's gate has no header of its own: on a phone its
// card starts under the status bar too, so a notice (the offline one, on a
// phone with no signal) lay over the gate's lock and its heading. The gate
// asks the pill to keep clear, as the alley's welcome does, and the pill
// sits under the card.
//
// jsdom lays nothing out, so the card's box is told: where a 390 x 844 phone
// draws it in a store build, measured in the bundle.

import { render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NoticePill } from '@/components/notice-pill/NoticePill'
import { API_UNREACHABLE_MESSAGE } from '@/db/api-fetch'
import type * as NativeBuild from '@/lib/native-build'
import { LabPage } from '@/pages/LabPage'
import { resetNotifications, setNotificationPresenter, showNotification, } from '@/stores/notifications-store'

/** What the server says of this account's perks: nothing yet. */
const perks = vi.hoisted(() => ({
  read: (): Promise<null> => Promise.resolve(null),
}))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
}))

vi.mock('@/lib/backgrounds/background-access', () => ({
  fetchPerksMe: () => perks.read(),
  hasSupporterFeatureAccess: () => false,
}))

vi.mock('@/db/services/user-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  authVersion: () => 0,
}))

/** The gate's card on a 390 x 844 phone, from the status bar down. */
const CARD = { top: 16, bottom: 361, left: 0, right: 390 }
/** The offline notice's height there: three lines of it, from 6 px to 73. */
const PILL_HEIGHT = 67

const pill = (): HTMLElement | null =>
  document.querySelector('[data-testid="notice-pill"]')

beforeEach(() => {
  vi.useFakeTimers()
  resetNotifications()
  setNotificationPresenter('pill')
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: Element) {
      const box = (at: typeof CARD) =>
        ({
          ...at,
          width: at.right - at.left,
          height: at.bottom - at.top,
        }) as DOMRect
      if (this.tagName === 'SECTION') return box(CARD)
      if (this.classList.contains('mp-notice-safe'))
        return box({ top: 0, bottom: 844, left: 0, right: 390 })
      return { top: 0, bottom: 0, left: 0, right: 0 } as DOMRect
    },
  )
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
    function (this: HTMLElement) {
      return this.classList.contains('mp-notice-pill') ? PILL_HEIGHT : 0
    },
  )
})

afterEach(() => {
  resetNotifications()
  setNotificationPresenter('toast')
  perks.read = () => Promise.resolve(null)
  vi.clearAllTimers()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

/** The gate with the shell's pill over the page, and the offline notice up. */
async function gateWithNotice(): Promise<void> {
  render(() => (
    <>
      <LabPage />
      <NoticePill />
    </>
  ))
  await vi.advanceTimersByTimeAsync(50)
  showNotification(API_UNREACHABLE_MESSAGE, 'warning')
  await vi.advanceTimersByTimeAsync(300)
}

describe('a notice over the Lab’s gate', () => {
  it('sits under the gate’s card, clear of its lock and heading', async () => {
    await gateWithNotice()

    expect(
      screen.getByRole('heading', { name: 'MercuryPitch Lab' }),
    ).toBeVisible()
    expect(pill()?.textContent).toBe(API_UNREACHABLE_MESSAGE)
    // The card's bottom edge, and the pill's clearance below it.
    expect(pill()?.style.top).toBe(`${CARD.bottom + 8}px`)
  })

  it('keeps clear of the gate while access is still being checked, too', async () => {
    perks.read = () => new Promise<null>(() => undefined)
    await gateWithNotice()

    expect(
      screen.getByRole('heading', { name: 'Checking Lab access' }),
    ).toBeVisible()
    expect(pill()?.style.top).toBe(`${CARD.bottom + 8}px`)
  })
})
