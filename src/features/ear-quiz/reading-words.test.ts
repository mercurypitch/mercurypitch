import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { RoundId } from '@/lib/ear/quiz-rounds'
import { MESSAGES as DE } from './ear-quiz.messages.de'
import { MESSAGES as ES } from './ear-quiz.messages.es'
import { MESSAGES as FR } from './ear-quiz.messages.fr'
import { MESSAGES as HR } from './ear-quiz.messages.hr'
import { MESSAGES as IT } from './ear-quiz.messages.it'
import { bandWords, likeWords, readingWords, shareWords, valueWords, } from './reading-words'

const EAR = { cents: 12, ms: 18, notes: 6 }

describe('the words of a reading', () => {
  it('says "about" of what was estimated and not of what was counted', () => {
    expect(readingWords(EAR, 'tones')).toBe('About 12 cents')
    expect(readingWords(EAR, 'clicks')).toBe('About 18 ms')
    expect(readingWords(EAR, 'tune')).toBe('6 notes')
  })

  it('shows the band in the same unit, and says what the unit is', () => {
    expect(bandWords('clicks', { low: 11, high: 29 })).toBe(
      'Most likely between 11 and 29 ms. A film frame lasts 42\u00a0ms.',
    )
    expect(bandWords('tones', { low: 6, high: 26 })).toBe(
      'Most likely between 6 and 26 cents. A piano step, one key to the next, is 100\u00a0cents.',
    )
  })

  it('claims no upper end for an ear that missed the widest gap asked', () => {
    expect(readingWords({ ...EAR, ms: 200 }, 'clicks')).toBe('200 ms or more')
    expect(readingWords({ ...EAR, cents: 200 }, 'tones')).toBe(
      '200 cents or more',
    )
    expect(bandWords('clicks', { low: 115, high: 200 })).toBe(
      'Most likely 115 ms or more. A film frame lasts 42\u00a0ms.',
    )
    // The reading has said it already.
    expect(bandWords('clicks', { low: 200, high: 200 })).toBeNull()
  })

  it("sets each reading against a piano's step, a second or a song", () => {
    const pitch = (cents: number): string =>
      likeWords({ ...EAR, cents }, 'tones', 'yours')
    expect(pitch(6)).toBe('You hear gaps down to 1/17 of a piano step')
    expect(pitch(50)).toBe('You hear gaps down to 1/2 of a piano step')
    expect(pitch(90)).toBe('You hear gaps of about one piano step')
    expect(pitch(170)).toBe('You hear gaps wider than a piano step')
    expect(likeWords({ ...EAR, ms: 26 }, 'clicks', 'yours')).toBe(
      'You catch a click 26 thousandths of a second off the beat',
    )
    expect(likeWords({ ...EAR, ms: 200 }, 'clicks', 'yours')).toBe(
      'You catch a click that is far off the beat',
    )
    expect(likeWords(EAR, 'tune', 'yours')).toBe(
      'You remember a tune as long as “Happy birthday to you”',
    )
  })

  it("says whose reading it is, for every reading there can be: yours, or the sender's", () => {
    const check = (ear: typeof EAR, round: RoundId): void => {
      const [yours, theirs] = (['yours', 'theirs'] as const).map((whose) =>
        likeWords(ear, round, whose),
      )
      expect(yours).toMatch(/^You (hear|catch|remember|have) /u)
      expect(theirs).toMatch(/^(Hears|Catches|Remembers|Has) /u)
      // The same of both.
      const rest = (line: string): string => line.replace(/^You \w+|^\w+/u, '')
      expect(rest(yours)).toBe(rest(theirs))
    }
    for (let n = 1; n <= 200; n++) {
      check({ ...EAR, cents: n }, 'tones')
      check({ ...EAR, ms: n }, 'clicks')
    }
    for (let notes = 2; notes <= 9; notes++) check({ ...EAR, notes }, 'tune')
  })

  it('counts the notes of the song it names', () => {
    // One word a syllable, as each is sung on one note.
    const songs: Record<number, string> = {
      3: 'Three blind mice',
      4: 'Here comes the bride',
      5: 'Row, row, row your boat',
      6: 'Hap py birth day to you',
      7: 'Ma ry had a lit tle lamb',
      8: 'We wish you a mer ry Christ mas',
      9: 'My Bon nie lies o ver the o cean',
    }
    for (const [notes, song] of Object.entries(songs)) {
      expect(song.split(' ')).toHaveLength(Number(notes))
      const plain = (text: string): string =>
        text.toLowerCase().replace(/[^a-z]/gu, '')
      expect(
        plain(likeWords({ ...EAR, notes: Number(notes) }, 'tune', 'yours')),
      ).toContain(plain(song))
    }
  })

  it('says a tune was never caught, on its own and after a word', () => {
    const none = { ...EAR, notes: 2 }
    expect(readingWords(none, 'tune')).toBe('Under 3 notes')
    expect(valueWords('tune', 2)).toBe('under 3 notes')
    expect(likeWords(none, 'tune', 'yours')).toBe(
      'You have yet to catch a three-note tune',
    )
  })
})

describe('the songs of a translation', () => {
  /** A glossary's table of them: the notes, the title, each note as sung. */
  const written = (language: string): string[][] =>
    readFileSync(
      resolve(__dirname, `../../../docs/i18n/glossary-${language}.md`),
      'utf8',
    )
      .split('\n### 4.7 The Ear Quiz\n')[1]
      .split('\n')
      .flatMap((line) => {
        const row = /^\| (\d) +\| `([^`]+)`[^|]*\| ([^|]+) \|$/u.exec(line)
        return row === null ? [] : [row.slice(1).map((cell) => cell.trim())]
      })
  const title = (song: string): string =>
    song
      .replace(/[«»„“”]/gu, '')
      .replace(/\u00a0/gu, ' ')
      .trim()

  it.each(Object.entries({ es: ES, de: DE, fr: FR, it: IT, hr: HR }))(
    'have as many notes as they stand for, in %s',
    (language, { song }) => {
      const rows = written(language)
      expect(rows.map(([notes, name]) => [notes, title(name)])).toEqual(
        Object.entries(song.cases).map(([notes, name]) => [notes, title(name)]),
      )
      for (const [notes, name, sung] of rows) {
        expect(sung.split(' '), name).toHaveLength(Number(notes))
      }
    },
  )
})

describe('half of a piano step, in a translation', () => {
  // `medio semitono` and `ein halber Halbton`, not "1/2 de semitono", in every
  // sentence that says how far apart two tones are.
  it.each(Object.entries({ es: ES, de: DE, fr: FR, it: IT, hr: HR }))(
    'is said in words, in %s',
    (_, words) => {
      const half = [
        words.higherBy.cases.half,
        words.pitchWideYou.cases.half,
        words.pitchWideThey.cases.half,
      ]
      for (const text of half) expect(text).not.toMatch(/\d/u)
      expect(new Set(half).size).toBe(half.length)
    },
  )
})

describe('the words that go with the card', () => {
  const LINK = 'https://example.test/ear-quiz'
  const said = (ear: Partial<typeof EAR>): string =>
    shareWords({ cents: 40, ms: 60, notes: 4, ...ear }, LINK)

  it('boasts of the round that went best, and dares a friend', () => {
    expect(said({ cents: 6 })).toBe(
      `I can hear two notes 1/17 of a piano step apart. Can you beat my ear? ${LINK}`,
    )
    expect(said({ ms: 12 })).toBe(
      `I can hear a click 12 thousandths of a second off the beat. Can you beat my ear? ${LINK}`,
    )
    expect(said({ notes: 8 })).toBe(
      `I caught one changed note in a tune of 8 notes. Can you beat my ear? ${LINK}`,
    )
  })

  it('tells the joke and no number for an ear that found it all hard', () => {
    expect(said({})).toMatch(/^I have a cat's ear\./u)
    expect(said({ cents: 190, ms: 200, notes: 2 })).toContain(LINK)
  })
})
