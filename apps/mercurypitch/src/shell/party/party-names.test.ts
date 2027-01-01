import { afterEach, describe, expect, it } from 'vitest'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { lookupVideo } from '../../../../../workers/party-worker/src/oembed'
import { cleanName } from '../../../../../workers/party-worker/src/party-core'
import { item } from './party.test-fixtures'
import { shownName, shownSinger, shownTitle } from './party-names'

const video = (title: string) =>
  item('a', { media: { kind: 'youtube', id: 'abcdefghijk' }, title })

afterEach(() => {
  setAppLocale('en')
})

describe('a name or title in the party', () => {
  it('stays as it was typed', () => {
    expect(shownName('Ana')).toBe('Ana')
    expect(shownSinger(item('a'))).toBe('Ana')
    expect(shownTitle(video('Copper Kites'))).toBe('Copper Kites')
  })

  // The server's real words, so that a new one there fails here. Its mark for
  // a song nobody has yet is held by its own test (party-playlist.test.ts).
  it("is in the app's language where the server wrote it", async () => {
    const nameless = cleanName(' ')
    const lookup = await lookupVideo('abcdefghijk', async () =>
      Response.json({}),
    )
    if (!lookup.ok) throw new Error(lookup.reason)

    await loadLocale('es')
    setAppLocale('es')
    expect(shownName(nameless)).toBe('Sin nombre')
    expect(shownSinger(item('a', { guestName: nameless }))).toBe('Sin nombre')
    expect(shownSinger(item('a', { unassigned: true }))).toBe('Sin asignar')
    expect(shownTitle(video(lookup.title))).toBe('Vídeo de YouTube')
  })
})
