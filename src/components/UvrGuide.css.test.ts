// ============================================================
// The studio's guide on a phone on its side
// ============================================================
//
// On its side a phone 360 px high gave a step of the guide 83 px, two or
// three lines of it: its name, the dots and Next stood above and below it,
// each over the whole width. There they stand in a column of their own beside
// it. Upright, and in the web's dialog, the guide is one column as before.
// jsdom lays nothing out, so this holds the rules as written.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const guide = readFileSync('src/components/UvrGuide.module.css', 'utf8')
  .replace(/\/\*[\s\S]*?\*\//gu, '')
  .replace(/\s+/gu, ' ')

const SIDEWAYS = '@media (orientation: landscape) and (max-height: 500px) {'
const [upright = '', side = ''] = guide.split(SIDEWAYS)

/** What the rule with this selector declares among these. */
const saidOf = (selector: string, rules = side): string =>
  [...rules.matchAll(/([^{}]+)\{([^{}]*)\}/gu)].find(
    ([, head]) => head.trim() === selector,
  )?.[2] ?? ''

/** The template's rows of areas, and the two columns behind the slash. */
const template = (): { areas: string[][]; columns: string } => {
  const said = /grid-template: ([^;]*);/u.exec(saidOf('.uvrGuideContainer'))
  const [rows = '', columns = ''] = (said?.[1] ?? '').split(' / ')
  return {
    areas: [...rows.matchAll(/'([^']+)'/gu)].map(([, row]) => row.split(' ')),
    columns,
  }
}

const areaOf = (selector: string): string =>
  /grid-area: ([^;]*);/u.exec(saidOf(selector))?.[1] ?? ''

describe('the guide on a phone on its side', () => {
  it('has the step beside its name, the dots and Next, over the whole height', () => {
    expect(saidOf('.uvrGuideContainer')).toContain('display: grid;')
    const { areas, columns } = template()
    const step = areaOf('.guideContent')
    expect(areas.map(([, right]) => right)).toEqual([step, step, step])
    expect(areas.map(([left]) => left)).toEqual([
      areaOf('.guideStepHeader'),
      areaOf('.guideStepDots'),
      areaOf('.guideNavButtons'),
    ])
    // The words get the wider one, and no long word widens either.
    expect(columns).toBe('minmax(0, 2fr) minmax(0, 3fr)')
  })

  it('keeps Next at the foot, in the same place in every step', () => {
    expect(guide).toMatch(/'next step' minmax\(0, 1fr\)/u)
    expect(saidOf('.guideNavButtons')).toContain('align-self: end;')
  })

  it('is written after the rules for every phone, which it changes', () => {
    expect(upright).toContain('@media (max-width: 768px), (max-height: 500px)')
    expect(upright).not.toContain('display: grid; grid-template:')
  })
})
