import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { VOICE_LEGENDS } from '@/lib/mirror/legend-catalog'
import { ANYONE } from '../client/score-show'
import { legendFaces } from './legend-faces'

/** Half a minute between two notes, and a crack at either end. */
const voice = (low: number, high: number): number[] => [
  ...Array.from({ length: 900 }, (_, n) => low + (n % (high - low + 1))),
  low - 12,
  high + 12,
]
const bandOf = (name: string): string | undefined =>
  VOICE_LEGENDS.find(({ imageSrc }) => imageSrc.endsWith(`/${name}.webp`))?.band

const isInApp = (name: string): boolean =>
  existsSync(
    fileURLToPath(
      new URL(`../../../public/legends/${name}.webp`, import.meta.url),
    ),
  )

describe('the portraits that go with a voice', () => {
  it('are those of its own band first', () => {
    expect(legendFaces(voice(42, 60)).slice(0, 3).map(bandOf)).toEqual(
      Array(3).fill('Bass'),
    )
    expect(legendFaces(voice(62, 84)).slice(0, 4).map(bandOf)).toEqual(
      Array(4).fill('Soprano'),
    )
  })

  it('have one that smiles first in each pair, the closest there is', () => {
    const friendly = ['barry-white', 'louis-armstrong']
    for (let n = 0; n < 12; n += 1) {
      const faces = legendFaces(voice(42, 60))
      expect(friendly).toContain(faces[0])
      expect(friendly).toContain(faces[2])
      // After the singer's own, it is the next pair's.
      const mine = legendFaces(voice(42, 60), 'adele')
      expect(friendly).toContain(mine[2])
      // One tenor smiles. The next who does is from a band beside theirs.
      const tenors = legendFaces(voice(50, 72))
      expect(tenors[0]).toBe('pavarotti')
      expect(tenors.slice(0, 4).map(bandOf)).toEqual([
        'Tenor',
        'Tenor',
        expect.stringMatching(/^(?:Baritone|Alto)$/),
        'Tenor',
      ])
    }
  })

  it('leave some to those whose own they are', () => {
    const faces = Array.from({ length: 12 }, () =>
      [voice(42, 60), voice(50, 72), []].map((sung) => legendFaces(sung)),
    ).flat(2)
    for (const name of ['johnny-cash', 'bruce-dickinson', 'michael-jackson']) {
      expect(faces).not.toContain(name)
      expect(legendFaces(voice(42, 60), name)[0]).toBe(name)
    }
  })

  it('are of the bands beside it after that, never from the other end', () => {
    const bands = legendFaces(voice(62, 84)).map(bandOf)
    expect(bands).not.toContain('Bass')
    expect(bands).not.toContain('Baritone')
  })

  it('come in another order each time', () => {
    const orders = Array.from({ length: 12 }, () =>
      legendFaces(voice(42, 60)).slice(0, 4).join(),
    )
    expect(new Set(orders).size).toBeGreaterThan(1)
  })

  it('have the singer’s own first, once, whatever band they sang in', () => {
    for (const sung of [voice(42, 60), voice(62, 84), []]) {
      const faces = legendFaces(sung, 'adele')
      expect(faces[0]).toBe('adele')
      expect(new Set(faces).size).toBe(8)
    }
  })

  it('take no notice of a name that is no portrait of ours', () => {
    for (const own of ['', 'voice', 'nobody', '../../tv'])
      expect(legendFaces(voice(42, 60), own)).not.toContain(own)
  })

  it('are all in the app, none twice, and there for a silent song too', () => {
    for (const sung of [voice(42, 60), voice(62, 84), []]) {
      const faces = legendFaces(sung)
      expect(new Set(faces).size).toBe(8)
      expect(faces.filter((name) => !isInApp(name))).toEqual([])
    }
    // And those the page picks where the stage never ran.
    expect(ANYONE.filter((name) => !isInApp(name))).toEqual([])
  })
})
