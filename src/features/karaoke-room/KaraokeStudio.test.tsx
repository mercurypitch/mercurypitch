// ============================================================
// The studio, as the native app hosts it (plan S8 §11, D8 A)
// ============================================================
//
// The panel inside is UvrPanel's business (UvrPanel.native.test.tsx). What
// is pinned here is the studio around it: one button for its options (the
// view first, then Guide and Settings), one Group row that opens the groups
// as a list rather than a row of tabs that scrolls sideways (audit K5), and
// what happens to a song chosen to sing: the room gets it and the studio
// closes, or, for a song the room cannot play, the studio stays and says
// why. A melody found by singing goes to Sing.

import { cleanup, fireEvent, render, screen, within, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { UvrSongFailure, UvrStudioHosting, } from '@/components/uvr-studio-hosting'
import type { UvrView } from '@/components/UvrPanel'
import { TAB_KARAOKE, TAB_SINGING } from '@/features/tabs/constants'
import type { UvrSession } from '@/stores/app-store'
import { karaokeActiveGroupId, setKaraokeActiveGroupId, } from '@/stores/app-store'
import { registerShellApi } from '@/stores/native-shell-store'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { activeTab, setActiveTab } from '@/stores/ui-store'

// The studio only exists in the native app, where Settings is the shell's.
// Stage 2 (a dev-target build) is switched per test.
const build = vi.hoisted(() => ({ importing: false }))
vi.mock('@/lib/native-build', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>()
  return {
    ...actual,
    IS_NATIVE_BUILD: true,
    get KARAOKE_IMPORT() {
      return build.importing
    },
  }
})
vi.mock('./KaraokeImport', () => ({
  KaraokeImport: () => <div data-testid="karaoke-import" />,
}))
const queue = vi.hoisted(() => ({ retry: vi.fn() }))
vi.mock('./karaoke-import-queue', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  retryImport: queue.retry,
}))

const panel = vi.hoisted(() => ({
  props: null as null | {
    initialView?: string
    studio?: UvrStudioHosting
    onSelectMelody?: (melodyId: string) => void
  },
  showView: vi.fn(),
  openGuide: vi.fn(),
}))

vi.mock('@/components/UvrPanel', async () => {
  const solid = await import('solid-js')
  return {
    UvrPanel: (props: NonNullable<typeof panel.props>) => {
      const [view, setView] = solid.createSignal<UvrView>('upload')
      // Once, at mount, as the real panel attaches. The rule cannot see
      // that `untrack` here is solid's, taken from a dynamic import.
      // eslint-disable-next-line solid/reactivity
      solid.untrack(() => {
        // eslint-disable-next-line solid/reactivity
        panel.props = props
        props.studio?.attach({
          view,
          showView: (next) => {
            panel.showView(next)
            setView(next)
          },
          openGuide: panel.openGuide,
        })
      })
      return <div data-testid="fake-uvr-panel" />
    },
  }
})

const groups = vi.hoisted(() => ({
  list: [
    { id: 'g1', name: 'Duets', sessionIds: ['mine'] },
    { id: 'g2', name: 'Warm-ups', sessionIds: [] },
  ],
}))
vi.mock('@/stores/app-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getGroupsReactive: () => groups.list,
}))

const melodies = vi.hoisted(() => ({ load: vi.fn() }))
vi.mock('@/stores/melody-store', () => ({
  melodyStore: { loadMelody: melodies.load },
}))

const examples = vi.hoisted(() => ({ keep: vi.fn(async () => undefined) }))
vi.mock('./karaoke-room-library', () => ({
  keepExamples: examples.keep,
  roomLibrary: () => [
    { sessionId: 'karaoke-night-demo' },
    { sessionId: 'mine' },
  ],
}))

import { karaokeSongRequest, resetKaraokeRoomForTests, } from './karaoke-room-store'
import { resetKaraokeSongsForTests } from './karaoke-songs'
import { KaraokeStudio } from './KaraokeStudio'

beforeEach(() => {
  build.importing = false
  resetKaraokeSongsForTests()
  panel.props = null
  panel.showView.mockClear()
  panel.openGuide.mockClear()
  melodies.load.mockClear()
  queue.retry.mockClear()
  examples.keep.mockClear()
  resetKaraokeRoomForTests()
  setNotifications([])
  setActiveTab(TAB_KARAOKE)
  setKaraokeActiveGroupId(null)
})

afterEach(() => {
  cleanup()
})

function mount() {
  const onDone = vi.fn()
  const view = render(() => <KaraokeStudio onDone={onDone} />)
  const props = panel.props
  if (props === null) throw new Error('the studio drew no panel')
  const studio = props.studio
  if (studio === undefined) throw new Error('the studio hosts nothing')
  return { onDone, props, studio, container: view.container }
}

function openOptions(): HTMLElement {
  fireEvent.click(screen.getByRole('button', { name: 'Studio options' }))
  return screen.getByRole('dialog', { name: 'Studio options' })
}

describe('the studio', () => {
  it('opens on the songs', () => {
    const { props } = mount()

    expect(props.initialView).toBe('upload')
  })

  it('has one button for its options, beside one Group row', () => {
    const { container } = mount()

    const bar = container.querySelector('[data-testid="karaoke-studio-bar"]')
    expect(
      [...(bar?.querySelectorAll('button') ?? [])].map(
        (button) => button.getAttribute('aria-label') ?? button.textContent,
      ),
    ).toEqual(['Group: All songs', 'Studio options'])
  })
})

describe('the studio options', () => {
  it('put the view first, then Guide and Settings', () => {
    mount()
    const sheet = openOptions()

    const show = within(sheet).getByRole('radiogroup', { name: 'Show' })
    expect(
      within(show)
        .getAllByRole('radio')
        .map((radio) => [
          radio.textContent,
          radio.getAttribute('aria-checked'),
        ]),
    ).toEqual([
      ['Sing', 'false'],
      ['Songs', 'true'],
    ])
    expect(
      within(sheet)
        .getAllByRole('button')
        .map((button) => button.textContent?.trim()),
    ).toEqual(['Guide', 'Settings'])
  })

  it('switch the view, and close', () => {
    mount()
    const sheet = openOptions()

    fireEvent.click(within(sheet).getByRole('radio', { name: 'Sing' }))

    expect(panel.showView).toHaveBeenCalledWith('shazam-listen')
    expect(screen.queryByRole('dialog', { name: 'Studio options' })).toBeNull()
    const again = openOptions()
    expect(
      within(again)
        .getByRole('radio', { name: 'Sing' })
        .getAttribute('aria-checked'),
    ).toBe('true')
  })

  it('open the guide, and close', () => {
    mount()
    const sheet = openOptions()

    fireEvent.click(within(sheet).getByRole('button', { name: 'Guide' }))

    expect(panel.openGuide).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog', { name: 'Studio options' })).toBeNull()
  })

  it("open Karaoke's settings", () => {
    const pushSettings = vi.fn()
    const unregister = registerShellApi({ pushSettings })
    try {
      mount()
      const sheet = openOptions()

      fireEvent.click(within(sheet).getByRole('button', { name: 'Settings' }))

      expect(pushSettings).toHaveBeenCalledWith('karaoke')
    } finally {
      unregister()
    }
  })
})

describe('the Group row', () => {
  it('opens the groups as a list, one a line, and shows the one chosen', () => {
    mount()

    fireEvent.click(screen.getByRole('button', { name: 'Group: All songs' }))
    const list = screen.getByRole('dialog', { name: 'Group' })
    expect(within(list).getByTestId('group-tab-all')).toBeTruthy()
    // Each group's own buttons are in sight, for a finger.
    expect(
      within(list)
        .getAllByRole('button', { name: /Rename|Delete group/u })
        .map((button) => button.title),
    ).toEqual(['Rename', 'Delete group', 'Rename', 'Delete group'])
    fireEvent.click(within(list).getByTestId('group-tab-g1'))

    expect(karaokeActiveGroupId()).toBe('g1')
    expect(screen.queryByRole('dialog', { name: 'Group' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Group: Duets' })).toBeTruthy()
  })

  it('is there while the songs are, and not in the Sing view', () => {
    mount()
    const sheet = openOptions()

    fireEvent.click(within(sheet).getByRole('radio', { name: 'Sing' }))

    expect(screen.queryByTestId('karaoke-studio-group')).toBeNull()
    expect(screen.getByRole('button', { name: 'Studio options' })).toBeTruthy()
  })

  it('names a group that is gone as all the songs', () => {
    setKaraokeActiveGroupId('a-deleted-group')
    mount()

    expect(
      screen.getByTestId('karaoke-studio-group').getAttribute('aria-label'),
    ).toBe('Group: All songs')
  })
})

describe('every song deleted', () => {
  it('leaves the examples, which the room puts back', () => {
    const { studio } = mount()
    expect(examples.keep).not.toHaveBeenCalled()

    studio.onAllDeleted?.()

    expect(examples.keep).toHaveBeenCalledTimes(1)
  })
})

describe('a song chosen to sing', () => {
  it('goes back to the room, and the studio closes', () => {
    const { onDone, studio } = mount()

    studio.onSing('mine')

    expect(karaokeSongRequest()?.sessionId).toBe('mine')
    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it('plays a song found by singing from where the singing began', () => {
    const { studio } = mount()

    studio.onSing('mine', 42.5)

    expect(karaokeSongRequest()).toEqual({ sessionId: 'mine', seekSec: 42.5 })
  })

  it('stays here when the room cannot play it, and the studio says why', () => {
    const { onDone, studio } = mount()

    studio.onSing('only-a-vocal')

    expect(karaokeSongRequest()).toBeNull()
    expect(onDone).not.toHaveBeenCalled()
    expect(notifications().map((note) => note.message)).toContain(
      'This song is missing its vocal or its music, so the room cannot play it.',
    )
  })
})

describe('a melody found by singing', () => {
  it('goes to Sing', () => {
    const { onDone, props } = mount()

    props.onSelectMelody?.('melody-7')

    expect(melodies.load).toHaveBeenCalledWith('melody-7')
    expect(onDone).toHaveBeenCalledTimes(1)
    expect(activeTab()).toBe(TAB_SINGING)
  })
})

describe('songs of your own (Stage 2)', () => {
  it('imports from the songs, not from the Sing view', () => {
    build.importing = true
    mount()
    expect(screen.getByTestId('karaoke-import')).toBeTruthy()

    const sheet = openOptions()
    fireEvent.click(within(sheet).getByRole('radio', { name: 'Sing' }))

    expect(screen.queryByTestId('karaoke-import')).toBeNull()
  })

  it('imports nothing, and counts no songs, in a build that does not', () => {
    resetKaraokeSongsForTests({
      left: 17,
      subscribed: true,
      renewsAt: null,
      perPeriod: 20,
    })
    mount()

    expect(screen.queryByTestId('karaoke-import')).toBeNull()
    const sheet = openOptions()
    expect(
      within(sheet)
        .getAllByRole('button')
        .map((button) => button.textContent?.trim()),
    ).toEqual(['Guide', 'Settings'])
  })

  it("send a song asked for again through the room's queue, and the studio stays", () => {
    build.importing = true
    const { studio, onDone } = mount()

    studio.onRetry?.('mine')

    expect(queue.retry).toHaveBeenCalledTimes(1)
    expect(queue.retry).toHaveBeenCalledWith('mine')
    expect(onDone).not.toHaveBeenCalled()
  })

  it('send no song again in a build that imports none', () => {
    const { studio } = mount()

    expect(studio.onRetry).toBeUndefined()
    expect(studio.failureOf).toBeUndefined()
  })

  it("say why a song did not get there as the room's list does", () => {
    build.importing = true
    const { studio } = mount()
    const why = (
      error?: string,
      apiSessionId?: string,
    ): UvrSongFailure | undefined =>
      studio.failureOf?.({
        sessionId: 'mine',
        status: 'error',
        progress: 0,
        error,
        apiSessionId,
      } as unknown as UvrSession)
    const again = (line: string): UvrSongFailure => ({ line, canRetry: true })

    expect(why('This song could not be sent. Nothing was used.')).toEqual(
      again('This song could not be sent. Nothing was used.'),
    )
    // Money, here and below: the list says it over its own button. The server
    // still has these two, and trying again only fetches them.
    expect(why('Your storage is full.', 'job-1')).toEqual(
      again(
        'Not enough space on this phone. Free up about 20 MB. The server keeps it for about a day, and trying again uses no song.',
      ),
    )
    expect(why('It broke as it was stored.', 'job-1')).toEqual(
      again(
        'The song could not be saved to this phone. The server keeps it for about a day, and trying again uses no song.',
      ),
    )
    for (const error of ['CUDA out of memory', undefined]) {
      expect(why(error)).toEqual(
        again('This song could not be separated. It was given back.'),
      )
    }
    expect(why('Job expired')).toEqual(
      again(
        'This song expired on the server before it reached your phone. Separating it again uses a song.',
      ),
    )
    // One of its two parts never got there: nothing was given back.
    expect(
      why(
        'Our servers have only part of this song. Separating it again costs credits.',
      ),
    ).toEqual(
      again(
        'Our server has only part of this song. Separating it again uses a song.',
      ),
    )
    // Nothing is left to send: the list offers no second try either.
    const gone =
      'The copy of this song on this phone is gone. Choose it again from Files.'
    expect(why(gone)).toEqual({ line: gone, canRetry: false })
  })

  it('say the songs left in the options, which open Settings, where Cloud keeps them', () => {
    build.importing = true
    resetKaraokeSongsForTests({
      left: 17,
      subscribed: true,
      renewsAt: null,
      perPeriod: 20,
    })
    const pushSettings = vi.fn()
    const unregister = registerShellApi({ pushSettings })
    try {
      mount()
      const sheet = openOptions()

      expect(
        within(sheet)
          .getAllByRole('button')
          .map(
            (button) =>
              button.getAttribute('aria-label') ?? button.textContent?.trim(),
          ),
      ).toEqual(['Songs this month: 17 of 20 left', 'Guide', 'Settings'])
      fireEvent.click(
        within(sheet).getByRole('button', {
          name: 'Songs this month: 17 of 20 left',
        }),
      )

      // Settings itself, where Mercury Pitch Cloud keeps the count.
      expect(pushSettings).toHaveBeenCalledWith()
      expect(
        screen.queryByRole('dialog', { name: 'Studio options' }),
      ).toBeNull()
    } finally {
      unregister()
    }
  })
})
