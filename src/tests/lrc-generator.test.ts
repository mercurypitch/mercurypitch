// ============================================================
// LRC Generator Tests — REQ-UV-039 through REQ-UV-045
// ============================================================

import { describe, expect, it } from 'vitest'
import type { CanonicalLrcEntry } from '@/features/stem-mixer/types'
import { buildCanonicalEntries } from '@/lib/canonical-lrc'
import { buildEnhancedLrc, buildLrcText, buildWordLevelLrc, enhancedLrcEntriesFromPlainLines, estimateUnmappedTimes, formatTimeLrc, } from '@/lib/lrc-generator'
import { parseLrcFile, parseLrcWordTimings } from '@/lib/lyrics-service'

// ── REQ-UV-043: LRC Gen Finish — formatTimeLrc ──────────────────

describe('formatTimeLrc', () => {
  it('formats whole seconds', () => {
    expect(formatTimeLrc(0)).toBe('00:00.00')
    expect(formatTimeLrc(5)).toBe('00:05.00')
  })

  it('formats minutes and seconds', () => {
    expect(formatTimeLrc(65)).toBe('01:05.00')
    expect(formatTimeLrc(125.5)).toBe('02:05.50')
  })

  it('handles fractional seconds with precision', () => {
    expect(formatTimeLrc(12.34)).toBe('00:12.34')
    expect(formatTimeLrc(12.345)).toBe('00:12.35') // rounds to 2 decimal places
  })

  it('pads minutes to two digits', () => {
    expect(formatTimeLrc(3700)).toBe('61:40.00')
  })

  it('rolls a time that rounds up to a full minute into the next minute', () => {
    expect(formatTimeLrc(59.996)).toBe('01:00.00')
    expect(formatTimeLrc(119.994)).toBe('01:59.99')
  })

  it('writes every other time as it always did', () => {
    // 0.015 is a little less than that as a float, and was always written down.
    expect(formatTimeLrc(0.015)).toBe('00:00.01')
    expect(formatTimeLrc(65.015)).toBe('01:05.02')
  })
})

// ── estimateUnmappedTimes ─────────────────────────────────────

describe('estimateUnmappedTimes', () => {
  it('returns copy when all lines are mapped', () => {
    const lineTimes: (number | undefined)[] = [1, 5, 10]
    const result = estimateUnmappedTimes(lineTimes, ['a', 'b', 'c'], 10)
    expect(result).toEqual([1, 5, 10])
  })

  it('distributes unmapped lines proportionally between last mapped and song end', () => {
    // Last mapped at index 0 (time 2), duration 10s, one unmapped at index 1
    const lineTimes: (number | undefined)[] = [2, undefined]
    const result = estimateUnmappedTimes(lineTimes, ['a', 'b'], 10)
    // gap = 10 - 2 = 8, pos=0, pos+1 = 1, count = 2 => 2 + 8 * (1/2) = 6
    expect(result[0]).toBe(2)
    expect(result[1]).toBe(6)
  })

  it('spreads multiple unmapped lines evenly', () => {
    const lineTimes: (number | undefined)[] = [2, undefined, undefined]
    const result = estimateUnmappedTimes(lineTimes, ['a', 'b', 'c'], 10)
    expect(result[0]).toBe(2)
    // Two unmapped: pos 0 gets 1/3 of gap, pos 1 gets 2/3
    // gap = 8, pos 0: 2 + 8*(1/3) ≈ 4.667, pos 1: 2 + 8*(2/3) ≈ 7.333
    expect(result[1]).toBeCloseTo(4.667, 2)
    expect(result[2]).toBeCloseTo(7.333, 2)
  })

  it('handles all lines unmapped', () => {
    const lineTimes: (number | undefined)[] = [undefined, undefined, undefined]
    const result = estimateUnmappedTimes(lineTimes, ['a', 'b', 'c'], 30)
    // lastMappedIdx = -1, lastMappedTime = 0, gap = 30
    // 3 unmapped: pos 0: 0+30*(1/4)=7.5, pos 1: 0+30*(2/4)=15, pos 2: 0+30*(3/4)=22.5
    expect(result[0]).toBeCloseTo(7.5, 1)
    expect(result[1]).toBeCloseTo(15, 1)
    expect(result[2]).toBeCloseTo(22.5, 1)
  })

  it('uses fallback duration when duration is 0', () => {
    const lineTimes: (number | undefined)[] = [2, undefined, undefined]
    // lastMappedTime = 2, duration = 0 => songEnd = 2 + 2*4 = 10
    const result = estimateUnmappedTimes(lineTimes, ['a', 'b', 'c'], 0)
    expect(result[0]).toBe(2)
    // gap = 10 - 2 = 8, 2 unmapped: pos 0->2+8*(1/3)≈4.667, pos 1->2+8*(2/3)≈7.333
    expect(result[1]).toBeCloseTo(4.667, 2)
    expect(result[2]).toBeCloseTo(7.333, 2)
  })

  it('handles empty lines array gracefully', () => {
    const result = estimateUnmappedTimes([], [], 10)
    expect(result).toEqual([])
  })
})

// ── REQ-UV-043: LRC Gen Finish — buildLrcText ────────────────────

describe('buildLrcText (REQ-UV-043)', () => {
  it('returns empty string for empty lines', () => {
    const result = buildLrcText({
      lines: [],
      lineTimes: [],
      wordTimings: {},
      duration: 0,
    })
    expect(result).toBe('')
  })

  it('builds LRC with timestamps for mapped lines', () => {
    const result = buildLrcText({
      lines: ['Hello world', 'Goodbye world'],
      lineTimes: [5, 15],
      wordTimings: {},
      duration: 20,
    })
    expect(result).toBe('[00:05.00] Hello world\n[00:15.00] Goodbye world')
  })

  it('uses [00:00.00] for unmapped lines without duration', () => {
    const result = buildLrcText({
      lines: ['Hello', 'World'],
      lineTimes: [undefined, undefined],
      wordTimings: {},
      duration: 0,
    })
    // All unmapped, duration=0 => fallback songEnd = 0 + 2*4 = 8
    // pos 0: 0+8*(1/3)=2.667, pos 1: 0+8*(2/3)=5.333
    expect(result).toContain('[00:02.67] Hello')
    expect(result).toContain('[00:05.33] World')
  })

  it('creates Rest markers for blank lines', () => {
    const result = buildLrcText({
      lines: ['First line', '', 'Third line'],
      lineTimes: [2, 6, 10],
      wordTimings: {},
      duration: 12,
    })
    expect(result).toBe(
      '[00:02.00] First line\n[00:06.00] ~Rest~\n[00:10.00] Third line',
    )
  })

  it('estimates times for unmapped blank lines and produces Rest markers', () => {
    const result = buildLrcText({
      lines: ['First', '', 'Third'],
      lineTimes: [2, undefined, undefined],
      wordTimings: {},
      duration: 0,
    })
    // Unmapped lines get estimated proportional times (lastMappedTime=2, songEnd=10)
    // Blank line at index 1 gets an estimated time → produces Rest marker
    expect(result).toContain('First')
    expect(result).toContain('~Rest~')
    expect(result).toContain('Third')
  })

  it('preserves all mapped lines including blanks with times', () => {
    const result = buildLrcText({
      lines: ['A', '', 'B'],
      lineTimes: [1, 2, 3],
      wordTimings: {},
      duration: 3,
    })
    const lines = result.split('\n')
    expect(lines).toHaveLength(3)
    expect(lines[0]).toContain('A')
    expect(lines[1]).toContain('~Rest~')
    expect(lines[2]).toContain('B')
  })
})

// ── buildWordLevelLrc ──────────────────────────────────────────

describe('buildWordLevelLrc', () => {
  it('builds word-level LRC with per-word timestamps', () => {
    const result = buildWordLevelLrc(['Hello world'], { 0: [1.5, 2.5] })
    expect(result).toBe('[00:01.50] Hello [00:02.50] world')
  })

  it('falls back to [00:00.00] for lines without word timings', () => {
    const result = buildWordLevelLrc(['Hello world'], {})
    expect(result).toBe('[00:00.00] Hello world')
  })

  it('omits blank lines from output', () => {
    const result = buildWordLevelLrc(['First', '', 'Third'], { 0: [1], 2: [3] })
    expect(result).toBe('[00:01.00] First\n[00:03.00] Third')
  })

  it('handles undefined word times by omitting timestamp for that word', () => {
    const result = buildWordLevelLrc(['Hello world'], { 0: [1.0, undefined] })
    expect(result).toBe('[00:01.00] Hello world')
  })
})

// ── buildEnhancedLrc (REQ-LYR-017) ─────────────────────────────

/**
 * A sung line as the canonical builder makes one. Its row on screen is another
 * number than its line in the file, as it is after an invented rest.
 */
function sung(
  lrcIndex: number,
  time: number,
  text: string,
  wordTimes?: number[],
): CanonicalLrcEntry {
  return {
    type: 'line',
    lrcIndex,
    canonicalIndex: lrcIndex + 1,
    time,
    text,
    words: text.split(' '),
    wordTimes,
  }
}

/** A rest row; `lrcIndex < 0` makes it one the builder invented. */
function rest(lrcIndex: number, time: number): CanonicalLrcEntry {
  return {
    type: 'rest',
    lrcIndex,
    canonicalIndex: Math.max(0, lrcIndex),
    time,
    text: '~Rest~',
    words: [],
  }
}

/** Sparse word times: `at(2, 9.4)` is a third word with a time, the others without. */
function at(index: number, time: number): number[] {
  const times: number[] = []
  times[index] = time
  return times
}

describe('buildEnhancedLrc (REQ-LYR-017)', () => {
  it('stamps each timed word in angle brackets after the line stamp', () => {
    const out = buildEnhancedLrc([
      sung(0, 12, 'Copper kites drift', [12, 12.5, 13.1]),
    ])
    expect(out).toBe(
      '[00:12.00]<00:12.00>Copper <00:12.50>kites <00:13.10>drift',
    )
  })

  it('writes a line without word times as plain text after its stamp', () => {
    expect(buildEnhancedLrc([sung(0, 12, 'Copper kites drift')])).toBe(
      '[00:12.00]Copper kites drift',
    )
  })

  it('gives a word with no time of its own no stamp', () => {
    const starts: number[] = []
    starts[1] = 12.5
    const out = buildEnhancedLrc([sung(0, 12, 'Copper kites drift', starts)])
    expect(out).toBe('[00:12.00]Copper <00:12.50>kites drift')
  })

  it('writes a rest as a bare stamp and leaves invented rests out', () => {
    const out = buildEnhancedLrc([
      rest(-1, 0),
      sung(0, 8, 'Velvet moth parade'),
      rest(1, 14.2),
      sung(2, 40, 'Pickled thunder hums'),
    ])
    expect(out).toBe(
      [
        '[00:08.00]Velvet moth parade',
        '[00:14.20]',
        '[00:40.00]Pickled thunder hums',
      ].join('\n'),
    )
    expect(out).not.toContain('~Rest~')
  })

  it('writes a blank timed line as a rest, one stamp for the whole silence', () => {
    const blank = (i: number, time: number): CanonicalLrcEntry => ({
      ...sung(i, time, ''),
      words: [],
    })
    expect(
      buildEnhancedLrc([
        sung(0, 5, 'Velvet moth'),
        blank(1, 9),
        blank(2, 11),
        sung(3, 20, 'Copper kites'),
      ]),
    ).toBe('[00:05.00]Velvet moth\n[00:09.00]\n[00:20.00]Copper kites')
  })

  it("marks a line's authored end when the next line is a second or more away", () => {
    const out = buildEnhancedLrc(
      [
        sung(0, 12, 'Copper kites drift', [12, 12.5, 13.1]),
        sung(1, 14.6, 'Velvet moth', [14.6, 15]),
      ],
      { wordEndTimings: { 0: at(2, 13.6) } },
    )
    expect(out).toBe(
      [
        '[00:12.00]<00:12.00>Copper <00:12.50>kites <00:13.10>drift',
        '[00:13.60]',
        '[00:14.60]<00:14.60>Velvet <00:15.00>moth',
      ].join('\n'),
    )
  })

  it('leaves the end unmarked when the next line follows within a second', () => {
    const out = buildEnhancedLrc(
      [
        sung(0, 12, 'Copper kites drift', [12, 12.5, 13.1]),
        sung(1, 14.5, 'Velvet moth', [14.5, 15]),
      ],
      { wordEndTimings: { 0: at(2, 13.6) } },
    )
    expect(out.split('\n')).toHaveLength(2)
  })

  it('reads only the last word for the line end', () => {
    const out = buildEnhancedLrc(
      [
        sung(0, 12, 'Copper kites drift', [12, 12.5, 13.1]),
        sung(1, 20, 'Velvet moth'),
      ],
      // Later than every word start: only its place says it isn't the line's end.
      { wordEndTimings: { 0: at(1, 14) } },
    )
    expect(out.split('\n')).toHaveLength(2)
  })

  it('marks the end of the last line of the song', () => {
    const out = buildEnhancedLrc(
      [sung(0, 12, 'Copper kites drift', [12, 12.5, 13.1])],
      { wordEndTimings: { 0: at(2, 13.9) } },
    )
    expect(out.split('\n')).toEqual([
      '[00:12.00]<00:12.00>Copper <00:12.50>kites <00:13.10>drift',
      '[00:13.90]',
    ])
  })

  it('writes one bare stamp for one silence when a rest follows a marked end', () => {
    const out = buildEnhancedLrc(
      [
        sung(0, 12, 'Copper kites drift', [12, 12.5, 13.1]),
        rest(1, 14),
        sung(2, 30, 'Velvet moth'),
      ],
      { wordEndTimings: { 0: at(2, 13.6) } },
    )
    expect(out.split('\n')).toEqual([
      '[00:12.00]<00:12.00>Copper <00:12.50>kites <00:13.10>drift',
      '[00:13.60]',
      '[00:30.00]Velvet moth',
    ])
  })

  it('writes one bare stamp for two rests in a row', () => {
    const out = buildEnhancedLrc([
      sung(0, 5, 'Velvet moth'),
      rest(1, 8),
      rest(2, 9),
      sung(3, 30, 'Copper kites'),
    ])
    expect(out.split('\n')).toEqual([
      '[00:05.00]Velvet moth',
      '[00:08.00]',
      '[00:30.00]Copper kites',
    ])
  })

  it("takes the word times the mapper recorded over the line's own stamps", () => {
    const out = buildEnhancedLrc([sung(0, 12, 'Copper kites', [12, 12.5])], {
      wordTimings: { 0: [12.2, 12.9] },
    })
    expect(out).toBe('[00:12.00]<00:12.20>Copper <00:12.90>kites')
  })

  it('never puts the line stamp after its first word stamp', () => {
    const out = buildEnhancedLrc([sung(0, 12.4, 'Copper kites', [12.1, 12.6])])
    expect(out).toBe('[00:12.10]<00:12.10>Copper <00:12.60>kites')
  })

  it('never lets the words of a line, or the lines, run backwards', () => {
    const out = buildEnhancedLrc([
      sung(0, 12, 'Copper kites drift', [12, 12.8, 12.5]),
      sung(1, 14, 'Velvet moth', [14, 14.4]),
      sung(2, 13, 'Pickled thunder', [13, 14.2]),
      sung(3, 20, 'Marble rain falls', [20, 18.5, 21]),
    ])
    expect(out.split('\n')).toEqual([
      '[00:12.00]<00:12.00>Copper <00:12.80>kites <00:12.80>drift',
      '[00:14.00]<00:14.00>Velvet <00:14.40>moth',
      '[00:14.20]<00:14.20>Pickled <00:14.20>thunder',
      '[00:20.00]<00:20.00>Marble <00:20.00>rain <00:21.00>falls',
    ])
  })

  it('never lets a word hold up the next line', () => {
    // One word typed as 40.50 instead of 10.50: the lines after it stay put.
    const out = buildEnhancedLrc([
      sung(0, 10, 'Copper kites drift', [10, 40.5, 11]),
      sung(1, 14, 'Velvet moth', [14, 14.5]),
      sung(2, 18, 'Pickled thunder'),
    ])
    expect(out.split('\n')).toEqual([
      '[00:10.00]<00:10.00>Copper <00:40.50>kites <00:40.50>drift',
      '[00:14.00]<00:14.00>Velvet <00:14.50>moth',
      '[00:18.00]Pickled thunder',
    ])
  })

  it('keeps the word times of two lines that start together', () => {
    // A line and its translation, as many bilingual files have them.
    const out = buildEnhancedLrc([
      sung(0, 10, 'Copper kites', [10, 10.8]),
      sung(1, 10, 'Velvet moth'),
      sung(2, 14, 'Pickled thunder'),
    ])
    expect(out.split('\n')).toEqual([
      '[00:10.00]<00:10.00>Copper <00:10.80>kites',
      '[00:10.00]Velvet moth',
      '[00:14.00]Pickled thunder',
    ])
  })

  it('takes a gap a saved song brings back as no time, not as zero', () => {
    // Word times are saved as JSON, which turns a missing one into null.
    const kept = JSON.parse(
      '{"starts":{"1":[null,40.7],"2":[50,null,51.5]},"ends":{"2":[null,null,null]}}',
    ) as { starts: Record<number, number[]>; ends: Record<number, number[]> }
    const out = buildEnhancedLrc(
      [
        sung(0, 14, 'Velvet moth parade'),
        sung(1, 40, 'Pickled thunder hums'),
        sung(2, 50, 'Copper kites drift'),
      ],
      { wordTimings: kept.starts, wordEndTimings: kept.ends },
    )
    expect(out.split('\n')).toEqual([
      '[00:14.00]Velvet moth parade',
      '[00:40.00]Pickled <00:40.70>thunder hums',
      '[00:50.00]<00:50.00>Copper kites <00:51.50>drift',
    ])
  })

  it.each([
    ['at the start of the line before it', 14, undefined],
    ['when that line is still being sung', 14.6, [14, 14.2, 15]],
    ['right before the next line', 23.5, undefined],
  ])('writes no rest %s', (_, time, words) => {
    // A line that is timed anew leaves the rest after it where it was.
    const out = buildEnhancedLrc([
      sung(0, 14, 'Copper kites drift', words),
      rest(1, time),
      sung(2, 24, 'Velvet moth'),
    ])
    expect(out).not.toMatch(/^\[[^\]]*\]$/m)
    expect(out.split('\n')).toHaveLength(2)
  })

  it('leaves out a time for a word the line does not have', () => {
    const out = buildEnhancedLrc([
      sung(0, 10, 'Copper kites', [10, 10.6]),
      sung(1, 14, 'Velvet moth', at(2, 12.5)),
    ])
    expect(out.split('\n')[1]).toBe('[00:14.00]Velvet moth')
  })

  it('writes no rest before anything is sung', () => {
    const out = buildEnhancedLrc([rest(0, 3), sung(1, 9, 'Velvet moth')])
    expect(out).toBe('[00:09.00]Velvet moth')
  })

  it('marks every silence of a song, each where its line ends', () => {
    const out = buildEnhancedLrc(
      [
        sung(0, 5, 'Velvet moth', [5, 5.5]),
        rest(1, 8),
        sung(2, 20, 'Copper kites', [20, 20.5]),
        sung(3, 30, 'Pickled thunder', [30, 30.5]),
        sung(4, 40, 'Marmalade moth', [40, 40.5]),
      ],
      // By LRC line, rests counted. The end at 30.2 is before its last word.
      { wordEndTimings: { 2: at(1, 21.4), 3: at(1, 30.2) } },
    )
    expect(out.split('\n').filter((row) => row.endsWith(']'))).toEqual([
      '[00:08.00]',
      '[00:21.40]',
    ])
  })

  it('clears a line and its translation together, when the later one is over', () => {
    const lines = [
      sung(0, 10, 'Copper kites', [10, 11]),
      sung(1, 10, 'Kupferne Drachen'),
      sung(2, 30, 'Pickled thunder'),
    ]
    const wordEndTimings = { 0: at(1, 12) }
    expect(buildEnhancedLrc(lines, { wordEndTimings }).split('\n')).toEqual([
      '[00:10.00]<00:10.00>Copper <00:11.00>kites',
      '[00:10.00]Kupferne Drachen',
      '[00:12.00]',
      '[00:30.00]Pickled thunder',
    ])
    expect(
      buildEnhancedLrc(lines, {
        wordEndTimings: { ...wordEndTimings, 1: at(1, 12.5) },
      }),
    ).toContain('\n[00:12.50]\n')
    expect(
      buildEnhancedLrc(lines, { wordEndTimings, sungAgain: new Set([1]) }),
    ).not.toContain('\n[00:12.00]\n')
    // Not while a word of the first line is still to come.
    expect(
      buildEnhancedLrc(lines, {
        wordTimings: { 0: [10, 13] },
        wordEndTimings: { 1: at(1, 12) },
      }),
    ).not.toContain('\n[00:12.00]\n')
  })

  it('brings a line with its next word when the first was typed too early', () => {
    // 4.50 instead of 30.00: the line before it stays up until 30 seconds.
    const out = buildEnhancedLrc(
      [
        sung(0, 10, 'Copper kites', [10, 10.6]),
        sung(1, 14, 'Velvet moth', [14, 14.6]),
        sung(2, 30, 'Pickled thunder', [4.5, 30.4]),
      ],
      { wordEndTimings: { 1: at(1, 15.2) } },
    )
    expect(out.split('\n')).toEqual([
      '[00:10.00]<00:10.00>Copper <00:10.60>kites',
      '[00:14.00]<00:14.00>Velvet <00:14.60>moth',
      '[00:15.20]',
      '[00:30.40]<00:30.40>Pickled <00:30.40>thunder',
    ])
  })

  it('keeps moved lines where they were moved to when one was forgotten', () => {
    // The word editor moves a word-timed line's words and leaves its stamp, so
    // the stamps are 8 seconds late here. The second line was not moved.
    const out = buildEnhancedLrc(
      [
        sung(0, 10, 'Copper kites', [10, 10.5]),
        sung(1, 14, 'Velvet moth', [14, 15.2]),
        sung(2, 18, 'Pickled thunder', [18, 18.6]),
        sung(3, 22, 'Marble rain', [22, 23.2]),
        sung(4, 26, 'Tin whistle', [26, 26.4]),
      ],
      {
        wordTimings: {
          0: [2, 2.5],
          2: [10, 10.6],
          3: [14, 15.2],
          4: [18, 18.4],
        },
      },
    )
    expect(out.split('\n')).toEqual([
      '[00:02.00]<00:02.00>Copper <00:02.50>kites',
      '[00:14.00]<00:14.00>Velvet <00:15.20>moth',
      '[00:14.00]<00:14.00>Pickled <00:14.00>thunder',
      '[00:14.00]<00:14.00>Marble <00:15.20>rain',
      '[00:18.00]<00:18.00>Tin <00:18.40>whistle',
    ])
  })

  it('does not end a line that is sung again', () => {
    const lines = [
      sung(0, 1, 'Copper kites', [1, 1.5]),
      sung(1, 4, 'Velvet moth', [4, 4.5]),
      sung(2, 30, 'Pickled thunder'),
    ]
    const wordEndTimings = { 1: at(1, 5.5) }
    expect(buildEnhancedLrc(lines, { wordEndTimings })).toContain('[00:05.50]')
    expect(
      buildEnhancedLrc(lines, { wordEndTimings, sungAgain: new Set([1]) }),
    ).not.toContain('[00:05.50]')
  })

  it('starts at zero when an offset moved the first words before it', () => {
    const out = buildEnhancedLrc([sung(0, -0.4, 'Copper kites', [-0.4, 0.2])])
    expect(out).toBe('[00:00.00]<00:00.00>Copper <00:00.20>kites')
  })

  it('rolls a time that rounds up to a full minute into the next minute', () => {
    const out = buildEnhancedLrc([
      sung(0, 59.996, 'Copper kites', [59.996, 119.999]),
    ])
    expect(out).toBe('[01:00.00]<01:00.00>Copper <02:00.00>kites')
  })

  it('writes lyrics nobody has timed as plain lines, not all at zero', () => {
    const untimed = [
      sung(0, 0, 'Copper kites'),
      rest(1, 0),
      sung(2, 0, 'Velvet moth', [0, 0]),
    ]
    const title = 'Marmalade Lighthouse'
    expect(buildEnhancedLrc(untimed, { title })).toBe(
      'Copper kites\n\nVelvet moth',
    )
    expect(buildEnhancedLrc([sung(0, 0, 'Copper kites', [0, 0.6])])).toBe(
      '[00:00.00]<00:00.00>Copper <00:00.60>kites',
    )
    // One line that starts the song, and when it is over.
    const first = [sung(0, 0, 'Copper kites')]
    expect(buildEnhancedLrc([...first, rest(1, 2.5)])).toBe(
      '[00:00.00]Copper kites\n[00:02.50]',
    )
    expect(buildEnhancedLrc(first, { wordEndTimings: { 0: at(1, 2.5) } })).toBe(
      '[00:00.00]Copper kites\n[00:02.50]',
    )
  })

  it('writes nothing when nothing is sung, not even the title', () => {
    const silence = [rest(0, 1), rest(1, 5)]
    expect(buildEnhancedLrc(silence, { title: 'Marmalade' })).toBe('')
  })

  it('writes a title tag when the title is known, and no other tag', () => {
    const lines = [sung(0, 12, 'Copper kites', [12, 12.5])]
    const withTitle = buildEnhancedLrc(lines, {
      title: 'Marmalade Lighthouse',
      wordEndTimings: { 0: at(1, 13) },
    })
    expect(withTitle.split('\n')[0]).toBe('[ti:Marmalade Lighthouse]')
    expect(withTitle).not.toContain('x-mp-timing')
    // Every line after the title is a time stamp, nothing else.
    for (const row of withTitle.split('\n').slice(1)) {
      expect(row).toMatch(/^\[\d{2,}:[0-5]\d\.\d{2}\]/)
    }
    expect(buildEnhancedLrc(lines, { title: '  ' })).not.toContain('[ti:')
  })

  it('writes only Enhanced LRC forms, line by line', () => {
    const entries = buildCanonicalEntries(
      parseLrcFile(
        [
          '[00:03.00] Velvet [00:03.40] moth [00:03.90] parade',
          '[00:06.00] ~Rest~',
          '[00:09.00] Pickled thunder hums',
          '[00:40.00] Copper [00:40.50] kites',
        ].join('\n'),
      ),
    )
    const out = buildEnhancedLrc(entries, {
      wordEndTimings: { 3: at(1, 41.2) },
    })
    const stamp = '\\d{2,}:[0-5]\\d\\.\\d{2}'
    const timedWord = `(?:<${stamp}>)?[^\\s<>\\[\\]]+`
    const shape = new RegExp(
      `^\\[${stamp}\\](?:${timedWord}(?: ${timedWord})*)?$`,
    )
    for (const row of out.split('\n')) expect(row).toMatch(shape)
    expect(out).not.toMatch(/\] *\[/)
    expect(out).not.toContain('~Rest~')
  })

  it('re-imports with the same words and word times', () => {
    const entries = [
      sung(0, 3, 'Velvet moth parade', [3, 3.4, 3.9]),
      rest(1, 6),
      sung(2, 9.25, 'Pickled thunder hums', [9.25, 9.8, 10.37]),
      sung(3, 65.5, 'Copper kites', [65.5, 66.04]),
    ]
    const out = buildEnhancedLrc(entries, {
      title: 'Marmalade Lighthouse',
      wordEndTimings: { 0: at(2, 4.6), 3: at(1, 67) },
    })

    // Stamps carry hundredths, which the parser reads back as exact
    // decimals only up to float noise. Bare clear stamps come back as explicit
    // ~Rest~ entries at the same timestamps.
    const ms = (t: number) => Math.round(t * 1000) / 1000
    const back = parseLrcFile(out).map((line) => {
      const timed = parseLrcWordTimings(line.text, line.time)
      return {
        time: ms(line.time),
        text: timed === null ? line.text : undefined,
        words: timed?.words,
        wordTimes: timed?.wordTimes.map(ms),
      }
    })
    expect(back).toEqual([
      {
        time: 3,
        text: undefined,
        words: ['Velvet', 'moth', 'parade'],
        wordTimes: [3, 3.4, 3.9],
      },
      { time: 4.6, text: '~Rest~', words: undefined, wordTimes: undefined },
      {
        time: 9.25,
        text: undefined,
        words: ['Pickled', 'thunder', 'hums'],
        wordTimes: [9.25, 9.8, 10.37],
      },
      {
        time: 65.5,
        text: undefined,
        words: ['Copper', 'kites'],
        wordTimes: [65.5, 66.04],
      },
      { time: 67, text: '~Rest~', words: undefined, wordTimes: undefined },
    ])
  })
})

describe('enhancedLrcEntriesFromPlainLines', () => {
  it('counts blank lines, and takes a gap a saved song brings back as no time', () => {
    const kept = JSON.parse('{"0":[null,2.5],"2":[null,7]}') as Record<
      number,
      number[]
    >
    const entries = enhancedLrcEntriesFromPlainLines(
      ['Velvet moth', '', 'Copper kites'],
      kept,
    )
    expect(entries.map((e) => [e.lrcIndex, e.type, e.time])).toEqual([
      [0, 'line', 2.5],
      [1, 'rest', 2.5],
      [2, 'line', 7],
    ])
    expect(buildEnhancedLrc(entries)).toBe(
      '[00:02.50]Velvet <00:02.50>moth\n[00:07.00]Copper <00:07.00>kites',
    )
  })

  it('times each line by its first word, and one without times by the last word before it', () => {
    const entries = enhancedLrcEntriesFromPlainLines(
      ['Velvet moth', '', 'Copper kites', 'Pickled thunder', 'Marmalade'],
      { 0: [2, 2.5], 2: [7, 7.6] },
    )
    expect(entries.map((entry) => entry.time)).toEqual([2, 2.5, 7, 7.6, 7.6])
    expect(buildEnhancedLrc(entries)).toBe(
      [
        '[00:02.00]<00:02.00>Velvet <00:02.50>moth',
        '[00:07.00]<00:07.00>Copper <00:07.60>kites',
        '[00:07.60]Pickled thunder',
        '[00:07.60]Marmalade',
      ].join('\n'),
    )
  })
})
