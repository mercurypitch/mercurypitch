// The Ear Report's drills in English, word for word: each one's name, and
// each answer of it as a sentence says it, as the map's edge has room for it
// and as the older report writes it.

import { describe, expect, it } from 'vitest'
import { CONFUSION_SECTIONS } from './report-data'

/** A drill's answers, a line each: in a sentence, on the map, in full. */
function answers(drillId: string): string[] {
  const section = CONFUSION_SECTIONS.find((entry) => entry.drillId === drillId)
  if (section === undefined) throw new Error(`the report maps no ${drillId}`)
  return section.labels.map((label) =>
    [section.spoken, section.short, section.display]
      .map((write) => write(label))
      .join(' | '),
  )
}

describe("the report's drills, in English", () => {
  it('have the names the bench calls them by', () => {
    expect(
      CONFUSION_SECTIONS.map(({ drillId, title }) => `${drillId}: ${title}`),
    ).toEqual(['home: Home', 'leap: Leap', 'stack: Stack', 'contour: Contour'])
  })

  it('Home answers with a degree, and in full with its number', () => {
    expect(answers('home')).toEqual([
      'Do | Do | Do (1)',
      'Re | Re | Re (2)',
      'Mi | Mi | Mi (3)',
      'Fa | Fa | Fa (4)',
      'Sol | Sol | Sol (5)',
      'La | La | La (6)',
      'Ti | Ti | Ti (7)',
    ])
  })

  it('Leap answers with an interval', () => {
    expect(answers('leap')).toEqual([
      'Minor 2nd | m2 | m2',
      'Major 2nd | M2 | M2',
      'Minor 3rd | m3 | m3',
      'Major 3rd | M3 | M3',
      'Perfect 4th | P4 | P4',
      'Tritone | TT | TT',
      'Perfect 5th | P5 | P5',
      'Minor 6th | m6 | m6',
      'Major 6th | M6 | M6',
      'Minor 7th | m7 | m7',
      'Major 7th | M7 | M7',
      'Octave | P8 | P8',
    ])
  })

  it('Stack answers with a quality', () => {
    expect(answers('stack')).toEqual([
      'Major | Maj | Major',
      'Minor | Min | Minor',
      'Diminished | Dim | Diminished',
      'Augmented | Aug | Augmented',
      'Suspended 4th | Sus4 | Suspended 4th',
      'Dominant 7th | 7 | Dominant 7th',
    ])
  })

  it('Contour answers with a direction', () => {
    expect(answers('contour')).toEqual([
      'Up | Up | up',
      'Down | Down | down',
      'Same | Same | same',
    ])
  })
})
