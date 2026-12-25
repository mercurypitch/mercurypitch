// ============================================================
// Words that stand on one line
// ============================================================
//
// The room's headings are large, and on a phone 320 to 390 px wide one short
// word was left alone on the last line: "Hear your voice as a / line". In the
// list of takes most lines ended in a number, and "cents" began the next. A
// no-break space in the message holds such words together, in each language.

import { describe, expect, it } from 'vitest'
import type { Translation } from '@/lib/i18n/copy'
import type { SingRoomMessages } from './sing-room.messages'
import { SING_ROOM } from './sing-room.messages'
import type { SingTakeMessages } from './sing-take.messages'
import { SING_TAKE } from './sing-take.messages'

const rooms = import.meta.glob<{ MESSAGES: Translation<SingRoomMessages> }>(
  './sing-room.messages.*.ts',
  { eager: true },
)
const takes = import.meta.glob<{ MESSAGES: Translation<SingTakeMessages> }>(
  './sing-take.messages.*.ts',
  { eager: true },
)

/** The three headings in every language, English first. */
const HEADINGS = [
  SING_ROOM,
  ...Object.values(rooms).map((catalog) => catalog.MESSAGES),
].map(({ restTitle, primingTitle, deniedTitle }) => ({
  restTitle,
  primingTitle,
  deniedTitle,
}))

describe('the words of the Sing room', () => {
  it('are read here in English and in each translation', () => {
    expect(Object.keys(rooms)).toEqual(
      expect.arrayContaining([
        './sing-room.messages.de.ts',
        './sing-room.messages.es.ts',
      ]),
    )
    expect(new Set(HEADINGS.map((words) => words.restTitle)).size).toBe(
      1 + Object.keys(rooms).length,
    )
  })

  it("never leave a heading's last word alone on its line", () => {
    const alone = HEADINGS.flatMap((words) => Object.values(words)).filter(
      (title) => !/\u00a0[^ \u00a0]+$/u.test(title),
    )
    expect(alone).toEqual([])
  })

  it('break the first heading after its first sentence or not at all', () => {
    const elsewhere = HEADINGS.map((words) => words.restTitle).filter(
      (title) => !/\. [^ ]+$/u.test(title),
    )
    expect(elsewhere).toEqual([])
  })

  it('hold a number and its cents together', () => {
    const forms = Object.values(takes).flatMap((catalog) =>
      Object.values(catalog.MESSAGES.cents.forms),
    )
    expect(forms.length).toBeGreaterThan(0)
    expect(forms.filter((form) => !form.startsWith('{n}\u00a0'))).toEqual([])
    expect(SING_TAKE.cents(12)).toBe('12\u00a0cents')
  })
})
