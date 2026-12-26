// ============================================================
// Lyrics controller — word editor on word-timed imports
// ============================================================

import { createRoot } from 'solid-js'
import { describe, expect, it } from 'vitest'
import { useStemMixerLyricsController } from './useStemMixerLyricsController'

function makeController(sessionId: string) {
  return useStemMixerLyricsController({
    sessionId,
    songTitle: 'Lantern Glass',
    duration: () => 60,
    playing: () => false,
    elapsed: () => 0,
    seekToWithWindow: () => {},
  })
}

describe('word editor on a word-timed import', () => {
  it('keeps imported inline word times intact when opened and saved without changes', () => {
    const lrc = [
      '[00:10.00] Lantern [00:10.60] under [00:12.10] glass',
      '[00:16.00] Paper [00:16.35] boats [00:17.20] drift',
    ].join('\n')

    createRoot((dispose) => {
      const ctl = makeController('edit-mode-no-change-square')
      ctl.handleLyricsUpload({ text: lrc, format: 'lrc', filename: 'song.lrc' })

      ctl.toggleEditMode()
      expect(ctl.editBuffer()[0]).toEqual([10, 10.6, 12.1])
      expect(ctl.editBuffer()[1]).toEqual([16, 16.35, 17.2])

      ctl.handleSaveEdits()
      expect(ctl.wordTimings()[0]).toEqual([10, 10.6, 12.1])
      expect(ctl.wordTimings()[1]).toEqual([16, 16.35, 17.2])
      dispose()
    })
  })

  it('keeps angle-bracket A2 word times intact when opened and saved without changes', () => {
    const lrc = [
      '[00:10.00] <00:10.25> Lantern <00:10.60> under <00:12.10> glass <00:13.00>',
      '[00:16.00] <00:16.00> Paper <00:16.35> boats',
    ].join('\n')

    createRoot((dispose) => {
      const ctl = makeController('edit-mode-no-change-angle')
      ctl.handleLyricsUpload({ text: lrc, format: 'lrc', filename: 'a2.lrc' })

      ctl.toggleEditMode()
      expect(ctl.editBuffer()[0]).toEqual([10.25, 10.6, 12.1])
      expect(ctl.editBuffer()[1]).toEqual([16, 16.35])

      ctl.handleSaveEdits()
      expect(ctl.wordTimings()[0]).toEqual([10.25, 10.6, 12.1])
      expect(ctl.wordTimings()[1]).toEqual([16, 16.35])
      dispose()
    })
  })

  it('skips explicit rest lines when populating the edit buffer', () => {
    const lrc = [
      '[00:10.00] Lantern [00:10.60] under',
      '[00:14.00] ~Rest~',
      '[00:20.00] Paper [00:20.50] boats',
    ].join('\n')

    createRoot((dispose) => {
      const ctl = makeController('edit-mode-skips-rest')
      ctl.handleLyricsUpload({ text: lrc, format: 'lrc', filename: 'rest.lrc' })

      ctl.toggleEditMode()
      expect(ctl.editBuffer()[0]).toEqual([10, 10.6])
      expect(ctl.editBuffer()[1]).toBeUndefined()
      expect(ctl.editBuffer()[2]).toEqual([20, 20.5])
      dispose()
    })
  })
})
