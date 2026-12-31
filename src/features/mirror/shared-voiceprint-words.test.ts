// ============================================================
// A voiceprint that somebody sent, in the reader's words
// ============================================================
//
// The page says it from messages; the preview of the same link is written by
// the site's worker, which reads none and stays in English. In English the
// two have to agree, so the page's words are held to the preview's here.

import { describe, expect, it } from 'vitest'
import { formatSpan, sharedRangeNotes, sharedVoiceprintTitle, } from '@/lib/mirror/shared-voiceprint'
import { theirRange, theirSpan, theirTitle } from './shared-voiceprint-words'

describe('theirTitle', () => {
  it('speaks of the sender in the third person, where the preview is the sender talking', () => {
    // "A voiceprint" under "Someone sent you this" was the one that read
    // like a placeholder.
    expect(theirTitle({ lo: 48, tw: 'David Bowie' })).toBe(
      'David Bowie is their voice twin',
    )
    expect(theirTitle({ lo: 48 })).toBe('Their voiceprint')
    expect(theirTitle({ lo: 48, n: '', tw: '' })).toBe('Their voiceprint')
  })

  it('says of a sender with a name what the preview says', () => {
    const named = { lo: 48, n: 'Marko' }
    const namedTwin = { ...named, tw: 'David Bowie' }

    expect(theirTitle(named)).toBe("Marko's voiceprint")
    expect(theirTitle(named)).toBe(sharedVoiceprintTitle(named))
    expect(theirTitle(namedTwin)).toBe("David Bowie is Marko's voice twin")
    expect(theirTitle(namedTwin)).toBe(sharedVoiceprintTitle(namedTwin))
  })
})

describe('the numbers of the link', () => {
  it('names the range as the preview does, a fraction rounded', () => {
    const fraction = { lo: 47.6, hi: 74.2 }

    expect(theirRange({ lo: 48, hi: 74 })).toBe('C3 to D5')
    expect(theirRange(fraction)).toBe(sharedRangeNotes(fraction))
    expect(theirRange({ lo: 48 })).toBeNull()
  })

  it('counts the span as the preview does, up to three octaves', () => {
    expect(theirSpan({ st: 26 })).toBe('2 octaves + 2 semitones')
    expect(theirSpan({ st: 13 })).toBe('1 octave + 1 semitone')
    for (let semitones = 0; semitones <= 36; semitones++) {
      expect(theirSpan({ st: semitones })).toBe(formatSpan(semitones))
    }
    expect(theirSpan({})).toBeNull()
  })
})
