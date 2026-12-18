// ============================================================
// The device link dialog in the pseudo-language
// ============================================================
//
// Every word the device link dialog writes itself comes through the
// language layer (device-link.messages.ts), so a page in the
// pseudo-language shows none of it in plain English, in any of its states:
// checking the request, the request itself, approving it, approved, signed
// out, a code used or expired, and no answer. What it still shows is named
// where it is asserted: the name the other device gave itself. The request
// is one message drawn around that name in bold, so its brackets fall in
// the text either side of the name, and its paragraph is read as one
// string.

import { cleanup, render, screen, waitFor } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { plainEnglishAcross } from '@/tests/helpers/pseudo-rich'

const mocks = vi.hoisted(() => ({
  fetchDeviceLinkPending: vi.fn(),
  approveDeviceLink: vi.fn(),
}))

vi.mock('@/db/services/auth-service', () => ({
  fetchDeviceLinkPending: mocks.fetchDeviceLinkPending,
  approveDeviceLink: mocks.approveDeviceLink,
  authStamp: (): number => 0,
}))

import { closeDeviceLink, setDeviceLinkCode } from '@/stores/ui-store'
import { DeviceLinkModal } from '../account/DeviceLinkModal'

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** The name the other device gave itself, as it gave it. */
const DEVICE = 'Living room TV'

async function opened(): Promise<HTMLElement> {
  render(() => <DeviceLinkModal />)
  setDeviceLinkCode('ABCD2345')
  return screen.findByTestId('device-link-modal')
}

beforeEach(() => {
  setAppLocale('en-XA')
  vi.clearAllMocks()
  closeDeviceLink()
})

afterEach(() => {
  closeDeviceLink()
  cleanup()
})

describe('the device link dialog in the pseudo-language', () => {
  it('checks the request in the layer’s words', async () => {
    mocks.fetchDeviceLinkPending.mockReturnValue(new Promise(() => {}))
    const root = await opened()

    expect(root.querySelector('h2')?.textContent).toMatch(PSEUDO)
    expect(plainEnglishAcross(root, 'p')).toEqual([])
  })

  it('says who is asking in one message, around the name in bold', async () => {
    mocks.fetchDeviceLinkPending.mockResolvedValue({
      status: 'pending',
      deviceLabel: DEVICE,
    })
    const root = await opened()
    const ask = await screen.findByTestId('device-link-ask')

    expect(ask.querySelector('strong')?.textContent).toBe(DEVICE)
    expect(ask.textContent).toMatch(PSEUDO)
    expect(plainEnglishAcross(root, 'p', { names: [DEVICE] })).toEqual([])
  })

  it('names a device that gave no name in the layer’s words, nested in the request', async () => {
    mocks.fetchDeviceLinkPending.mockResolvedValue({ status: 'pending' })
    const root = await opened()
    const ask = await screen.findByTestId('device-link-ask')

    expect(ask.querySelector('strong')?.textContent).toMatch(PSEUDO)
    expect(plainEnglishAcross(root, 'p')).toEqual([])
  })

  it('approves, then says so, in the layer’s words', async () => {
    mocks.fetchDeviceLinkPending.mockResolvedValue({ status: 'pending' })
    let approved: (result: { ok: true }) => void = () => {}
    mocks.approveDeviceLink.mockReturnValue(
      new Promise((resolve) => {
        approved = resolve
      }),
    )
    const root = await opened()
    ;(await screen.findByTestId('device-link-approve')).click()

    expect(screen.getByTestId('device-link-approve').textContent).toMatch(
      PSEUDO,
    )
    expect(plainEnglishAcross(root, 'p')).toEqual([])

    approved({ ok: true })
    await waitFor(() => {
      expect(screen.queryByTestId('device-link-approve')).toBeNull()
    })
    expect(plainEnglishAcross(root, 'p')).toEqual([])
  })

  it.each(['signed-out', 'used', 'expired', 'offline'])(
    'says the request cannot go on in the layer’s words: %s',
    async (status) => {
      mocks.fetchDeviceLinkPending.mockResolvedValue({ status })
      const root = await opened()
      // Its Sign in, its note on the code, or its alert.
      await waitFor(() => {
        expect(
          root.querySelector(
            '[data-testid="device-link-sign-in"], [data-testid="device-link-stale"], [role="alert"]',
          ),
        ).not.toBeNull()
      })

      expect(plainEnglishAcross(root, 'p')).toEqual([])
    },
  )
})
