// ============================================================
// Lyrics controller — repeated blocks marked by screen row (canonical index)
// ============================================================

import { createRoot } from 'solid-js'
import { describe, expect, it } from 'vitest'
import { saveLyricsToDb } from '@/db/services/lyrics-db-service'
import { selectActiveItem } from '@/lib/canonical-lrc'
import { useStemMixerLyricsController } from './useStemMixerLyricsController'

function makeController(sessionId: string, duration = 120) {
  return useStemMixerLyricsController({
    sessionId,
    songTitle: 'Copper Kites',
    duration: () => duration,
    playing: () => false,
    elapsed: () => 0,
    seekToWithWindow: () => {},
  })
}

describe('repeated blocks in a song with an intro or earlier rests', () => {
  it('delays the rest after a repeated block marked by screen row after an intro', async () => {
    const sessionId = 'repeat-block-after-intro'
    await saveLyricsToDb(sessionId, {
      text: [
        '[00:12.00] Copper kites',
        '[00:15.00] Velvet moth',
        '[00:50.00] Pickled thunder',
      ].join('\n'),
      format: 'lrc',
      filename: 'kites.lrc',
    })

    await createRoot(async (dispose) => {
      const ctl = makeController(sessionId)
      await ctl.loadLyrics()

      // Canonical rows: 0=intro rest, 1=Copper kites (lrc 0), 2=Velvet moth
      // (lrc 1), 3=mid-song rest (32.5..50), 4=Pickled thunder (lrc 2).
      const beforeRest = ctl.canonicalLrcLines()[3]
      expect(beforeRest.type).toBe('rest')
      expect(beforeRest.gapStart).toBeCloseTo(32.5, 1)

      // Mark rows 1 and 2 as a x2 block, just as the panel click handler does.
      ctl.setMarkStartLine(1)
      ctl.setMarkEndLine(3)
      ctl.handleMarkBlock('Chorus', 2)

      const afterRest = ctl.canonicalLrcLines()[3]
      // One extra 6s pass ((15 - 12) * 2 / 1) pushes 32.5 -> 38.5.
      expect(afterRest.gapStart).toBeCloseTo(38.5, 1)
      expect(selectActiveItem(ctl.canonicalLrcLines(), 35)).toMatchObject({
        index: 2,
        kind: 'line',
      })
      dispose()
    })
  })

  it('delays the rest after a repeated block that sits past both an intro and a mid-song rest', async () => {
    const sessionId = 'repeat-block-past-two-rests'
    await saveLyricsToDb(sessionId, {
      text: [
        '[00:10.00] Opening verse',
        '[00:40.00] Chorus one',
        '[00:44.00] Chorus two',
        '[01:20.00] Closing verse',
      ].join('\n'),
      format: 'lrc',
      filename: 'two-rests.lrc',
    })

    await createRoot(async (dispose) => {
      const ctl = makeController(sessionId)
      await ctl.loadLyrics()

      // Canonical: 0=intro, 1=Opening (lrc 0), 2=rest, 3=Chorus one (lrc 1),
      // 4=Chorus two (lrc 2), 5=rest (62..80), 6=Closing (lrc 3).
      expect(ctl.canonicalLrcLines()[3].text).toBe('Chorus one')
      expect(ctl.canonicalLrcLines()[4].text).toBe('Chorus two')
      expect(ctl.canonicalLrcLines()[5].type).toBe('rest')
      const before = ctl.canonicalLrcLines()[5].gapStart!

      ctl.setMarkStartLine(3)
      ctl.setMarkEndLine(5)
      ctl.handleMarkBlock('Chorus', 2)

      // One extra 8s pass ((44 - 40) * 2 / 1) pushes 62 -> 70.
      expect(ctl.canonicalLrcLines()[5].gapStart).toBeCloseTo(before + 8, 1)
      dispose()
    })
  })

  it('delays an explicit rest after a single-line repeated block following an intro', async () => {
    const sessionId = 'repeat-block-single-line-explicit-rest'
    await saveLyricsToDb(sessionId, {
      text: [
        '[00:12.00] Copper kites',
        '[00:15.00] ~Rest~',
        '[00:45.00] Velvet moth',
      ].join('\n'),
      format: 'lrc',
      filename: 'single-line.lrc',
    })

    await createRoot(async (dispose) => {
      const ctl = makeController(sessionId)
      await ctl.loadLyrics()

      // Canonical: 0=intro rest, 1=Copper kites (lrc 0), 2=explicit rest (lrc 1, 15..45)
      expect(ctl.canonicalLrcLines()[2].gapStart).toBeCloseTo(15, 1)

      ctl.setMarkStartLine(1)
      ctl.setMarkEndLine(2)
      ctl.handleMarkBlock('Refrain', 2)

      // One extra 3s pass (12 -> 15) pushes 15 -> 18.
      expect(ctl.canonicalLrcLines()[2].gapStart).toBeCloseTo(18, 1)
      dispose()
    })
  })

  it('still honours a legacy block marked before the lyrics were timed', async () => {
    const sessionId = 'repeat-block-legacy-pre-timed'
    await saveLyricsToDb(sessionId, {
      text: [
        '[00:12.00] Copper kites',
        '[00:15.00] Velvet moth',
        '[00:50.00] Pickled thunder',
      ].join('\n'),
      format: 'lrc',
      filename: 'legacy.lrc',
      blocks: [
        { id: 'b1', label: 'Chorus', lineIndices: [0, 1], repeatCount: 2 },
      ],
      blockInstances: { b1: [[0, 1]] },
    })

    await createRoot(async (dispose) => {
      const ctl = makeController(sessionId)
      await ctl.loadLyrics()

      // Row 0 is the synthetic intro rest, so [0, 1] falls back to LRC 0..2.
      expect(ctl.canonicalLrcLines()[3].gapStart).toBeCloseTo(38.5, 1)
      dispose()
    })
  })
})
