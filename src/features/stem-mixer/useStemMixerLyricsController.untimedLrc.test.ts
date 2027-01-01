// ============================================================
// Lyrics controller: .lrc files without timestamps
// ============================================================

import { createRoot } from 'solid-js'
import { describe, expect, it } from 'vitest'
import { saveLyricsToDb } from '@/db/services/lyrics-db-service'
import { useStemMixerLyricsController } from './useStemMixerLyricsController'

function makeController(sessionId: string) {
  return useStemMixerLyricsController({
    sessionId,
    songTitle: 'Copper Kites',
    duration: () => 60,
    playing: () => false,
    elapsed: () => 0,
    seekToWithWindow: () => {},
  })
}

describe('loading an .lrc file with no timestamps', () => {
  it('shows the lines as plain text on upload instead of an empty panel', () => {
    const untimed = ['Lantern under glass', '', 'Paper boats drift'].join('\n')

    createRoot((dispose) => {
      const ctl = makeController('untimed-lrc-upload')
      ctl.handleLyricsUpload({
        text: untimed,
        format: 'lrc',
        filename: 'copper-kites.lrc',
      })

      expect(ctl.lrcLines()).toEqual([])
      expect(ctl.lyricsLines()).toEqual([
        'Lantern under glass',
        'Paper boats drift',
      ])
      expect(
        ctl
          .displayLines()
          .filter((line) => !line.isBlank)
          .map((line) => line.text),
      ).toEqual(['Lantern under glass', 'Paper boats drift'])
      dispose()
    })
  })

  it('leaves out the tags about the file, and keeps a heading of the singer’s', async () => {
    const sessionId = 'untimed-lrc-tags'
    const tagged = [
      '[ti:Copper Kites]',
      '[ar: The Invented Band]',
      '[length:03:12]',
      '[Chorus: both]',
      'Lantern under glass',
    ].join('\n')
    const shown = ['[Chorus: both]', 'Lantern under glass']

    createRoot((dispose) => {
      const ctl = makeController(sessionId)
      ctl.handleLyricsUpload({ text: tagged, format: 'lrc', filename: 'a.lrc' })
      expect(ctl.lyricsLines()).toEqual(shown)
      expect(ctl.rawLyricsText().split('\n')).toEqual(shown)
      dispose()
    })

    // Saved whole by an earlier version of the app.
    await saveLyricsToDb(`${sessionId}-saved`, {
      text: tagged,
      format: 'lrc',
      filename: 'a.lrc',
    })
    await createRoot(async (dispose) => {
      const ctl = makeController(`${sessionId}-saved`)
      await ctl.loadLyrics()
      expect(ctl.lyricsLines()).toEqual(shown)
      dispose()
    })
  })

  it('still shows the lyrics when a previously saved untimed .lrc is reopened from storage', async () => {
    const sessionId = 'untimed-lrc-reopened'
    await saveLyricsToDb(sessionId, {
      text: 'Lantern under glass\nPaper boats drift',
      format: 'lrc',
      filename: 'copper-kites.lrc',
    })

    await createRoot(async (dispose) => {
      const ctl = makeController(sessionId)
      await ctl.loadLyrics()

      expect(ctl.lrcLines()).toEqual([])
      expect(ctl.lyricsLines()).toEqual([
        'Lantern under glass',
        'Paper boats drift',
      ])
      expect(ctl.displayLines().map((line) => line.text)).toEqual([
        'Lantern under glass',
        'Paper boats drift',
      ])
      dispose()
    })
  })
})
