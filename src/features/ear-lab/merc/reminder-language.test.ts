// "Remind me tomorrow at 8:30" after a change of language: the phone holds
// each reminder with the words it was set with, so a change lays every
// morning out again, under the same ids, in the language now shown. The
// reminder's words read here through the language layer, as the Ear Lab's
// lines will once they move onto it; the pseudo-language stands in for a
// translation.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { withLocale } from '@/lib/i18n/testing'
import type { NativeDeviceApi, NativeReminder, NativeReminders, } from '@/stores/native-shell-store'
import { registerNativeDevice } from '@/stores/native-shell-store'
import { relayReminders, resetRemindersForTests, turnRemindersOff, turnRemindersOn, } from './reminder'

vi.mock('./merc-lines', async () => {
  const { defineCopy } = await import('@/lib/i18n/copy')
  const WORDS = defineCopy('i18n:test-reminder-words', {
    title: 'Merc',
    body: "Today's three are waiting in the Ear Lab.",
  } as const)
  return {
    REMINDER: {
      get title() {
        return WORDS.title
      },
      get body() {
        return WORDS.body
      },
    },
  }
})

function fakePhone() {
  return {
    permission: vi.fn(async () => 'granted' as const),
    ask: vi.fn(async () => 'granted' as const),
    schedule: vi.fn(async (_reminders: readonly NativeReminder[]) => true),
    cancel: vi.fn(async (_ids: readonly number[]) => true),
  } satisfies NativeReminders
}

let unregister: () => void = () => undefined

/** A Thursday evening, local time, after its 8:30. */
const LATE = new Date(2026, 9, 29, 21, 40)
const at = (date: Date) => () => date

afterEach(async () => {
  await turnRemindersOff()
  resetRemindersForTests()
  unregister()
  localStorage.clear()
})

describe('a change of language', () => {
  it('lays every morning out again under the same ids, in the new words', async () => {
    const phone = fakePhone()
    unregister = registerNativeDevice({
      reminders: phone,
    } as unknown as NativeDeviceApi)
    await turnRemindersOn(at(LATE))

    await withLocale('en-XA', () => relayReminders(true, at(LATE)))

    const [before, after] = phone.schedule.mock.calls.map(([sent]) => sent)
    expect(after?.map((reminder) => reminder.id)).toEqual(
      before?.map((reminder) => reminder.id),
    )
    expect(before?.[0]?.body).toBe("Today's three are waiting in the Ear Lab.")
    expect(after?.every((reminder) => /^⟦.*⟧$/u.test(reminder.body))).toBe(true)
    expect(after?.[0]?.title).toMatch(/^⟦Ṁéŕç·+⟧$/u)
  })

  it('sets nothing on the phone while the reminders are off', async () => {
    const phone = fakePhone()
    unregister = registerNativeDevice({
      reminders: phone,
    } as unknown as NativeDeviceApi)

    await relayReminders(false, at(LATE))

    expect(phone.permission).not.toHaveBeenCalled()
    expect(phone.schedule).not.toHaveBeenCalled()
  })
})

describe('the switch on a narrow phone, where its label needs two lines', () => {
  it('keeps the time in one piece, in Spanish and in German', async () => {
    const spanish = await import('./day-done.messages.es')
    const german = await import('./day-done.messages.de')
    expect(spanish.MESSAGES.remind).toMatch(/ a\u00a0las\u00a08:30$/u)
    expect(german.MESSAGES.remind).toMatch(/ um\u00a08:30\u00a0Uhr /u)
  })
})
