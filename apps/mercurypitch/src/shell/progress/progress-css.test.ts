// ============================================================
// The native Progress page's stylesheet: its twins, its themes, its floor
// ============================================================
//
// Read from the stylesheets, since jsdom lays nothing out:
//   - the tab's scroller keeps a focused control clear of the small bar at
//     the top (MISTAKES.md, the scroll-padding twin), and leaves the foot,
//     the rail and the parked run's pill, to the kit;
//   - every colour the night draws, the day draws too, so the light theme
//     never shows a night ink on a white card;
//   - nothing is set under 13 px;
//   - a row of the history reads the same as a link or a button.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (path: string): string =>
  readFileSync(new URL(path, import.meta.url), 'utf8').replace(
    /\/\*[\s\S]*?\*\//gu,
    '',
  )

const PAGE = read('./progress.css')
/** The page's three stylesheets, as its chunk loads them. */
const ALL = [
  PAGE,
  read('./progress-cards.css'),
  read('./progress-sheets.css'),
].join('\n')

/** The declarations of the first rule for exactly this selector. */
function rule(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
  const found = new RegExp(
    `(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`,
    'u',
  ).exec(css)
  if (found === null) throw new Error(`no rule for ${selector}`)
  return found[1]
}

/** One declaration's value, spaced flat. */
function value(css: string, selector: string, property: string): string {
  const found = new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+);`, 'u').exec(
    rule(css, selector),
  )
  if (found === null) throw new Error(`no ${property} on ${selector}`)
  return found[1]
    .replace(/\s+/gu, ' ')
    .replace(/\( /gu, '(')
    .replace(/ \)/gu, ')')
    .trim()
}

/** The custom properties a rule declares, by name. */
function tokens(css: string, selector: string): string[] {
  return [...rule(css, selector).matchAll(/(--[\w-]+)\s*:/gu)].map(
    (match) => match[1],
  )
}

describe("the Progress tab's scroll padding", () => {
  it("keeps the small bar clear at the top, and a message's line under it", () => {
    expect(
      value(
        PAGE,
        ':root[data-native-shell] .main-content:has(.mp-prog)',
        'scroll-padding-top',
      ),
    ).toBe(
      value(PAGE, '.mp-prog-bar', 'height').replace(
        /\)$/u,
        ' + var(--notice-tab, 0px))',
      ),
    )
  })

  // The kit pads every tab's foot and gives it the twin, with and without
  // the parked run's pill (scroll-padding-css.test.ts). A foot of the
  // page's own would be a second copy to keep in step, and as specific as
  // the kit's pill rule and loaded after it, so it would win while the pill
  // is up and leave the focus under the pill.
  it("leaves the foot's scroll padding to the kit", () => {
    expect(ALL).not.toMatch(/scroll-padding(?:-bottom|-block(?:-end)?)?\s*:/u)
  })
})

describe("the Progress page's two themes", () => {
  it('draws by day every colour it draws at night', () => {
    const night = tokens(PAGE, '.mp-prog').filter(
      (name) => name.startsWith('--prog-') || name.startsWith('--sheet-'),
    )
    const day = new Set(tokens(PAGE, ":root[data-theme='light'] .mp-prog"))
    const geometry = new Set(['--sheet-radius', '--sheet-max-h'])
    expect(night.length).toBeGreaterThan(40)
    expect(
      night.filter((name) => !geometry.has(name) && !day.has(name)),
    ).toEqual([])
  })
})

describe("the Progress page's type", () => {
  it('sets nothing under 13 px', () => {
    const sizes = [
      ...ALL.matchAll(/font:\s*\d+\s+(\d+(?:\.\d+)?)px/gu),
      ...ALL.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/gu),
    ].map((match) => Number(match[1]))
    expect(sizes.length).toBeGreaterThan(30)
    expect(sizes.filter((size) => size < 13)).toEqual([])
  })
})

describe('a large line of the page', () => {
  it('leaves no short word alone on its last line', () => {
    for (const selector of [
      '.mp-prog-moment__title',
      '.mp-prog-card__lead',
      '.mp-prog-empty__title,\n.mp-prog-failure__title',
    ]) {
      expect(value(ALL, selector, 'text-wrap'), selector).toBe('pretty')
    }
  })
})

describe("a moment's button, beside Share", () => {
  /** What the narrow phones' rule says over the button's own. */
  const NARROW = ALL.slice(
    ALL.search(/@media \(max-width: 374px\) \{\s*\.mp-prog-moment__go/u),
  )
  const ends = (phone: number): number => {
    const own = value(ALL, '.mp-prog-button', 'padding')
    const narrow = /\.mp-prog-moment__go \{\s*padding: ([^;]+);/u.exec(
      NARROW,
    )?.[1]
    return parseFloat((phone <= 374 ? (narrow ?? own) : own).split(' ')[1])
  }

  // The label in Inter 600 at 15 px, measured in a browser, after its icon
  // of 20 px. The page leaves 16 px at each side, the card has its line.
  it.each([
    ['Explorar la constelación', 173.3, 360],
    ['Explorar la constelación', 173.3, 375],
    ['Explore constellation', 151.6, 340],
    ['Sternbild erkunden', 138.8, 340],
  ])('keeps "%s" (%f px) on one line at %i px', (_, word, phone) => {
    const px = (selector: string, property: string): number =>
      parseFloat(value(ALL, selector, property).split(' ')[1] ?? '')
    const only = (selector: string, property: string): number =>
      parseFloat(value(ALL, selector, property))
    const room =
      phone -
      32 -
      2 -
      2 * px('.mp-prog-moment', 'padding') -
      only('.mp-prog-moment__actions', 'gap') -
      only('.mp-prog-round--48', 'width')
    const needs = 20 + only('.mp-prog-button', 'gap') + word + 2 * ends(phone)
    expect(needs).toBeLessThanOrEqual(room)
  })
})

describe("a tile's figure that is one long word", () => {
  /** What a narrow phone's rule says over the selector's own, if one does. */
  const narrow = (
    phone: number,
    selector: string,
    property: string,
  ): string | undefined =>
    [...PAGE.matchAll(/@media \(max-width: (\d+)px\) \{([^}]*\})\s*\}/gu)]
      .filter(
        ([, most, inside]) =>
          phone <= Number(most) && inside.trim().startsWith(`${selector} {`),
      )
      .map(([, , inside]) => value(inside, selector, property))
      .pop()

  // The words in Inter 700 at 17 px, measured in a browser: the widest of
  // English, of German and of Croatian. The page leaves 16 px at each side,
  // the card has its line, and so has each of the two tiles in a row.
  it.each(
    [
      ['Achievement', 109.8],
      ['Challenges', 93.4],
      ['Postignuće', 93.7],
      ['polutonova', 93.4],
    ].flatMap(([word, at17]) =>
      [320, 344, 345, 360, 374, 375].map(
        (phone) => [word, at17, phone] as [string, number, number],
      ),
    ),
  )('keeps "%s" (%f px) whole at %i px', (_, at17, phone) => {
    const tile = '.mp-prog-tile'
    const long = '.mp-prog-tile__value[data-long]'
    const row =
      phone -
      32 -
      2 -
      2 * parseFloat(value(PAGE, '.mp-prog-card', 'padding')) -
      parseFloat(value(PAGE, '.mp-prog-tiles', 'gap'))
    const ends = parseFloat(
      narrow(phone, tile, 'padding-inline') ??
        value(PAGE, tile, 'padding').split(' ')[1],
    )
    const size = parseFloat(
      narrow(phone, long, 'font-size') ?? value(PAGE, long, 'font-size'),
    )
    expect((at17 * size) / 17).toBeLessThanOrEqual(row / 2 - 2 - 2 * ends)
  })
})

describe('the top line of a moment', () => {
  it('keeps its kind on one line, and the period beside it wraps', () => {
    expect(value(ALL, '.mp-prog-chip', 'white-space')).toBe('nowrap')
    expect(value(ALL, '.mp-prog-chip', 'flex')).toBe('none')
    expect(value(ALL, '.mp-prog-moment__top .mp-prog-meta', 'text-align')).toBe(
      'right',
    )
  })
})

describe('a hint at the right of a card', () => {
  it('stays there on a second line', () => {
    expect(value(ALL, '.mp-prog-card__head .mp-prog-meta', 'text-align')).toBe(
      'right',
    )
  })
})

describe('what counts, in its sheet', () => {
  // The guide is a flex column, and such a box keeps clear of a float over
  // its whole height: the × took 56 px of every line.
  it('gives the guide the whole width, and the × a place beside its title', () => {
    const close = '.mp-prog-counts .mp-prog-sheet__top'
    const title = '.mp-prog-counts #mp-prog-counts-title'
    expect(rule(ALL, close)).not.toMatch(/float\s*:/u)
    expect(value(ALL, close, 'position')).toBe('absolute')
    expect(value(ALL, '.mp-prog-counts', 'position')).toBe('relative')
    expect(value(ALL, title, 'min-height')).toBe(
      value(PAGE, '.mp-prog-round', 'height'),
    )
    expect(parseFloat(value(ALL, title, 'padding-right'))).toBeGreaterThan(
      parseFloat(value(PAGE, '.mp-prog-round', 'width')),
    )
  })
})

describe('a note with a button', () => {
  // Inter 600 at 14 px: 69.7 px of "Reintentar", 36.2 of "Retry". The note
  // stands 16 px off both sides of the phone.
  it.each([
    ['es', 69.7, 320, 'under'],
    ['es', 69.7, 360, 'beside'],
    ['es', 69.7, 390, 'beside'],
    ['en', 36.2, 320, 'beside'],
    ['en', 36.2, 390, 'beside'],
  ])(
    'leaves its words a column to be read in (%s, %f px, on %i px)',
    (_, word, phone, stands) => {
      const px = (selector: string, property: string): number =>
        parseFloat(value(ALL, selector, property))
      const inside = phone - 32 - 2 - 2 * px('.mp-prog-note', 'padding')
      const [, basis] =
        /1 1 (\d+)em/u.exec(value(ALL, '.mp-prog-note__text', 'flex')) ?? []
      const least = Number(basis) * 14
      const button = Math.max(
        px('.mp-prog-note__action', 'min-width'),
        word + 2 * 14 + 2,
      )
      const left = inside - 20 - 2 * px('.mp-prog-note', 'gap') - button
      expect(value(ALL, '.mp-prog-note', 'flex-wrap')).toBe('wrap')
      expect(left >= least ? 'beside' : 'under').toBe(stands)
      expect(least).toBeGreaterThanOrEqual(140)
    },
  )
})

describe('a row of the history that leads somewhere', () => {
  // A link where its address opens the place, a button where the phone
  // opens the place itself: a button sets its own font, centred.
  it('reads the same as a button as it does as a link', () => {
    const either = ':is(a, button).mp-prog-item'
    expect(value(ALL, either, 'font')).toBe('inherit')
    expect(value(ALL, either, 'text-align')).toBe('left')
  })
})
