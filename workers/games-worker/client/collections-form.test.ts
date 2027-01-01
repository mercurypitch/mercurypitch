// ============================================================
// Collections form — what a card says about a question
// ============================================================

import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { collectionsCopy } from './collections-copy'
import type { Entry, Typed } from './collections-entries'
import { finishTyped } from './collections-entries'
import { renderFields, summarize } from './collections-form'

const c = collectionsCopy('hr')
const estimate = (text: Typed['text']): Typed => ({
  kind: 'estimate',
  correct: 0,
  text: { prompt: 'Koliko stepenica ima?', ...text },
})

/** An entry that was finished as `was` and says `typed` now. */
function card(typed: Typed | null, was: Typed | null, isFull = false) {
  const made = was === null ? null : finishTyped('quiz', 'hr', 'a', was)
  const done = made !== null && made.ok ? made.item : null
  const entry: Entry = { id: 'a', done, typed, edits: {} }
  return summarize('quiz', 'hr', entry, { n: 3, isFull }, c)
}

beforeAll(() => vi.stubGlobal('window', { navigator: { userAgent: '' } }))
afterAll(() => vi.unstubAllGlobals())

describe('every field', () => {
  it('takes no letter that would not be kept', () => {
    const open = { hint: true, expl: true, hints: true }
    for (const kind of ['choice', 'type', 'two_lies', 'estimate'] as const) {
      for (const gameId of ['quiz', 'debate'] as const) {
        const html = renderFields(
          gameId,
          { kind, correct: 0, text: {} },
          c,
          open,
        )
        const fields = html.match(/<(input|textarea)[^>]*>/g) ?? []
        expect(fields.length).toBeGreaterThan(3)
        for (const tag of fields) {
          expect(tag).toMatch(/maxlength="[1-9]/)
          // Going back, a browser would put what it remembers into the field
          // that is there now.
          expect(tag).toContain('autocomplete="off"')
        }
      }
    }
  })
})

describe('a card', () => {
  it('says a finished question, however its number was typed', () => {
    const whole = estimate({ estAns: ' 12,50 ', estUnit: 'm' })
    const said = {
      badge: '3. Procjena',
      title: 'Koliko stepenica ima?',
      sub: 'Točno: 12.5 m (3–25)',
      tag: '',
    }
    expect(card(null, whole)).toEqual(said)
    expect(card(whole, whole)).toEqual(said)
  })

  it('says what is missing', () => {
    expect(card(estimate({ estAns: '-' }), null)).toMatchObject({
      sub: c.problem.number,
      tag: 'Nedovršeno',
    })
    const whole = estimate({ estAns: '12' })
    const blank = { ...whole, text: {} }
    expect(card(blank, whole)).toMatchObject({
      title: 'Bez teksta',
      sub: c.problem.prompt,
      tag: 'Nedovršena izmjena',
    })
  })

  it('shows the newest text, and why a whole question is not in the game', () => {
    const whole = estimate({ estAns: '12' })
    const other = estimate({ estAns: '13', estMin: '1', estMax: '20' })
    expect(card(other, whole)).toMatchObject({
      sub: 'Točno: 13 (1–20)',
      tag: '',
    })
    expect(card(other, null, true)).toMatchObject({
      sub: c.problem.full,
      tag: 'Nedovršeno',
    })
  })
})
