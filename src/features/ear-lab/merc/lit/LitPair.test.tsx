// ============================================================
// The Ear Quiz's two strings: level until the answer, then apart
// ============================================================

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import type { LitPairProps } from './LitPair'
import { LitPair, pairApart } from './LitPair'

afterEach(cleanup)

const pair = (props: Partial<LitPairProps> = {}): HTMLElement =>
  render(() => <LitPair gap={25} sounding={0} higher={null} {...props} />)
    .container

const height = (root: HTMLElement, which: 'first' | 'second'): number => {
  const string = root.querySelector<SVGGElement>(`[data-string="${which}"]`)
  return Number(
    /translateY\((-?[\d.]+)px\)/u.exec(string?.style.transform ?? '')?.[1],
  )
}

describe('the two strings', () => {
  it('lie level while the tones sound, so the eye has nothing', () => {
    for (const sounding of [0, 1, 2] as const) {
      const root = pair({ sounding })
      expect(height(root, 'first')).toBe(height(root, 'second'))
      expect(root.textContent).toBe('')
      cleanup()
    }
  })

  it('shake one at a time, as each tone sounds', () => {
    const shaking = (root: HTMLElement): (string | null)[] =>
      [...root.querySelectorAll('[data-sounding]')].map((el) =>
        el.getAttribute('data-string'),
      )
    expect(shaking(pair())).toEqual([])
    cleanup()
    expect(shaking(pair({ sounding: 1 }))).toEqual(['first'])
    cleanup()
    expect(shaking(pair({ sounding: 2 }))).toEqual(['second'])
  })

  it('part at the answer, with the word by the higher one', () => {
    const root = pair({ higher: 'first' })
    expect(height(root, 'first')).toBeLessThan(height(root, 'second'))
    expect(root.querySelector('[data-part="higher"]')?.textContent).toBe(
      'higher',
    )
  })

  it('say in their name what sounds, and then which was higher', () => {
    const name = (props: Partial<LitPairProps>): string | null | undefined => {
      const said = pair(props).querySelector('svg')?.getAttribute('aria-label')
      cleanup()
      return said
    }
    expect(name({})).toBe('Two strings in a lens')
    expect(name({ sounding: 1 })).toBe(
      'Two strings in a lens, the first sounding',
    )
    expect(name({ higher: 'second' })).toBe(
      'Two strings in a lens: the second is higher',
    )
  })

  it('part less for a finer gap, and never so little that it is lost', () => {
    const apart = [100, 50, 12, 3].map(pairApart)
    expect(apart).toEqual([...apart].sort((a, b) => b - a))
    expect(pairApart(200)).toBe(88)
    expect(pairApart(1)).toBe(14)
  })

  it('can stand apart with no question asked, and say how far', () => {
    const root = pair({ apart: true, says: '1/4 of a piano step apart' })
    expect(height(root, 'first')).not.toBe(height(root, 'second'))
    expect(root.querySelector('[data-part="higher"]')).toBeNull()
    expect(root.textContent).toBe('1/4 of a piano step apart')
  })
})
