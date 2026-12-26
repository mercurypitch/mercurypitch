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

  it('updates on-screen timings when a line is moved in the word editor', () => {
    const lrc = [
      '[00:10.00] Lantern [00:10.60] under [00:12.10] glass',
      '[00:16.00] Paper [00:16.35] boats [00:17.20] drift',
    ].join('\n')

    createRoot((dispose) => {
      const ctl = makeController('edit-mode-move-line')
      ctl.handleLyricsUpload({ text: lrc, format: 'lrc', filename: 'song.lrc' })

      ctl.toggleEditMode()
      ctl.handleLineTimeEdit(0, '00:12.00')
      ctl.handleSaveEdits()

      // Canonical 0 is the intro rest (0..12); canonical 1 is the moved line.
      const firstShown = ctl.stableParsedLyrics().get(1)
      expect(firstShown?.time).toBe(12)
      expect(firstShown?.wordTimes).toEqual([12, 12.6, 14.1])
      expect(ctl.rawLyricsText()).toContain(
        '[00:12.00] Lantern [00:12.60] under [00:14.10] glass',
      )
      dispose()
    })
  })

  it('updates on-screen word timings when a single word is edited', () => {
    const lrc = '[00:10.00] Lantern [00:10.60] under [00:12.10] glass'

    createRoot((dispose) => {
      const ctl = makeController('edit-mode-move-word')
      ctl.handleLyricsUpload({ text: lrc, format: 'lrc', filename: 'song.lrc' })

      ctl.toggleEditMode()
      ctl.handleWordTimeEdit(0, 1, '00:11.15')
      ctl.handleSaveEdits()

      const firstShown = ctl.stableParsedLyrics().get(1)
      expect(firstShown?.wordTimes).toEqual([10, 11.15, 12.1])
      dispose()
    })
  })

  it('keeps wordTimings aligned with sorted lines when a line is moved past another', () => {
    const lrc = [
      '[00:10.00] Lantern [00:10.60] under [00:12.10] glass',
      '[00:16.00] Paper [00:16.35] boats [00:17.20] drift',
    ].join('\n')

    createRoot((dispose) => {
      const ctl = makeController('edit-mode-reorder-lines')
      ctl.handleLyricsUpload({ text: lrc, format: 'lrc', filename: 'song.lrc' })

      ctl.toggleEditMode()
      ctl.handleLineTimeEdit(0, '00:22.00')
      ctl.handleSaveEdits()

      expect(ctl.lrcLines().map((l) => l.time)).toEqual([16, 22])
      expect(ctl.wordTimings()[0]).toEqual([16, 16.35, 17.2])
      expect(ctl.wordTimings()[1]).toEqual([22, 22.6, 24.1])
      expect(ctl.stableParsedLyrics().get(1)?.words).toEqual([
        'Paper',
        'boats',
        'drift',
      ])
      expect(ctl.stableParsedLyrics().get(2)?.words).toEqual([
        'Lantern',
        'under',
        'glass',
      ])
      dispose()
    })
  })
})
