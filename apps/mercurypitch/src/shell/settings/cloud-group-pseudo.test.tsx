// ============================================================
// The subscription in Settings, in the pseudo-language
// ============================================================
//
// The Mercury Pitch Cloud group and the one on the Delete account screen,
// opened in English and turned to the pseudo-language while they are open:
// every row follows, and so does the line under the group that says what the
// store answered. What reads the same is named below. The walk is held to
// every message of the group's own module (cloud-group.cloud.messages.ts);
// the rows it shares with the offer and the month's songs have walks of
// their own beside those (src/features/karaoke-room).

import { afterEach, describe, expect, it, vi } from 'vitest'
import type * as Songs from '@/features/karaoke-room/karaoke-songs'
import type { KaraokeSongs } from '@/features/karaoke-room/karaoke-songs'

vi.mock('./cloud-group.cloud.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { CLOUD_GROUP } = await importOriginal<{ CLOUD_GROUP: object }>()
  return { CLOUD_GROUP: noteAsked('i18n:cloud-group', CLOUD_GROUP) }
})
vi.mock('@/features/karaoke-room/karaoke-songs', async (importOriginal) => {
  const actual = await importOriginal<typeof Songs>()
  return {
    ...actual,
    refreshKaraokeSongs: async () => Promise.resolve(actual.karaokeSongs()),
  }
})

import { resetKaraokeSongsForTests } from '@/features/karaoke-room/karaoke-songs'
import { setAppLocale } from '@/lib/i18n/locale'
import type { KaraokeManageOutcome } from '@/stores/native-shell-store'
import { registerShellApi } from '@/stores/native-shell-store'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { plainIn } from '@/tests/helpers/plain-letters'
import { saidIn } from '@/tests/helpers/said-in'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { CloudGroup } from './CloudGroup'
import { DeleteAccountCloud } from './DeleteAccountCloud'

/** What reads the same in every language: the subscription's name, and the
 *  renewal's day, which the pseudo-language writes as English does. */
const NAMES = ['Mercury Pitch Cloud', '27 October']

const songs: KaraokeSongs = {
  left: 18,
  subscribed: true,
  renewsAt: new Date(2026, 9, 27, 12).toISOString(),
  perPeriod: 20,
}

let view: RenderedShell | null = null
let unregister: () => void = () => undefined

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

/** A group on a phone whose store's page answers `manage`, a row pressed. */
async function open(
  Group: typeof CloudGroup,
  subscribed: boolean,
  manage: KaraokeManageOutcome,
  row?: string,
): Promise<HTMLElement> {
  unregister = registerShellApi({
    pushSettings: vi.fn(),
    karaokeSubscription: {
      subscribe: async () => Promise.resolve('cancelled'),
      restore: async () => Promise.resolve('nothing'),
      manage: async () => Promise.resolve(manage),
    },
  })
  resetKaraokeSongsForTests({ ...songs, subscribed })
  view = renderShell(() => <Group />)
  await settle()
  if (row !== undefined) {
    view.container
      .querySelector<HTMLElement>(`[data-settings-row="${row}"]`)
      ?.click()
    await settle()
  }
  return view.container
}

afterEach(() => {
  view?.unmount()
  view = null
  unregister()
  unregister = () => undefined
  resetKaraokeSongsForTests()
})

describe('the subscription in Settings, turned while it is open', () => {
  it.each([
    ['to a subscriber', CloudGroup, true, undefined, 7],
    ['to a singer without it', CloudGroup, false, undefined, 7],
    ['after a restore', CloudGroup, false, 'cloud-restore', 8],
    ['after a page that did not open', CloudGroup, true, 'cloud-manage', 8],
    ['on Delete account', DeleteAccountCloud, false, undefined, 3],
    ['there, to a subscriber', DeleteAccountCloud, true, undefined, 4],
    [
      'there, after a page that did not open',
      DeleteAccountCloud,
      true,
      'delete-cloud-manage',
      5,
    ],
  ] as const)(
    'leaves no plain letter %s',
    async (_, Group, subscribed, row, lines) => {
      const root = await open(Group, subscribed, 'failed', row)
      const english = saidIn(root)
      expect(english).toHaveLength(lines)

      setAppLocale('en-XA')

      expect(saidIn(root)).toHaveLength(lines)
      expect(plainIn(root, NAMES)).toEqual([])
    },
  )

  it('comes to every message of the module', () => {
    expect(neverAsked('i18n:cloud-group')).toEqual([])
  })
})
