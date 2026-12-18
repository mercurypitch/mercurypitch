// ============================================================
// The device link dialog in English, word for word
// ============================================================
//
// The one line the dialog builds with a value: the device asking to sign
// in, by the name it gave or as "A device", in bold, with the words after
// it. Written before the English moved into messages, and left as it was by
// the move.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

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

const ASKING =
  ' is asking to sign in to your account. It will have access to your library, your progress and your credits.'

beforeEach(() => {
  vi.clearAllMocks()
  closeDeviceLink()
})

afterEach(() => {
  closeDeviceLink()
  cleanup()
})

describe('the device asking, word for word', () => {
  it('names it by the name it gave, in bold', async () => {
    mocks.fetchDeviceLinkPending.mockResolvedValue({
      status: 'pending',
      deviceLabel: 'Living room TV',
    })
    render(() => <DeviceLinkModal />)
    setDeviceLinkCode('ABCD2345')
    const ask = await screen.findByTestId('device-link-ask')

    expect(ask.querySelector('strong')?.textContent).toBe('Living room TV')
    expect(ask.textContent).toBe(`Living room TV${ASKING}`)
  })

  it('calls a device that gave no name "A device", in bold', async () => {
    mocks.fetchDeviceLinkPending.mockResolvedValue({ status: 'pending' })
    render(() => <DeviceLinkModal />)
    setDeviceLinkCode('ABCD2345')
    const ask = await screen.findByTestId('device-link-ask')

    expect(ask.querySelector('strong')?.textContent).toBe('A device')
    expect(ask.textContent).toBe(`A device${ASKING}`)
  })
})
