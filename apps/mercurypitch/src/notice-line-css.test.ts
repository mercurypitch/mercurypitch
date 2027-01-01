// A message's line (shell/notice-line.css), by the owner's measure of
// 1 January 2027 (D-127, B): a page moves down by 30 points, a room not at
// all, and only what is taller moves a room. Here rather than beside the
// stylesheet, because src/shell/ runs under jsdom, which gives no file URL.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const rules = (path: string): string =>
  readFileSync(new URL(path, import.meta.url), 'utf8').replace(
    /\/\*[\s\S]*?\*\//gu,
    '',
  )
const LINE = rules('./shell/notice-line.css')

/** One declaration of the first rule for exactly this selector. */
const declared = (css: string, selector: string, property: string): string => {
  const plain = (text: string): string =>
    text.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&').replace(/ /gu, '\\s+')
  const rule = new RegExp(
    `(?:^|\\})\\s*${plain(selector)}\\s*\\{([^}]*)\\}`,
    'u',
  ).exec(css)
  const value = new RegExp(
    `(?:^|;)\\s*${plain(property)}\\s*:\\s*([^;]+);`,
    'u',
  ).exec(rule?.[1] ?? '')
  return (value?.[1] ?? '').replace(/\s+/gu, ' ').trim()
}

/** One line of text in a slot, in px: what NoticeHost.tsx writes on <html>. */
const oneLine = (slot: string): number => {
  const size = Number.parseFloat(
    /(\d+)px/u.exec(declared(LINE, '.mp-notice-line__body', 'font'))![1],
  )
  const leading = Number.parseFloat(declared(LINE, slot, '--notice-leading'))
  return Math.round(size * leading)
}

describe('what one line of a message moves', () => {
  it('a page, by 30 points', () => {
    const under = Number.parseFloat(
      declared(LINE, '.mp-notice-slot--flow .mp-notice-line', 'padding-bottom'),
    )
    expect(oneLine('.mp-notice-slot--flow') + under).toBe(30)
  })

  it('a premium room, not at all: it has the strip already', () => {
    const over = declared(LINE, '.mp-pushed--bleed', '--notice-over')
    const strip = Number(
      /^calc\(var\(--notice-pushed, 0px\) - (\d+)px\)$/u.exec(over)![1],
    )
    expect(oneLine('.mp-notice-slot')).toBeLessThanOrEqual(strip)
  })

  // These three begin right under their name, so they give the line what it
  // lacks there, and no more.
  it.each([
    ['ear-lab/merc/room', '.header', 'margin-bottom', 'over-tab', 6],
    ['sing-room/sing-room', '.ui', 'padding', 'tab', 10],
    ['instrument-rooms/ui/room-ui', '.room', '--room-clear', 'tab', 10],
  ])('%s, by what it lacks', (sheet, selector, property, level, gives) => {
    const value = declared(
      rules(`../../../src/features/${sheet}.module.css`),
      selector,
      property,
    )
    const strip = Number(
      new RegExp(
        `max\\(0px, var\\(--notice-${level}, 0px\\) - (\\d+)px\\)`,
        'u',
      ).exec(value)![1],
    )
    expect(oneLine('.mp-notice-slot') - strip).toBe(gives)
  })
})

// Merc's bubble hangs in the picture, at a share of the phone's width, and the
// line from the title, which a running party's strip (52 px) pushes down.
describe("the Ear Lab's picture, upright", () => {
  const value = declared(
    rules('../../../src/features/ear-lab/merc/bench.module.css'),
    '.hero',
    '--hero-down',
  )
  /** How far it goes down, worked out as the browser does. */
  const down = (width: number, safeTop: number, line: number): number =>
    Number(
      new Function(
        'max',
        'min',
        `return ${value
          .replaceAll('var(--notice-tab, 0px)', `${line}`)
          .replaceAll('var(--safe-top, 0px)', `${safeTop}`)
          .replaceAll('45.6cqw', `${width * 0.456}`)
          .replaceAll('px', '')}`,
      )(Math.max, Math.min),
    )
  const PARTY = 52
  const PHONES = [
    [320, 20],
    [375, 20],
    [360, 24],
    [390, 47],
    [430, 59],
  ] as const

  it('stands still without a message, and for one line of it', () => {
    for (const [width, safe] of PHONES) {
      expect(down(width, safe, 0)).toBe(0)
      expect(down(width, safe + PARTY, 0)).toBe(0)
      expect(down(width, safe, oneLine('.mp-notice-slot'))).toBe(0)
    }
  })

  it('goes down by what a button or three rows lack over his bubble', () => {
    for (const [width, safe] of PHONES) {
      for (const line of [44, 48.5]) {
        for (const top of [safe, safe + PARTY]) {
          const bubble = width * 0.456 + down(width, top, line)
          expect(bubble).toBeGreaterThan(top + 52 + line + 4)
        }
      }
    }
    expect(down(390, 47, 48.5)).toBe(0)
  })

  it('goes down by all of a line in very large text', () => {
    expect(down(360, 24, 64.5)).toBe(64.5)
    expect(down(360, 24, 129)).toBe(129)
  })
})

describe('a phone on its side', () => {
  const SIDE =
    '@media (pointer: coarse) and (orientation: landscape) and (max-height: 500px) {'

  it("hangs the bench's line from its title, and one line moves nothing", () => {
    const bench = rules(
      '../../../src/features/ear-lab/merc/bench.module.css',
    ).split(SIDE)[1]!
    expect(declared(bench, '.topBar', 'position')).toBe('relative')
    const strip = Number(
      /max\(0px, var\(--notice-tab, 0px\) - (\d+)px\)/u.exec(
        declared(bench, '.topBar', 'margin-bottom'),
      )![1],
    )
    expect(oneLine('.mp-notice-slot')).toBeLessThanOrEqual(strip)
  })

  it("ends the Warm-up's path under a line, where it runs on under the name", () => {
    const path = rules('../../../src/features/warm-up/WarmUpPath.module.css')
    expect(
      declared(
        path,
        ":global(.mp-pushed--bleed:has(.mp-notice-line)) .scroller[data-scrolls='true']",
        'mask-image',
      ),
    ).toContain('transparent calc(var(--pushed-top, 0px)')
  })
})

// With the words behind its controls the stage places every part by itself, so
// each one that stands under the header has to give way by itself too.
describe('the Karaoke stage, with the words behind its controls', () => {
  const stage = rules('../../../src/components/KaraokeMobileStage.module.css')
  const hosted = '.stage.overlaid.hosted'

  it("gives the line room over the song's own", () => {
    for (const [selector, property] of [
      ['.overlaid.hosted .songLine', 'top'],
      [hosted, '--strip'],
      [hosted, '--head-ground'],
    ] as const)
      expect(declared(stage, selector, property)).toContain(
        'var(--notice-tab, 0px)',
      )
  })

  it('moves no line of the words', () => {
    expect(declared(stage, hosted, '--strip-rest')).not.toContain('--notice')
    for (const [selector, property] of [
      ['.overlaid.withRibbon .lyrics::before', 'height'],
      ['.overlaid.oneRow.withRibbon .lyrics::before', 'height'],
    ] as const)
      expect(declared(stage, selector, property)).not.toContain('var(--strip)')
  })
})

describe('a slot with no message in it', () => {
  it('takes no height', () => {
    expect(declared(LINE, '.mp-notice-slot--flow', 'height')).toBe('0')
    // And is open for its own message alone: two sheets, or a page's two
    // slots, are told of the same height.
    for (const level of ['tab', 'pushed', 'onboarding', 'sheet'])
      expect(
        declared(
          LINE,
          `.mp-notice-slot--flow[data-notice-slot='${level}']:not(:empty)`,
          'height',
        ),
      ).toBe(`var(--notice-${level}, 0px)`)
  })

  it('takes no tap, and a line takes one only on its words and buttons', () => {
    expect(declared(LINE, '.mp-notice-slot', 'pointer-events')).toBe('none')
    for (const part of ['body', 'actions'])
      expect(declared(LINE, `.mp-notice-line__${part}`, 'pointer-events')).toBe(
        'auto',
      )
  })
})

describe('Progress, as its large title slides away', () => {
  const slot = '.mp-notice-slot--prog'

  it('keeps the line in one place, held right under the small bar', () => {
    expect(declared(LINE, slot, 'position')).toBe('sticky')
    const PAGE = rules('./shell/progress/progress.css')
    expect(declared(LINE, slot, 'top')).toBe(
      declared(PAGE, '.mp-prog-bar', 'height'),
    )
  })

  it('asks for one slot, so no change of title can move the page', () => {
    const view = readFileSync(
      new URL('./shell/progress/ProgressView.tsx', import.meta.url),
      'utf8',
    )
    expect(view.match(/<NoticeSlot\b/gu)).toHaveLength(1)
  })
})

describe('a sheet', () => {
  const SHEET = rules('../../../src/components/mobile/Sheet.module.css')

  it('grows by the line over its name, as far as the screen has room', () => {
    expect(declared(SHEET, '.panel', '--sheet-line')).toBe(
      'min( var(--notice-sheet, 0px), max(0px, 100dvh - var(--safe-top, 0px) - 8px - var(--sheet-max-h, 68dvh)) )',
    )
    expect(declared(SHEET, '.panel', 'max-height')).toContain(
      'var(--sheet-max-h, 68dvh) + var(--sheet-line)',
    )
    // Both in one step, or the name would jump and slide back.
    expect(
      declared(
        LINE,
        ".mp-notice-slot--flow[data-notice-slot='sheet']",
        'transition',
      ),
    ).toBe('none')
  })

  it('keeps the line at its top while it is scrolled down', () => {
    expect(LINE).toMatch(
      /\[data-notice-slot='sheet'\]:not\(\s*\.mp-notice-slot--headline\s*\)\s*\{[^}]*position: sticky;\s+top: 0;/u,
    )
  })
})

describe('with less motion', () => {
  it('a page is where it will be at once', () => {
    expect(
      LINE.match(/\.mp-notice-slot--flow\s*\{\s*transition: none;/gu),
    ).toHaveLength(2)
  })
})
