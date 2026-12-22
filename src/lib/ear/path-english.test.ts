// The Ear Path in English, word for word: what each of its eleven orbs is
// called and what lights it, by the orb's id, in each build. Two names that
// changed places would still be the same words, so each is read under its
// own id.

import { afterEach, describe, expect, it, vi } from 'vitest'
import type { PathSnapshot } from './path'
import { earPath } from './path'

/** The build: the web's, until a case makes it a native one, with Cloud or without. */
const build = vi.hoisted(() => ({ native: false, cloud: false }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))

afterEach(() => {
  build.native = false
  build.cloud = false
})

const DARK: PathSnapshot = {
  attempted: new Set<string>(),
  seals: [],
  regulationDays: 0,
}

const LIT: PathSnapshot = {
  attempted: new Set(['hairline', 'pulse', 'wild-home', 'desk-colour']),
  seals: [['resolution', 'function', 'shape', 'colour', 'time']],
  regulationDays: 30,
}

const said = (snapshot: PathSnapshot): string[][] =>
  earPath(snapshot).map(({ id, label, note }) => [id, label, note])

/** The orbs, with the Field Book's note as the build writes it. */
const path = (fieldBook: string): string[][] => [
  ['first-reading', 'First reading', 'Any instrument, any run.'],
  ['first-seal', 'First seal', 'A Calibration run marks the Column.'],
  [
    'sealed-resolution',
    'Resolution sealed',
    'A seal carrying a Resolution reading.',
  ],
  ['sealed-function', 'Function sealed', 'A seal carrying a Function reading.'],
  ['sealed-shape', 'Shape sealed', 'A seal carrying a Shape reading.'],
  ['sealed-colour', 'Color sealed', 'A seal carrying a Color reading.'],
  ['sealed-time', 'Time sealed', 'A seal carrying a Time reading.'],
  [
    'first-rhythm',
    'First rhythm take',
    'Pulse, The Chart, Subdivide, Drift or the Grid.',
  ],
  ['first-wild', 'First page of the Field Book', fieldBook],
  [
    'first-desk',
    'First desk reading',
    'Color, Weight or Critique at the desk.',
  ],
  [
    'regulation',
    'Thirty days of regulation',
    'A finished sprint on thirty days.',
  ],
]

describe('the Ear Path, in English', () => {
  it('names its orbs and what lights each, on the web', () => {
    expect(said(DARK)).toEqual(path('A drill on one of your own songs.'))
  })

  it('says the same of an orb once it is lit', () => {
    expect(earPath(LIT).every((milestone) => milestone.lit)).toBe(true)
    expect(said(LIT)).toEqual(said(DARK))
  })

  it("names the singer's own songs in a native build with Cloud", () => {
    build.native = true
    build.cloud = true
    expect(said(DARK)).toEqual(path('A drill on one of your own songs.'))
  })

  it('names the example songs in a native build without Cloud', () => {
    build.native = true
    expect(said(DARK)).toEqual(path('A drill on one of the example songs.'))
  })
})
