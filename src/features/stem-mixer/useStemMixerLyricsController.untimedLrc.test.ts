// ============================================================
// Lyrics controller — .lrc files without timestamps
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
