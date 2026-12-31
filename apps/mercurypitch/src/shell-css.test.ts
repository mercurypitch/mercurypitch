// The native shell's stylesheet (shell/shell.css): the side padding of the
// dock and of the room header, against the insets each answers to. Here
// rather than beside it, because src/shell/ runs under jsdom, which gives no
// file URL to read it from.
//
// A four-value shorthand runs top, right, bottom, left, and both had their
// two side insets the wrong way round: the right padding followed the LEFT
// inset. On an iPhone on its side the two insets are equal, so nothing
// showed; on a phone whose cutout is on one side only, each padded away from
// the cutout, and its controls could run under it.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/** A stylesheet's rules, without its comments. */
function rules(path: string): string {
  return readFileSync(new URL(path, import.meta.url), 'utf8').replace(
    /\/\*[\s\S]*?\*\//gu,
    '',
  )
}

const CSS = rules('./shell/shell.css')

/** One declaration of the first rule for exactly this selector. */
function declaration(
  selector: string,
  property: string,
  css: string = CSS,
): string | null {
  // Prettier breaks a long selector over lines, so its spaces are any space.
  const pattern = selector
    .replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
    .replace(/ /gu, '\\s+')
  const rule = new RegExp(`(?:^|\\})\\s*${pattern}\\s*\\{([^}]*)\\}`, 'u').exec(
    css,
  )
  if (rule === null) return null
  const value = new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+);`, 'u').exec(
    rule[1],
  )
  return value === null ? null : value[1].replace(/\s+/gu, ' ').trim()
}

/** The rules every `@media` block for exactly this query holds. */
function media(query: string, css: string = CSS): string {
  const found: string[] = []
  const opening = `@media (${query}) {`
  for (
    let at = css.indexOf(opening);
    at !== -1;
    at = css.indexOf(opening, at + 1)
  ) {
    let depth = 1
    let end = at + opening.length
    for (; depth > 0; end += 1) {
      if (css[end] === '{') depth += 1
      if (css[end] === '}') depth -= 1
    }
    found.push(css.slice(at + opening.length, end - 1))
  }
  return found.join('\n')
}

/** A shorthand's values, split at the top level only, never inside max(). */
function values(shorthand: string): string[] {
  const out: string[] = []
  let depth = 0
  let current = ''
  for (const ch of shorthand) {
    if (ch === '(') depth += 1
    if (ch === ')') depth -= 1
    if (ch === ' ' && depth === 0) {
      if (current !== '') out.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  if (current !== '') out.push(current)
  return out
}

describe("the dock's side padding", () => {
  const padding = declaration('.mp-dock', 'padding')

  it('is one four-value shorthand', () => {
    expect(padding).not.toBeNull()
    expect(values(padding ?? '')).toHaveLength(4)
  })

  it('pads its right with the right inset, and its left with the left', () => {
    const [, right, , left] = values(padding ?? '')
    expect(right).toMatch(/var\(--safe-right\b/u)
    expect(right).not.toMatch(/--safe-left\b/u)
    expect(left).toMatch(/var\(--safe-left\b/u)
    expect(left).not.toMatch(/--safe-right\b/u)
  })
})

describe("the room header's side padding", () => {
  it('pads its right with the right inset, and its left with the left', () => {
    const sides = values(declaration('.mp-room-header', 'padding') ?? '')
    expect(sides).toHaveLength(4)
    const [, right, , left] = sides
    expect(right).toMatch(/var\(--safe-right\b/u)
    expect(right).not.toMatch(/--safe-left\b/u)
    expect(left).toMatch(/var\(--safe-left\b/u)
    expect(left).not.toMatch(/--safe-right\b/u)
  })
})

// The Karaoke room with an option pinned beside the gear, on a phone 320 px
// wide: Back was drawn oval and the name lost its last letter.
describe("the room header's parts, on a small phone", () => {
  it('keeps Back round', () => {
    expect(declaration('.mp-room-header > .mp-iconbtn', 'flex')).toBe('none')
  })

  it('ends a name too long for the bar in an ellipsis', () => {
    const name = '.mp-room-chip__name'
    expect(declaration(name, 'min-width')).toBe('0')
    expect(declaration(name, 'overflow')).toBe('hidden')
    expect(declaration(name, 'text-overflow')).toBe('ellipsis')
  })

  it("gives the name more room, and its icon's place beside a pinned option", () => {
    const small = media('max-width: 350px')
    const chip = '.mp-room-header .mp-room-chip'
    expect(declaration(chip, 'padding', small)).toBe('0 10px')
    const icon = '.mp-room-header--pinned .mp-room-chip svg'
    expect(declaration(icon, 'display', small)).toBe('none')
  })
})

// A room can be its own transport (the Karaoke room during a song, plan S8
// D2 A): then the rail steps aside, the shell's transport does not come in,
// and the band is an empty strip over the room's own bar. The dock is a
// frame that passes taps through, and so must that strip be: it took the
// taps meant for zen's Play and Pause (probe-karaoke.mjs found it).
describe("the dock's band", () => {
  it('takes no taps of its own', () => {
    expect(declaration('.mp-dock > .mp-band', 'pointer-events')).toBe('none')
  })

  it('takes them through a layer that is in', () => {
    expect(declaration('.mp-layer.is-in', 'pointer-events')).toBe('auto')
  })
})

describe("the pill's state word", () => {
  // "Retro Analog Studio· paused": the state is its own flex item, so its
  // text starts a line of its own, and a line's leading space collapses under
  // `nowrap`. The space before the dot is the separator the kit's grammar and
  // the accessible name both have ("<room> · <state>"), so it stays a plain
  // space in the DOM and the state keeps it by never collapsing white space.
  it('keeps the space before its dot', () => {
    expect(declaration('.mp-pill__state', 'white-space')).toBe('pre')
  })

  it('never shrinks, so the name is what gives way', () => {
    expect(declaration('.mp-pill__state', 'flex')).toBe('0 0 auto')
  })
})

// Minimised on scroll, the rail is its one tab. Its tinted plate kept the
// 52 px height it has in the full pill, so it floated in the circle the pill
// became, a ring of bare glass round it (owner, 29 Oct). Shrunk, the pill is
// a circle of the bar's height and the tab fills it, as iOS's own tab bar
// minimises into a single button.
describe('the rail minimised to its one tab', () => {
  it("is a circle of the bar's height", () => {
    expect(declaration('.mp-rail', 'height')).toBe('var(--tabbar-height)')
    expect(declaration('.mp-rail-row.is-min .mp-rail', 'width')).toBe(
      'var(--tabbar-height)',
    )
    expect(declaration('.mp-rail-row.is-min .mp-rail', 'padding')).toBe('0')
  })

  it('fills it with the tab, its plate meeting the glass border', () => {
    expect(declaration('.mp-rail-row.is-min .mp-rail__item', 'height')).toBe(
      '100%',
    )
    expect(declaration('.mp-rail-row.is-min .mp-rail__item', 'width')).toBe(
      null,
    )
    expect(declaration('.mp-rail__item', 'border-radius')).toBe('999px')
  })

  // At 13 px "Progress" is 55 px, and the circle's inside, less the tab's
  // inset, left it 50: the minimised Progress tab read "Progr...". The pill
  // keeps the circle for the shorter labels and grows to a label wider.
  it('grows to a label wider than the circle', () => {
    expect(declaration('.mp-rail-row.is-min .mp-rail', 'min-width')).toBe(
      'max-content',
    )
  })
})

// Each tab had a quarter of the bar, and German's longest, "Fortschritt",
// was cut to "Fortsch..." on a phone 360 px wide. They start from one width
// now, which a longer word passes, so the bar stays even in English.
describe('the widths of the tabs', () => {
  it('start from the symbol and its margins, or from a wider word', () => {
    expect(declaration('.mp-rail__item', 'flex')).toBe('1 1 auto')
    expect(declaration('.mp-rail__item svg', 'width')).toBe('26px')
    expect(declaration('.mp-rail__item svg', 'margin')).toBe('0 13.5px')
  })

  it('leave the one tab of the minimised rail its circle', () => {
    expect(
      declaration('.mp-rail-row.is-min .mp-rail__item svg', 'margin'),
    ).toBe('0')
  })
})

// Android's picture-in-picture window holds the Karaoke room's compact view
// and nothing else: the shell's chrome goes while the room is in there.
describe('the shell in the small window', () => {
  it('draws none of its chrome', () => {
    expect(
      declaration(":root[data-picture-in-picture='on'] .mp-shell", 'display'),
    ).toBe('none')
  })
})

// Harmony's bar holds two pills and "?" beside its name, and at 390 px wide
// they left it "Harmo...". The room is won under the title's end padding,
// between the controls, between Back and the name, and in the pills, whose
// arrow goes before a letter of the name does.
describe("a premium room's name in its bar", () => {
  const PILLS = rules(
    '../../../src/components/room-kit/LevelControl.module.css',
  )
  const BAR = '.mp-pushed--bleed .mp-pushed__bar'
  const END = '.mp-pushed--bleed .mp-pushed__end'
  const TITLE = '.mp-pushed--bleed .mp-pushed__title'
  const NARROW = 'max-width: 374px'
  const NARROWEST = 'max-width: 359px'
  const TWO = '.control:has(+ .control) .pill, .control + .control .pill'
  const ARROWS =
    '.control:has(+ .control) .pill svg, .control + .control .pill svg'

  it('may run its scrim under the control after it', () => {
    const [, end] = values(declaration(TITLE, 'margin') ?? '')
    const [, padding] = values(declaration(TITLE, 'padding') ?? '')
    expect(end).toBe(`-${padding}`)
  })

  it('stands closer to Back beside three controls, and they to each other', () => {
    const three = ':has(> .mp-pushed__end > * > :nth-child(3))'
    expect(
      declaration(
        `.mp-pushed--bleed .mp-pushed__bar${three} > .mp-pushed__title`,
        'margin-left',
      ),
    ).toBe('-12px')
    expect(
      declaration(
        '.mp-pushed--bleed .mp-pushed__end:has(> * > :nth-child(3))',
        'gap',
      ),
    ).toBe('5px')
  })

  // At 320 px "Primera nota" beside "Profesional" lacked 5 px, and at 360 px
  // Croatian's "Vibracija usana" beside "Osnovno" 4, which the bar's own gaps
  // give them.
  it('does so in every room on a phone narrower than 375 px', () => {
    const narrow = media(NARROW)
    expect(declaration(TITLE, 'margin-left', narrow)).toBe('-12px')
    expect(declaration(`${BAR}, ${END}`, 'gap', narrow)).toBe('5px')
  })

  // "Vibracija usana" again, which lacked 6 px at 320 px.
  it('has the ends of the bar as well on the narrowest phones', () => {
    const narrowest = media(NARROWEST)
    expect(declaration(BAR, 'padding-left', narrowest)).toBe(
      'max(8px, var(--safe-left))',
    )
    expect(declaration(BAR, 'padding-right', narrowest)).toBe(
      'max(8px, var(--safe-right))',
    )
  })

  // Harmony at 320 px: "Ar..." beside "Turnos" and "Cantante". The bar, the
  // pills and the name each give way there.
  it('takes smaller type beside three controls on the narrowest phones', () => {
    const narrowest = media(NARROWEST)
    const three =
      '.mp-pushed--bleed .mp-pushed__bar:has(> .mp-pushed__end > * > :nth-child(3))'
    expect(
      declaration(`${three} > .mp-pushed__title`, 'font-size', narrowest),
    ).toBe('14px')
    expect(declaration(three, 'gap', narrowest)).toBe('4px')
    expect(declaration(TWO, 'padding', media(NARROWEST, PILLS))).toBe('0 5px')
  })

  // The website draws the same rooms under a bar of its own, where "Harmony"
  // was "Har..." at 390 px beside "Together". It takes each step the shell's
  // bar takes.
  describe('on the website', () => {
    const WEB = rules(
      '../../../src/features/exercises/rooms/WebRoomHost.module.css',
    )
    const three = ':has(> .mp-pushed__end > * > :nth-child(3))'
    const controls =
      '.mp-pushed--bleed .mp-pushed__end:has(> * > :nth-child(3))'
    const ANY = 'any width'
    const at = (query: string, css: string) =>
      query === ANY ? css : media(query, css)

    it.each([
      [TITLE, 'margin', ANY],
      [controls, 'gap', ANY],
      [`${BAR}${three} > .mp-pushed__title`, 'margin-left', ANY],
      [`${BAR}, ${END}`, 'gap', NARROW],
      [TITLE, 'margin-left', NARROW],
      [BAR, 'padding-left', NARROWEST],
      [BAR, 'padding-right', NARROWEST],
      [`${BAR}${three}`, 'gap', NARROWEST],
      [controls, 'gap', NARROWEST],
      [`${BAR}${three} > .mp-pushed__title`, 'font-size', NARROWEST],
    ])('gives way as in the app: %s, %s (%s)', (selector, property, query) => {
      const app = declaration(selector, property, at(query, CSS))
      expect(app).not.toBeNull()
      const web = selector
        .replaceAll('.mp-pushed--bleed ', '')
        .replaceAll('.mp-pushed__', '.')
      expect(declaration(web, property, at(query, WEB))).toBe(
        app!.replace(/var\(--safe-(\w+)\)/gu, 'env(safe-area-inset-$1, 0px)'),
      )
    })
  })

  it("keeps two pills' arrows from 390 px up, and one's from 360", () => {
    expect(declaration(ARROWS, 'width', PILLS)).toBe('10px')
    expect(
      declaration(ARROWS, 'display', media('max-width: 389px', PILLS)),
    ).toBe('none')
    expect(declaration('.pill svg', 'display', media(NARROWEST, PILLS))).toBe(
      'none',
    )
    expect(declaration(TWO, 'padding', PILLS)).toBe('0 7px 0 9px')
  })
})

// Under a row's name, More says how things stand there. 190 px are left for
// it at 320 px wide, and "La melodía que canta todo el mundo" takes 223.
describe("the line under a row's name in More", () => {
  const LINE = '.mp-more-row__state'

  it('takes a second line on the narrowest phones, and is never cut', () => {
    expect(declaration(`.mp-more-row__name, ${LINE}`, 'white-space')).toBe(
      'nowrap',
    )
    expect(declaration(LINE, 'white-space', media('max-width: 359px'))).toBe(
      'normal',
    )
  })

  // On its side the sheet has two columns. In the 640 px that sheets keep,
  // they left the line 155 px. "Microphone, storage, appearance" takes 211.
  it('has the room for it on a phone held sideways, and a second line there', () => {
    const sideways = media('orientation: landscape) and (min-width: 640px')
    const sheet = "[role='dialog'].mp-more"
    expect(declaration(sheet, 'max-width', sideways)).toBe('960px')
    expect(declaration(LINE, 'white-space', sideways)).toBe('normal')
  })
})

// A notice's words share their line with its action only while they keep
// 150 px, about twenty characters. "Activar micrófono" is 152 px wide and at
// 320 px left them 76, a column of words broken in the middle; so did "Open
// mic settings", in English.
describe("a notice's words beside its action", () => {
  const PILL = rules('../../../src/components/notice-pill/notice-pill.css')
  const BODY = '.mp-notice-pill__body'
  const px = (selector: string, property: string): number[] =>
    values(declaration(selector, property, PILL) ?? '').map(parseFloat)

  it('keep 150 px, or the action takes the line below', () => {
    const [, , basis] = px(BODY, 'flex')
    const [icon] = px('.mp-notice-pill__icon', 'width')
    const [gap] = px(BODY, 'gap')
    const [, right, , left] = px(BODY, 'padding')
    expect(basis! - icon! - gap! - right! - left!).toBe(150)
    expect(declaration('.mp-notice-pill', 'flex-wrap', PILL)).toBe('wrap')
  })

  it("and the action stands at the pill's end there, inside it", () => {
    const actions = '.mp-notice-pill__actions'
    expect(declaration(actions, 'margin-left', PILL)).toBe('auto')
    expect(declaration(actions, 'max-width', PILL)).toBe('100%')
  })
})

describe("the Legend's room on a small phone", () => {
  const LEGEND = rules('./shell/legend/legend.css')

  it('scrolls a result too long for it, and no part gives up its height', () => {
    // "Sign in" was 14 px high on a 320 px phone: a button of 52 px shrinks
    // to its word before a column scrolls.
    expect(declaration('.mp-legend-result', 'overflow-y', LEGEND)).toBe('auto')
    expect(declaration('.mp-legend-result > *', 'flex', LEGEND)).toBe('none')
  })

  it('gives a button alone in its row the whole row', () => {
    // "Back to the Legend" is 131 px wide, and half the row was 123.
    expect(
      declaration('.mp-legend-pair > :only-child', 'grid-column', LEGEND),
    ).toBe('1 / -1')
  })

  it('keeps the calendar its size beside a line that wraps', () => {
    expect(declaration('.mp-legend-door__when svg', 'flex', LEGEND)).toBe(
      'none',
    )
  })

  it('sets its two buttons side by side on a phone held sideways', () => {
    // Signed out they stand one over the other, for their longer words. On
    // its side a phone has the width for both, and not the height: at
    // 740x360 the two rows covered most of the melody.
    const pair = ".mp-legend-pair[data-stack='true']"
    const columns = 'grid-template-columns'
    expect(declaration(pair, columns, LEGEND)).toBe('minmax(0, 1fr)')
    expect(
      declaration(
        pair,
        columns,
        media('orientation: landscape) and (max-height: 500px', LEGEND),
      ),
    ).toBe('repeat(2, minmax(0, 1fr))')
  })

  it('sets the mic beside the melody on a phone held sideways', () => {
    // Under it the mic left the lane 72 px at 740x360 and 102 at 844x390. It
    // keeps 48 free over its highest row and 48 under its lowest, so A3, B3,
    // C4 and E4 all stood on one line.
    const side = media('orientation: landscape) and (max-height: 500px', LEGEND)
    const take = '.mp-legend-take:has(> .mp-legend-take__dock)'
    expect(declaration(take, 'display', side)).toBe('grid')
    const [chip, stage, hint] = [
      ...(declaration(take, 'grid-template', side) ?? '').matchAll(
        /'(\w+) (\w+)'/gu,
      ),
    ]
    expect(chip?.slice(1)).toEqual(['chip', 'dock'])
    expect(stage?.slice(1)).toEqual(['stage', 'dock'])
    expect(hint?.slice(1)).toEqual(['hint', 'dock'])
    for (const [part, area] of [
      ['.mp-legend-take > .mp-legend-chip', 'chip'],
      ['.mp-legend-take__stage', 'stage'],
      ['.mp-legend-take__hint', 'hint'],
      ['.mp-legend-take__dock', 'dock'],
    ] as const) {
      expect(declaration(part, 'grid-area', side), part).toBe(area)
    }
  })

  it('counts in under the lowest note there, and in one row', () => {
    const side = media('orientation: landscape) and (max-height: 500px', LEGEND)
    // On the hint's line: its 21 px and the 6 over it.
    const hint = '.mp-legend-take__hint'
    const line =
      Number.parseFloat(declaration(hint, 'min-height', LEGEND) ?? '') +
      Number.parseFloat(declaration(hint, 'margin', LEGEND) ?? '')
    expect(declaration('.mp-legend-merc', 'bottom', side)).toBe(`-${line}px`)
    // German's line is the longest: 510 px, with 28 at its ends and an edge.
    expect(
      Number.parseFloat(
        declaration('.mp-legend-bubble', 'max-width', side) ?? '',
      ),
    ).toBeGreaterThanOrEqual(510 + 28 + 2)
  })

  it('starts a note over the buttons where the ground is solid', () => {
    const dock = '.mp-legend-dock'
    const top = Number.parseFloat(
      declaration(
        `${dock}:has(> .mp-legend-note:first-child)`,
        'padding-top',
        LEGEND,
      ) ?? '',
    )
    // The last stop has no alpha, so nothing under the dock shows from there.
    const stop = /, #05081a (\d+)%\)$/u.exec(
      declaration(dock, 'background', LEGEND) ?? '',
    )
    expect(stop).not.toBeNull()
    // Under the note's top: its line, the buttons, the line under them, the
    // gaps between and the dock's foot, as on a phone.
    const below = 17 + 12 + 52 + 12 + 36 + 16
    expect(((top + below) * Number(stop?.[1])) / 100).toBeLessThanOrEqual(top)
  })
})
