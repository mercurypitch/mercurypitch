// ============================================================
// Party TV score view — cheer glide, mid-reveal bar gate and spark hushes
// ============================================================

import { describe, expect, it } from 'vitest'
import type { PublicItem } from '../src/protocol'
import { isQuietVisible } from './sky-sparks'
import type { AfterCard } from './tv-after'
import { glideVertically, introRingOffset, isScoreBarHidden, SCORE_WORDS, } from './tv-view'

const VIDEO: PublicItem = {
  id: 'i1',
  media: { kind: 'youtube', id: 'vid1' },
  title: 'Harbour Lights',
  by: '',
  guestId: 'g1',
  guestName: 'Ana',
  arrival: 'here',
}

describe('TV score view polish', () => {
  it('glides singer and title smoothly over ~0.6s when the first cheer shifts an unscored video', () => {
    const styles: Array<{ transition: string; transform: string }> = [
      { transition: '', transform: '' },
      { transition: '', transform: '' },
    ]
    const seenTransforms: string[] = []
    const makeEl = (idx: number, afterTop: number) => {
      const st = styles[idx]
      return {
        style: {
          get transition() {
            return st.transition
          },
          set transition(v: string) {
            st.transition = v
          },
          get transform() {
            return st.transform
          },
          set transform(v: string) {
            st.transform = v
            seenTransforms.push(`${idx}:${v}`)
          },
        },
        getBoundingClientRect: () => ({ top: afterTop }) as DOMRect,
      } as unknown as HTMLElement
    }
    let reflows = 0
    const container = {
      get offsetHeight() {
        reflows += 1
        return 1080
      },
    } as unknown as HTMLElement

    glideVertically(
      container,
      [makeEl(0, 620), makeEl(1, 700)],
      [411, 491],
      false,
    )

    expect(reflows).toBeGreaterThan(0)
    expect(seenTransforms).toEqual([
      '0:translateY(-209.0px)',
      '1:translateY(-209.0px)',
      '0:',
      '1:',
    ])
    expect(styles[0].transition).toContain('0.6s')
    expect(styles[1].transition).toContain('0.6s')

    // Reduced motion skips the transition cleanly.
    const reduced = makeEl(0, 620)
    styles[0].transition = ''
    styles[0].transform = ''
    glideVertically(container, [reduced], [411], true)
    expect(styles[0].transition).toBe('')
    expect(styles[0].transform).toBe('')
  })

  it('keeps #score-bar hidden during a mid-reveal TV reload until both room reveal and TV show finish', () => {
    const counting = (revealLeftMs: number): AfterCard => ({
      item: VIDEO,
      score: 84,
      cheers: {},
      room: { itemId: 'i1', kind: 'counting', revealMs: 4000, inMs: 19_000 },
      revealLeftMs,
      countLeftMs: 15_000 + revealLeftMs,
    })

    // Room reveal still running and TV show still running -> hidden.
    expect(isScoreBarHidden(counting(3000), true)).toBe(true)
    // Room reveal finished (0) on a reloaded TV, but restarted TV show is still running -> STILL hidden.
    expect(isScoreBarHidden(counting(0), true)).toBe(true)
    // Once TV show finishes -> visible!
    expect(isScoreBarHidden(counting(0), false)).toBe(false)

    // Held or waiting cards open right away even while sky plays.
    const held: AfterCard = {
      item: VIDEO,
      score: 84,
      cheers: {},
      room: { itemId: 'i1', kind: 'held', revealMs: 4000 },
      revealLeftMs: 4000,
    }
    expect(isScoreBarHidden(held, true)).toBe(false)
  })

  it('includes score bar elements in SCORE_WORDS and ignores elements inside .is-hidden ancestors', () => {
    expect(SCORE_WORDS).toContain('score-next-box')
    expect(SCORE_WORDS).toContain('score-act')

    const hiddenParent = {
      classList: { contains: (c: string) => c === 'is-hidden' },
      parentElement: null,
    }
    const visibleParent = {
      classList: { contains: () => false },
      parentElement: null,
    }
    const childHidden = {
      offsetWidth: 200,
      classList: { contains: () => false },
      parentElement: hiddenParent,
    } as unknown as HTMLElement
    const childVisible = {
      offsetWidth: 200,
      classList: { contains: () => false },
      parentElement: visibleParent,
    } as unknown as HTMLElement
    const emptyVisible = {
      offsetWidth: 0,
      classList: { contains: () => false },
      parentElement: visibleParent,
    } as unknown as HTMLElement

    expect(isQuietVisible(childHidden)).toBe(false)
    expect(isQuietVisible(emptyVisible)).toBe(false)
    expect(isQuietVisible(childVisible)).toBe(true)
  })

  it('computes continuous smooth stroke offsets for the intro countdown ring', () => {
    const fullCircumference = Math.round(2 * Math.PI * 36 * 100) / 100
    expect(introRingOffset(6000, 6000)).toBe(0)
    expect(introRingOffset(9000, 6000)).toBe(0)
    expect(introRingOffset(3000, 6000)).toBeCloseTo(fullCircumference / 2, 1)
    expect(introRingOffset(0, 6000)).toBeCloseTo(fullCircumference, 1)
    expect(introRingOffset(-500, 6000)).toBeCloseTo(fullCircumference, 1)
    expect(introRingOffset(4900, 6000)).toBeGreaterThan(
      introRingOffset(5000, 6000),
    )
  })
})
