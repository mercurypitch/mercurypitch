// ============================================================
// A song's card in English, word for word, as the app draws it
// ============================================================
//
// The card "Manage songs" draws for a song, in every state it has words for,
// each word held to its whole English where it stands: the line that says how
// far the song is, its size and where it is from, its group, its stems and
// what a tap on each does, the ways to sing it or send it again, what is said
// when a change does not land, and the question before it is deleted, which
// names the device in hand and so is read on a phone, an iPad and a tablet.
// The web's own words beside the app's are held in UvrSessionResult.test.tsx.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, fireEvent, screen, waitFor } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/** The build: the app's, without Cloud until a case gives it Cloud. */
const build = vi.hoisted(() => ({ cloud: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))

/** What the device answers: its groups, the original it kept, a stem saved. */
const device = vi.hoisted(() => ({
  groups: [] as { id: string; name: string; sessionIds: string[] }[],
  original: null as Blob | null,
  saves: true,
  deletes: true,
}))
const answer = vi.hoisted(
  () => (lands: boolean) =>
    lands ? Promise.resolve() : Promise.reject(new Error('the disk is full')),
)
vi.mock('@/db/services/uvr-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getOriginalFileBlob: async () => Promise.resolve(device.original),
}))
vi.mock('@/db/services/manual-stem-service', () => ({
  setSessionStem: async () => answer(device.saves),
}))
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getGroupsReactive: () => device.groups,
  addSessionToGroup: async () => answer(device.saves),
  removeSessionFromGroup: async () => answer(device.saves),
  createGroup: async () => answer(device.saves),
  deleteUvrSession: async () => Promise.resolve(device.deletes),
}))
const notices = vi.hoisted(() => ({ said: [] as string[] }))
vi.mock('@/stores/notifications-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  showNotification: (said: string) => {
    notices.said.push(said)
  },
}))
const fingerprints = vi.hoisted(() => ({ made: false }))
vi.mock('@/lib/shazam/melody-fingerprints', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  hasStemFingerprint: () => fingerprints.made,
}))

import { withLocale } from '@/lib/i18n/testing'
import { deleteUvrSessionWithWarning } from '@/lib/uvr-delete'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { saidIn } from '@/tests/helpers/said-in'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { chooseStem, deletedSong, openGroups, openMore, part, SONG_FILE, SONG_ID, songCard, } from './song-card.fixture'

beforeEach(() => {
  build.cloud = false
  device.groups = []
  device.original = null
  device.saves = true
  device.deletes = true
  notices.said = []
  fingerprints.made = false
})
afterEach(cleanup)

/** What the card says in `selector`, a line each. */
const said = (card: HTMLElement, selector: string): string[] =>
  saidIn(part(card, selector))

describe('the line that says how far a song is', () => {
  const line = (over: Parameters<typeof songCard>[0]): string | null => {
    const status = part(songCard(over), '.status-text').textContent
    cleanup()
    return status
  }

  it('says each step on the way to a song that can be sung', () => {
    expect([
      line({ status: 'idle' }),
      line({ status: 'processing', progress: 40.4 }),
      line({ status: 'processing', progress: 89.4 }),
      line({ status: 'processing', progress: 90 }),
      line({ status: 'processing', progress: 95 }),
      line({ status: 'finalizing' }),
      line({ status: 'completed' }),
    ]).toEqual([
      'Waiting to be sent',
      'Processing… 40%',
      'Processing… 89%',
      'Finishing up… 90%, still working',
      'Finishing up… 95%, still working',
      'Saving stems…',
      'Completed',
    ])
  })

  it('says a song stopped short, and not in the words saved with it', () => {
    expect([
      line({ status: 'cancelled' }),
      line({ status: 'error' }),
      line({ status: 'error', error: 'No answer from the server.' }),
      line({ status: 'interrupted', error: 'Cut off.' }),
      line({ status: 'interrupted' }),
    ]).toEqual([
      'Canceled before completion',
      'Processing failed',
      'Processing failed',
      'Interrupted before completion',
      'Interrupted before completion',
    ])
    build.cloud = true
    expect(line({ status: 'interrupted', error: 'Cut off.' })).toBe(
      'Interrupted. Please retry.',
    )
  })
})

describe('a finished song', () => {
  it('says all of this at a glance', () => {
    const made = new Date(Date.UTC(2026, 10, 3, 9, 30))
    const time = made.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })
    expect(saidIn(songCard())).toEqual([
      'name: Delete this song',
      'tip: Delete this song',
      `tip: ${SONG_FILE}`,
      SONG_FILE,
      'Completed',
      'Your song',
      'Created',
      `${made.toLocaleDateString()} ${time}`,
      'On this device',
      'tip: Stems 13\u00a0MB · original 4\u00a0MB',
      '17\u00a0MB',
      'Available stems',
      'tip: Select Vocal for Mix',
      'Vocal',
      '3:05',
      'tip: Select Instrumental for Mix',
      'Inst',
      '3:05',
      'tip: Select MIDI for Mix',
      'MIDI',
      ' Sing in the Karaoke room',
      'Show more',
    ])
  })

  it('says where an example is from', () => {
    const card = songCard({ sessionId: 'karaoke-night-demo:josephine' })
    expect(part(card, '.status-provider').textContent).toBe('Example')
  })

  it('says when it came from another device, and what that means', () => {
    const own = saidIn(songCard())
    cleanup()
    const card = songCard({ audioQuality: 'portable-192' })
    expect(saidIn(card).filter((line) => !own.includes(line))).toEqual([
      'tip: Received from another device at travel quality. The full-quality original stays on the device that separated it.',
      'Compact copy',
    ])
  })

  it('says a size it could not measure whole', () => {
    const size = (over: Parameters<typeof songCard>[0]): string | null => {
      const values = songCard(over).querySelectorAll('.info-value')
      cleanup()
      return values[values.length - 1].getAttribute('title')
    }
    const half = { vocal: { size: 6 * 1024 * 1024 } }
    expect([
      size({ stemMeta: half }),
      size({ stemMeta: half, originalFile: undefined }),
    ]).toEqual([
      'Stems 6\u00a0MB · original 4\u00a0MB · some parts unmeasured',
      'Stems 6\u00a0MB · some parts unmeasured',
    ])
  })

  /** The size a card shows for a song of so many bytes. */
  const shown = (bytes: number): string | null => {
    const originalFile = {
      name: SONG_FILE,
      size: bytes,
      mimeType: 'audio/mpeg',
    }
    const card = songCard({ originalFile, outputs: {}, stemMeta: {} })
    const values = card.querySelectorAll('.info-value')
    cleanup()
    return values[values.length - 1].textContent
  }

  it('counts its size in the largest unit it fills', () => {
    const KB = 1024
    expect([
      shown(900),
      shown(12 * KB),
      shown(17.25 * KB ** 2),
      shown(1.5 * KB ** 3),
      shown(2 * KB ** 4),
    ]).toEqual([
      '900\u00a0B',
      '12\u00a0KB',
      '17.25\u00a0MB',
      '1.5\u00a0GB',
      '2048\u00a0GB',
    ])
  })

  it('counts it in octets for a singer who reads French', () => {
    const size = withLocale('fr', () => shown(17.25 * 1024 ** 2))
    expect(size).toBe('17,25\u00a0Mo')
  })
})

describe('the stems', () => {
  it('say what a tap does, and lead to the mix', () => {
    const card = songCard()
    for (const pill of card.querySelectorAll('.stem-pill')) {
      fireEvent.click(pill)
    }
    expect(
      [...card.querySelectorAll('.stem-pill')].map((pill) =>
        pill.getAttribute('title'),
      ),
    ).toEqual(['Deselect Vocal', 'Deselect Instrumental', 'Deselect MIDI'])
    expect(
      [...card.querySelectorAll('.session-result-btn')].map(
        (button) => button.textContent,
      ),
    ).toEqual([' Sing in the Karaoke room', ' Mix'])
  })

  it('say whether Mercury Sing can find the song', () => {
    const found = (): string[] => {
      const card = songCard()
      openMore(card)
      const lines = said(card, '.stem-pill-vocal')
      cleanup()
      return lines
    }
    expect(found()).toEqual([
      'tip: Select Vocal for Mix',
      'Vocal',
      'tip: Index for Mercury Sing',
      '3:05',
    ])
    fingerprints.made = true
    expect(found()).toEqual([
      'tip: Select Vocal for Mix',
      'Vocal',
      'tip: Mercury Sing can find this song',
      'Mercury Sing',
      'tip: Re-index for Mercury Sing',
      '3:05',
    ])
  })

  it('can be replaced by hand, or added where one is missing', () => {
    const byHand = (over?: Parameters<typeof songCard>[0]): string[] => {
      const card = songCard(over)
      openMore(card)
      const lines = said(card, '.stem-manage')
      cleanup()
      return lines
    }
    expect(byHand()).toEqual([
      'tip: Replace vocal stem',
      'tip: Replace instrumental stem',
    ])
    expect(byHand({ outputs: {}, stemMeta: {} })).toEqual([
      'tip: Add a vocal stem',
      'tip: Add an instrumental stem',
    ])
  })

  it('say what became of a file chosen by hand', async () => {
    const chosen = async (
      stem: 'vocal' | 'music',
      over?: Parameters<typeof songCard>[0],
    ): Promise<string> => {
      notices.said = []
      const card = songCard(over)
      openMore(card)
      chooseStem(card, stem)
      await waitFor(() => expect(notices.said).toHaveLength(1))
      cleanup()
      return notices.said[0]
    }
    const none = { outputs: {}, stemMeta: {} }
    expect([
      await chosen('vocal'),
      await chosen('music'),
      await chosen('vocal', none),
      await chosen('music', none),
    ]).toEqual([
      'Vocal replaced',
      'Instrumental replaced',
      'Vocal added',
      'Instrumental added',
    ])
    device.saves = false
    expect([await chosen('vocal'), await chosen('music')]).toEqual([
      'Failed to update vocal',
      'Failed to update instrumental',
    ])
  })
})

describe('the group a song is in', () => {
  beforeEach(() => {
    device.groups = [{ id: 'duets', name: 'Duets', sessionIds: [SONG_ID] }]
  })

  it('is asked for behind Show more, which then offers Show less', () => {
    const card = songCard()
    openMore(card)
    expect(said(card, '.session-group-assign')).toEqual([
      'Group',
      'tip: Assign to group',
      'No group',
    ])
    expect(part(card, '.session-more-toggle').textContent).toBe('Show less')
  })

  it('is one of the list, a new one, or none', () => {
    const card = songCard({ groupId: 'duets' })
    openGroups(card)
    expect(said(card, '.session-group-assign-menu')).toEqual([
      'Duets1',
      'Remove from group',
      'hint: New group name',
      'Create & assign',
    ])
  })

  it('says when a change of it did not land', async () => {
    device.saves = false
    const refused = async (press: (card: HTMLElement) => void) => {
      notices.said = []
      const card = songCard({ groupId: 'duets' })
      openGroups(card)
      press(card)
      await waitFor(() => expect(notices.said).toHaveLength(1))
      cleanup()
      return notices.said[0]
    }
    expect([
      await refused((card) =>
        fireEvent.click(part(card, '.session-group-assign-item')),
      ),
      await refused((card) =>
        fireEvent.click(part(card, '.session-group-assign-item--remove')),
      ),
      await refused((card) => {
        const name = part(card, '.session-group-assign-new-input')
        fireEvent.input(name, { target: { value: 'Friday' } })
        fireEvent.click(part(card, '.session-group-assign-new-btn'))
      }),
    ]).toEqual([
      'Could not change the group.',
      'Could not remove the song from its group.',
      'Could not create and assign the group.',
    ])
  })
})

describe('a song left unfinished', () => {
  const kept = new Blob(['audio'])

  it('can only be deleted where the app has no way to finish it', async () => {
    device.original = kept
    const card = songCard({ status: 'interrupted', outputs: undefined })
    await waitFor(() =>
      expect(said(card, '.session-recovery')).toEqual([
        'Not finished',
        'Delete this card.',
      ]),
    )
    expect(card.querySelector('.session-result-btn')).toBeNull()
  })

  it('looks for its original, and says whether it can run again', async () => {
    build.cloud = true
    const unfinished = async (original: Blob | null): Promise<string[]> => {
      device.original = original
      const card = songCard({ status: 'cancelled' })
      expect(said(card, '.session-recovery')).toEqual([
        'Looking for the original',
        'It is kept until the song is ready.',
      ])
      await waitFor(() =>
        expect(said(card, '.session-recovery')).not.toContain(
          'Looking for the original',
        ),
      )
      const lines = [
        ...said(card, '.session-recovery'),
        ...[...card.querySelectorAll('.session-result-btn')].map(
          (button) => button.textContent,
        ),
      ]
      cleanup()
      return lines
    }
    expect(await unfinished(kept)).toEqual([
      'Original song kept',
      'Process it again to finish creating karaoke stems.',
      ' Process again',
    ])
    expect(await unfinished(null)).toEqual([
      'The original is gone',
      'Delete this card, or import the song again.',
    ])
  })

  it('offers a failed one another go', () => {
    build.cloud = true
    const card = songCard({ status: 'error' })
    expect(part(card, '.session-result-btn').textContent).toBe(' Retry')
  })
})

describe('deleting a song', () => {
  it.each([
    ['a phone', () => () => undefined, 'this phone'],
    ['an iPad', actAsIpad, 'this iPad'],
    ['an Android tablet', actAsAndroidTablet, 'this tablet'],
  ])('is asked about first, on %s', (_device, act, here) => {
    const restore = act()
    try {
      const card = songCard()
      fireEvent.click(screen.getByRole('button', { name: 'Delete this song' }))
      expect(said(card, '.delete-confirm-dialog')).toEqual([
        'Delete this song?',
        `It leaves ${here}, with everything made from it. This cannot be undone.`,
        'Cancel',
        ' Delete',
      ])
    } finally {
      restore()
    }
  })

  it('says that it is gone', () => {
    expect(deletedSong().textContent).toBe('Song deleted')
  })

  it('says when the device kept some of it', async () => {
    device.deletes = false
    await deleteUvrSessionWithWarning(SONG_ID)
    expect(notices.said).toEqual([
      'This song did not fully delete: it can come back after a reload. Delete it again.',
    ])
  })
})
