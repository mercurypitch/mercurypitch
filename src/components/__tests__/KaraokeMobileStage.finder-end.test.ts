// ============================================================
// The lyrics finder's end, above the sing pill
// ============================================================
//
// While a song has no lyrics, the stage's column holds a finder that scrolls
// on a small phone, and the sing pill (the guide vocal's round button) lies
// over the column's last 46 px. jsdom has no layout, so what is checked here
// is the stylesheets' arithmetic: the finder scrolled to its end stops above
// the pill, and what comes into view by itself scrolls that far: the red line
// that says why a file could not be used, and the paste box's buttons.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (path: string): string =>
  readFileSync(resolve(process.cwd(), path), 'utf8').replace(
    /\/\*[\s\S]*?\*\//gu,
    '',
  )
const stage = read('src/components/KaraokeMobileStage.module.css')
const pill = read('src/components/mobile/PillControl.module.css')

/** What `selector`'s first rule in `css` declares for `property`. */
function given(css: string, selector: string, property: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
  const rule = new RegExp(`(?:^|[}])\\s*${escaped}\\s*\\{([^}]*)\\}`, 'u').exec(
    css,
  )
  const value = new RegExp(`(?:^|[;\\s])${property}:\\s*([^;]+);`, 'u').exec(
    rule?.[1] ?? '',
  )
  if (value === null) throw new Error(`no ${property} in ${selector}`)
  return value[1].trim()
}

/** A length in px, with 16 px to a rem. */
const px = (length: string): number =>
  Number.parseFloat(length) * (length.endsWith('rem') ? 16 : 1)

/** The first value of `padding: <over and under> <sides>`. */
const under = (selector: string): number =>
  px(given(stage, selector, 'padding').split(/\s+/u)[0])

describe('the lyrics finder scrolled to its end', () => {
  const height = px(/46px/u.exec(given(pill, '.pill', 'height'))?.[0] ?? '')
  const finder = px(given(stage, '.finder', 'padding-bottom'))

  it('stops above the pill, not behind it', () => {
    const room = under('.lyricsEmpty') + under('.noLyrics') + finder
    expect(room).toBeGreaterThanOrEqual(height + 8)
  })

  it('is where its red line and its paste buttons scroll to', () => {
    const both =
      '.finder :global(.lu-error),\n.finder :global(.lu-paste-actions)'
    expect(px(given(stage, both, 'scroll-margin-bottom'))).toBe(
      under('.noLyrics') + finder,
    )
  })

  it('has room for the whole paste box on the lowest screens', () => {
    // At 320 x 568 the finder is seen through 242 px. Under the buttons stay
    // the 44 px above; the box's head takes 29 px and its buttons 48.
    const low =
      /@media \(max-height: 600px\) \{\s*\.finder :global\(\.lu-paste-textarea\) \{\s*height: (\d+)px;/u.exec(
        stage,
      )
    expect(Number(low?.[1])).toBeLessThanOrEqual(242 - 44 - 29 - 48)
  })

  it('gives that room back on its side, where the pill has a margin', () => {
    expect(given(stage, '.stage.sideways .finder', 'padding-bottom')).toBe('0')
    expect(stage).toMatch(/\.hosted \.finder \{\s*padding-bottom: 0;/u)
  })
})
