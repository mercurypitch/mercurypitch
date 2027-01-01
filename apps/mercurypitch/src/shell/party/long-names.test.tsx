// ============================================================
// Names far too long, in everything the app shows of a party
// ============================================================
//
// The app's part of the walk in workers/party-worker/scripts/
// long-names.test.mjs: each place that shows a song's or a guest's name cuts
// it with an ellipsis, and a new place that doesn't fails here.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { LONG_NAMES, placesNamed, uncutNames, } from '../../../../../workers/party-worker/client/testing/long-names'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { resetRunShell } from '../run-shell-store'
import { FakeSocket, item, ME, OTHER, settle, state, stubServer, } from './party.test-fixtures'
import { leaveParty } from './party-session'
import { PartyScreen } from './PartyScreen'
import { PartySign } from './PartySign'

vi.mock('@/lib/native-build', async (original) => ({
  ...(await original<Record<string, unknown>>()),
  UVR_ORIGIN: 'https://party.example',
  PARTY_HOST: true,
}))

const shelf = vi.hoisted(() => ({ title: '', packed: () => {} }))
vi.mock('../../../../../workers/party-worker/stage/phone-songs', () => ({
  phoneSongs: {
    library: async () => [
      {
        id: 'song-x',
        title: shelf.title,
        duration: 201,
        hasLyrics: true,
        inDrive: false,
      },
    ],
    take: (id: string) =>
      new Promise((done) => {
        shelf.packed = () =>
          done({ ok: true, song: { id, title: shelf.title, bytes: 1 } })
      }),
    songIds: () => ['song-x'],
    prune: () => undefined,
    forget: () => undefined,
    send: () => null,
  },
}))

const ROOT = resolve(__dirname, '../../../../..')
const sheet = (path: string): string =>
  readFileSync(resolve(ROOT, path), 'utf8')
/** A module's classes have a hash in the page (`_sheetTitle_1a2b`). */
const moduleSheet = (path: string): string =>
  sheet(path).replace(/\.([a-zA-Z][\w-]*)(?=[^{}]*\{)/g, '[class*="$1"]')

const CSS = [
  sheet('apps/mercurypitch/src/shell/party/party.css'),
  moduleSheet('src/components/room-stage/room-sheet.module.css'),
  moduleSheet('src/components/ConfirmDialog.module.css'),
].join('\n')

const at = (id: string): HTMLElement | null =>
  document.querySelector<HTMLElement>(`[data-testid="${id}"]`)

let view: RenderedShell | null = null

beforeEach(() => {
  localStorage.clear()
  stubServer()
})
afterEach(() => {
  view?.unmount()
  view = null
  leaveParty()
  resetRunShell()
  vi.unstubAllGlobals()
})

function type(id: string, value: string): void {
  const input = at(id) as HTMLInputElement
  input.value = value
  input.dispatchEvent(new InputEvent('input', { bubbles: true }))
}

describe.each(Object.entries(LONG_NAMES))('a %s name', (_, name) => {
  const song = (id: string, over = {}) =>
    item(id, { title: name, guestName: name, by: name, ...over })
  const room = state({
    guests: [
      { id: ME, name, isHost: true, online: true },
      { id: OTHER, name, isHost: false, online: false },
    ],
    current: song('a'),
    queue: [song('b'), song('c', { guestId: OTHER, arrival: 'missing' })],
  })

  it('is cut on the strip, the stage, the queue, the sheets and the question', async () => {
    shelf.title = name
    const [isIn, setIn] = createSignal(false)
    view = renderShell(() => (
      <>
        {isIn() ? <PartySign /> : null}
        <PartyScreen />
      </>
    ))
    type('party-code', 'abcd-2345')
    type('party-name', 'Ana')
    at('party-join-button')?.click()
    await settle()
    const socket = FakeSocket.last
    socket.open()
    socket.says({ t: 'welcome', role: 'guest', guestId: ME, api: '' })
    setIn(true)

    const found: Record<string, string[]> = {}
    const look = async (step: string): Promise<void> => {
      await settle()
      const uncut = uncutNames(CSS, '.mp-sr-only')
      if (uncut.length > 0) found[step] = uncut
    }

    socket.says({ t: 'state', s: room })
    await look('a song is on')
    // The strip, the stage's two, two rows of two, and two guests.
    expect(placesNamed()).toBe(9)

    socket.says({
      t: 'state',
      s: { ...room, current: song('a', { guestId: OTHER }) },
    })
    await look('somebody else sings')
    expect(placesNamed()).toBe(10)

    at('party-more')?.click()
    await look('a song of the queue')
    expect(at('party-song-menu')?.textContent).toContain(name)

    at('party-add')?.click()
    await look('the songs on this phone')
    expect(at('party-pick-song')?.textContent).toContain(name)

    at('party-pick-song')?.click()
    await look('the song gets ready')
    expect(at('party-picked')?.textContent).toContain(name)
    shelf.packed()

    at('party-skip')?.click()
    await look('Skip')
    expect(at('confirm-overlay')?.textContent).toContain(name)

    const history = [{ ...song('a'), ended: 'sung' as const, score: 80 }]
    socket.says({
      t: 'state',
      s: {
        ...room,
        current: null,
        history,
        after: { itemId: 'a', kind: 'held', revealMs: 0 },
      },
    })
    await look('between two songs')
    expect(found).toEqual({})
  })

  it('is cut in a question’s own title, with its quotes', async () => {
    view = renderShell(() => (
      <ConfirmDialog
        open
        title={
          <>
            Delete "<strong>{name}</strong>"?
          </>
        }
        message={
          <>
            Delete <strong>{name}</strong>?
          </>
        }
        onConfirm={() => undefined}
        onCancel={() => undefined}
      />
    ))
    await settle()
    expect(placesNamed()).toBe(2)
    expect(uncutNames(CSS, '.mp-sr-only')).toEqual([])
  })
})
