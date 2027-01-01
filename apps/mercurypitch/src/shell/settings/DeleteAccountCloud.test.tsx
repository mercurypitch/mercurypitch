// ============================================================
// Delete account: the subscription's row, on a phone that pays
// ============================================================
//
// The red button stands right under this group, so an answer of the phone's
// that comes late must not move it once the screen was touched.

import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { resetKaraokeSongsForTests } from '@/features/karaoke-room/karaoke-songs'
import { askPhonePlan, resetPhonePlanForTests, } from '@/features/karaoke-room/phone-plan'
import { registerShellApi } from '@/stores/native-shell-store'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { DeleteAccountCloud } from './DeleteAccountCloud'

let view: RenderedShell | null = null
let unregister: () => void = () => undefined

beforeEach(() => {
  localStorage.clear()
  resetKaraokeSongsForTests()
  resetPhonePlanForTests()
  unregister = registerShellApi({
    pushSettings: vi.fn(),
    karaokeSubscription: {
      subscribe: async () => Promise.resolve('cancelled'),
      restore: async () => Promise.resolve('nothing'),
      manage: async () => Promise.resolve('opened'),
      phoneSubscribed: async () => Promise.resolve(true),
    },
  })
})

afterEach(() => {
  view?.unmount()
  view = null
  unregister()
  resetPhonePlanForTests()
})

const manage = (): Element | null | undefined =>
  view?.container.querySelector('[data-settings-row="delete-cloud-manage"]')

it('has Manage subscription on a phone whose Apple account pays', async () => {
  await askPhonePlan()
  view = renderShell(() => <DeleteAccountCloud />)
  expect(manage()).not.toBeNull()
})

it('brings no row for an answer that comes after a tap', async () => {
  view = renderShell(() => <DeleteAccountCloud />)
  document.dispatchEvent(new Event('pointerdown', { bubbles: true }))
  await askPhonePlan()
  expect(manage()).toBeNull()
})
