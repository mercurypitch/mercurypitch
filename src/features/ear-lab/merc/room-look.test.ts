// The drill room's look (docs/plans/ear-lab-native-look.md): the native
// app's language, not the brass room it replaced. Its stylesheets, and
// the bench's since it was drawn in the same light, carry no brass,
// parchment or serif; the kit's colours stand where they were, and every
// station lights the stage in its own two colours, its tile and its
// sheet too.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { REACH } from '@/components/mic/mic-waves'
import { STATION_ORDER } from './stations'

const SHEETS = {
  room: 'src/features/ear-lab/merc/room.module.css',
  plate: 'src/features/ear-lab/merc/plate.module.css',
  loupe: 'src/features/ear-lab/merc/loupe.module.css',
  bench: 'src/features/ear-lab/merc/bench.module.css',
  report: 'src/features/ear-lab/merc/report.module.css',
  rooms: 'src/features/premium-exercises/ear-rooms-row.module.css',
} as const

/** A sheet's text without its comments, which may name what went. */
function css(path: string): string {
  return readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//gu, '')
}

/** WCAG contrast of white at `alpha` over the fill `hex`. */
function onFill(hex: string, alpha: number): number {
  const fill = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const ink = fill.map((c) => 255 * alpha + c * (1 - alpha))
  const lum = (rgb: number[]): number => {
    const [r, g, b] = rgb.map((c) => {
      const v = c / 255
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  return (lum(ink) + 0.05) / (lum(fill) + 0.05)
}

describe("the drill room's stylesheets", () => {
  for (const [name, path] of Object.entries(SHEETS)) {
    it(`${name}: no brass, parchment or serif left`, () => {
      const text = css(path)
      // The brass room's tokens and its three brasses.
      expect(text).not.toMatch(/--merc-/u)
      expect(text).not.toMatch(/#c9a45e|#e7c67d|#f0d697|#efe6d6|#24190a/iu)
      expect(text).not.toMatch(/231 198 125|201 164 94|239 230 214/u)
      // Inter for every word: no Crimson Pro, no serif but sans-serif.
      expect(text).not.toMatch(/crimson/iu)
      expect(text).not.toMatch(/(?<!sans-)serif/iu)
    })
  }

  it.each([
    ['room', SHEETS.room],
    ['bench', SHEETS.bench],
  ])(
    "%s: writes a lit button's small line at 4.5:1 or more on the filled violet",
    (_, path) => {
      const text = css(path)
      const fill = /--room-lit-fill: (#[\da-f]{6})/u.exec(text)?.[1] ?? ''
      const small = /\n\.primary small \{([^}]*)\}/u.exec(text)?.[1] ?? ''
      const said = /color: (?:#fff;|rgb\(255 255 255 \/ (\d+)%\);)/u.exec(small)

      expect(fill).toBe('#7c4dff')
      expect(said).not.toBeNull()
      const alpha = said?.[1] === undefined ? 1 : Number(said[1]) / 100
      expect(onFill(fill, alpha)).toBeGreaterThanOrEqual(4.5)
    },
  )

  it("keeps the kit's colours: lit violet, the filled violet, teal and red", () => {
    const room = css(SHEETS.room)
    expect(room).toContain('--room-lit: #9a87f0')
    expect(room).toContain('--room-lit-fill: #7c4dff')
    expect(room).toContain('--room-right: #2ee6c9')
    expect(room).toContain('--room-wrong: #ff6a5c')
  })

  it('lights the stage in each station its own pair of colours', () => {
    const room = css(SHEETS.room)
    for (const station of STATION_ORDER) {
      expect(room, station).toContain(`.room[data-station='${station}']`)
    }
  })

  it("lights each station's tile and sheet in the same pair", () => {
    const room = css(SHEETS.room)
    const bench = css(SHEETS.bench)
    const pair = (text: string, selector: string): string[] => {
      const block = text.slice(text.indexOf(selector))
      return [/--room-a: (#[0-9a-f]+)/u, /--room-b: (#[0-9a-f]+)/u].map(
        (re) => re.exec(block)?.[1] ?? '',
      )
    }
    const channels = (hex: string): string =>
      [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(' ')
    for (const station of STATION_ORDER) {
      const [a, b] = pair(room, `.room[data-station='${station}']`)
      const block = bench.slice(bench.indexOf(`[data-faculty='${station}']`))
      expect(block, station).toMatch(
        new RegExp(
          `--station-a: ${channels(a)};\\s*--station-b: ${channels(b)};`,
          'u',
        ),
      )
    }
  })
})

/** Every rule of a sheet, outermost first: its selector or at-rule, and
 *  what stands between its braces. */
function rules(text: string): { head: string; body: string }[] {
  const found: { head: string; body: string }[] = []
  let from = 0
  for (let open = text.indexOf('{'); open !== -1; ) {
    let depth = 1
    let end = open + 1
    for (; depth > 0 && end < text.length; end += 1) {
      if (text[end] === '{') depth += 1
      if (text[end] === '}') depth -= 1
    }
    const head = text.slice(from, open).split(';').pop() ?? ''
    const body = text.slice(open + 1, end - 1)
    found.push({ head: head.replace(/\s+/gu, ' ').trim(), body })
    from = end
    open = text.indexOf('{', from)
  }
  return found
}

/** The space a rule leaves between columns, in px. */
function columnGap(body: string): number {
  const own = /\scolumn-gap: (\d+)px;/u.exec(body)?.[1]
  const both = /\sgap: ([^;]+);/u.exec(body)?.[1].split(' ')
  return parseInt(own ?? both?.at(-1) ?? '', 10)
}

/** The element a selector styles: its last compound, without what `:has()`
 *  and `:not()` only ask about. */
function subject(selector: string): string {
  let plain = selector
  for (let before = ''; before !== plain; ) {
    before = plain
    plain = plain.replace(/:(?:has|not|is)\([^()]*\)/gu, '')
  }
  return (
    plain
      .trim()
      .split(/[\s>+~]+/u)
      .pop() ?? ''
  )
}

describe('a width asked by a container query', () => {
  // The pads asked their own, so half of the rule applied and half did not:
  // on a phone of 360 or 375 px Gravity's twelve keys lost their places and
  // kept fourteen columns, each 20 px wide.
  it.each(Object.entries(SHEETS))(
    "%s: is an ancestor's, never the styled element's own",
    (_, path) => {
      const sheet = rules(css(path))
      const owners = new Map<string, string>()
      for (const { head, body } of sheet.flatMap((rule) =>
        rule.head.startsWith('@container') ? rules(rule.body) : [rule],
      )) {
        const name = /container:\s*([\w-]+)\s*\//u.exec(body)?.[1]
        if (name !== undefined && !head.startsWith('@')) {
          owners.set(name, subject(head))
        }
      }
      for (const { head, body } of sheet) {
        const name = /^@container ([\w-]+) \(/u.exec(head)?.[1]
        if (name === undefined) continue
        const owner = owners.get(name)
        expect(owner, `${name} is named in this sheet`).toMatch(/^\./u)
        const styled = rules(body).flatMap((rule) =>
          rule.head.split(/,(?![^(]*\))/u).map(subject),
        )
        expect(styled.length).toBeGreaterThan(0)
        for (const compound of styled) {
          expect(compound.match(/\.[\w-]+/gu) ?? []).not.toContain(owner)
        }
      }
    },
  )

  // The stage's compact rules ask the nearest container, and mean the shell.
  // The console is 600 px wide at most: a container on every screen, it
  // answered for the shell, and a tablet and a desk lost every note under
  // the pads.
  it("the console answers for the shell only where the shell is as narrow as the stage's compact rules ask", () => {
    const compact = '@container (max-width: 860px)'
    const asked = rules(css('src/features/ear-lab/EarStage.module.css'))
      .map(({ head }) => head)
      .filter((head) => head.startsWith('@container'))
    const holding = rules(css(SHEETS.room))
      .filter(({ body }) => /\bcontainer(?:-name|-type)?:/u.test(body))
      .map(({ head }) => head)

    expect(asked).toEqual([compact, compact])
    expect(holding).toEqual([compact])
  })

  /** The room's own rules, read once. */
  const room = rules(css(SHEETS.room))

  /** Its rules for a console no wider than so many rem. */
  const narrow = room.flatMap(({ head, body }) => {
    const limit = /^@container merc-console \(max-width: ([\d.]+)rem\)$/u.exec(
      head,
    )?.[1]
    return limit === undefined
      ? []
      : [{ limit: Number(limit) * 16, held: rules(body) }]
  })

  /** Those of them, in the sheet's order, that hold on a phone `width` px
   *  wide: its console has 16 px on each side. */
  const onPhone = (width: number): Array<{ head: string; body: string }> =>
    narrow.flatMap(({ limit, held }) => (width - 32 <= limit ? held : []))

  it("the pads ask the console's, and a 360 px phone keeps the rows as drawn", () => {
    const columns = (width: number): Record<string, number> =>
      Object.fromEntries(
        onPhone(width).flatMap(({ head, body }) => {
          const shape = /^\.pads\[data-shape='(\w+)'\]$/u.exec(head)?.[1]
          const count = /grid-template-columns: repeat\((\d+),/u.exec(body)?.[1]
          return shape !== undefined && count !== undefined
            ? [[shape, Number(count)]]
            : []
        }),
      )
    // 68 px a key on a phone 320 px wide. The intervals' own four stay.
    expect(columns(320)).toEqual({ ladder: 4, octave: 4 })
    expect(columns(360)).toEqual({})
  })

  it.each([360, 375, 390])(
    "the octave's keys are 44 px wide at least on a phone of %i px",
    (width) => {
      const octave = [...room, ...onPhone(width)].filter(
        ({ head }) => head === ".pads[data-shape='octave']",
      )
      const gap = columnGap(octave.at(-1)?.body ?? '')
      // Fourteen columns, and a key is two of them.
      const column = (width - 32 - 13 * gap) / 14
      expect(2 * column + gap).toBeGreaterThanOrEqual(44)
    },
  )

  /** What the sheet gives a property on a phone `width` px wide: its last
   *  rule that holds there, a narrow console's after the sheet's own. */
  const given = (
    width: number,
    selectors: readonly string[],
    property: string,
  ): string | undefined => {
    const asked = new RegExp(`(?:^|\\s)${property}: ([^;]+);`, 'u')
    return [...room, ...onPhone(width)]
      .filter(({ head }) => selectors.includes(head))
      .map(({ body }) => asked.exec(body)?.[1])
      .filter((value) => value !== undefined)
      .at(-1)
  }

  it.each([320, 360, 375, 390])(
    "a judged pad's mark keeps clear of the interval's name on a phone of %i px",
    (width) => {
      const pads = ".pads[data-shape='grid34']"
      const of = (selectors: readonly string[], property: string): number =>
        parseInt(given(width, selectors, property)?.split(' ').at(-1) ?? '', 10)
      // Four pads a row, and a judged one's edge is 2 px.
      const pad = (width - 32 - 3 * of(['.pads', pads], 'gap')) / 4
      // The name stands in the middle, "M6" the widest: 29.3 px of Inter 600
      // at 19 px. The mark is drawn in the middle 11 px of 16.
      const nameEnds = pad / 2 + 29.3 / 2
      const markBegins =
        pad -
        2 -
        of(['.padMark', `${pads} .padMark`], 'right') -
        of([`${pads} .padMark :global(svg)`], 'width') * (13.5 / 16)
      expect(markBegins - nameEnds).toBeGreaterThan(1)
    },
  )

  it.each([320, 360, 375, 390])(
    "an interval's name keeps its one line on a phone of %i px, judged or not",
    (width) => {
      const pads = ".pads[data-shape='grid34']"
      const pad = `${pads} .pad`
      const name = `${pads} .padSub`
      const said = (selectors: readonly string[], property: string): string =>
        given(width, selectors, property) ?? ''
      const [, type] = /500 (\d+)px/u.exec(said(['.padSub'], 'font')) ?? []
      const size = parseInt(said([name], 'font-size') || type, 10)
      const spacing = parseFloat(said([name], 'letter-spacing') || '0')
      // "Perfect 4th" is 69.5 px of Inter 500 at 13 px, and the French "Tierce
      // min.", held together, 69.4: eleven characters each.
      const wide = (69.5 * size) / 13 + 11 * spacing * size
      const gap = parseInt(said(['.pads', pads], 'gap').split(' ').at(-1)!, 10)
      // Edge and padding are the same together with a verdict and without.
      const beside =
        said([pad], 'padding-inline') ||
        said([pad], 'padding').split(/\s+(?=calc)/u)[1]
      const both = /^calc\((\d+)px - var\(--edge\)\)$/u.exec(beside)?.[1]
      const room = (width - 32 - 3 * gap) / 4 - 2 * parseInt(both ?? '', 10)
      expect(room - wide).toBeGreaterThan(0)
    },
  )

  it("a verdict takes a pad's thicker edge from its padding", () => {
    // On a phone 360 px wide "Perfect 4th" took a second line with it, and the
    // rows under it moved 17 px.
    const pads = ".pads[data-shape='grid34']"
    const body = (head: string): string =>
      room.filter((rule) => rule.head === head).at(-1)?.body ?? ''
    const drawn = (head: string): string | undefined =>
      /\sborder: (\d+px) /u.exec(body(head))?.[1]
    const edge = (head: string): string | undefined =>
      /--edge: (\d+px);/u.exec(body(head))?.[1]
    expect(edge(`${pads} .pad`)).toBe(drawn('.pad'))
    const looks = ['picked-right', 'truth', 'picked-wrong']
    const judged = `${pads} .pad:is( ${looks.map((look) => `[data-look='${look}']`).join(', ')} )`
    for (const look of looks) {
      expect(edge(judged), look).toBe(drawn(`.pad[data-look='${look}']`))
    }
    expect(edge(judged)).not.toBe(edge(`${pads} .pad`))
  })

  it.each([320, 360, 375, 390])(
    "a judged key's mark keeps clear of the degree under it on a phone of %i px",
    (width) => {
      const octave = ".pads[data-shape='octave']"
      const between = `${octave} > :is( :nth-child(2), :nth-child(4), :nth-child(7), :nth-child(9), :nth-child(11) )`
      const either = ":is([data-shape='ladder'], [data-shape='octave'])"
      const mark = `${octave} .padMark`
      const of = (selectors: readonly string[], property: string): number =>
        parseFloat(given(width, selectors, property) ?? '')
      const [, size, line] =
        /600 (\d+)px\/([\d.]+)/u.exec(
          given(width, ['.padLabel'], 'font') ?? '',
        ) ?? []
      // The tick, the taller of the two marks, is drawn down to 18 of its 24.
      const drawn = given(width, [`${mark} :global(svg)`], 'height') ?? '20px'
      const markEnds =
        of([`.pads${either} .padMark`, mark], 'top') + parseFloat(drawn) * 0.75
      // A judged key's edge is 2 px; a digit is 0.727 em of Inter, in the
      // middle of its line, and the line ends 9 px over the key's own end.
      const nameBegins = (key: number, em: number): number =>
        key - 2 - 2 - 9 - (em * Number(line) + em * 0.727) / 2

      const level = `${octave} > :nth-child(n)`
      const natural = nameBegins(of([octave, level], '--pad-h'), Number(size))
      const flat = nameBegins(
        of([between, level], '--pad-h'),
        of([`${between} .padLabel`], 'font-size'),
      )
      expect(natural - markEnds).toBeGreaterThan(1)
      expect(flat - markEnds).toBeGreaterThan(1)
    },
  )

  // Inter at 13 px: 600 for the count, 500 for the tempo beside it.
  it.each([
    ['Partitura 12 de 12, 100 BPM', [107, 54.4]],
    ['Chart 12 of 12, 100 BPM', [85, 54.4]],
    ['Pregunta 12 de 12', [109.9]],
  ])('a run of twelve keeps its dots on one line: %s', (_, words) => {
    const least = /minmax\((\d+)px, (\d+)px\)/u.exec(
      given(320, ['.dots'], 'grid-auto-columns') ?? '',
    )
    expect(given(320, ['.dots'], 'grid-auto-flow')).toBe('column')
    const pill = 320 - 32 - 2 - 2 * 13
    const room = pill - 8 * words.length - words.reduce((a, b) => a + b, 0)
    expect(12 * Number(least?.[1])).toBeLessThanOrEqual(room)
    // And 3 px apart wherever there is room for it.
    const dot = parseFloat(given(390, ['.dot'], 'width') ?? '')
    expect(Number(least?.[2]) - dot).toBe(3)
  })

  // Next went to a second row on a phone 375 px wide, and the instrument lost
  // 52 px to it. The words' own widths, in Inter 600: at 14 px in the two
  // outlined buttons, at 15 px in Next. The Spanish are as long as they get.
  it.each([
    ['Hear it again, Compare, Next', [85.2, 61.9, 34]],
    ['Otra vez, Comparar, Siguiente', [56.6, 67.4, 68.3]],
  ])(
    'the three buttons after a miss stand in one row on every phone: %s',
    (_, [again, compare, next]) => {
      const button = (
        phone: number,
        name: '.again' | '.next',
        word: number,
      ): number => {
        const three = `.bottomRow:has(.compare) ${name}`
        const [, right, , left = right] = (
          given(phone, [name, three], 'padding') ?? ''
        )
          .split(' ')
          .map((side) => parseInt(side, 10))
        const symbol =
          given(phone, [`${three} > :global(svg)`], 'display') === 'none'
            ? 0
            : 6 + (name === '.again' ? 18 : 16)
        const edges = name === '.again' ? 2 : 0
        const least = given(phone, [name, three], 'min-width') ?? '0'
        return Math.max(
          parseInt(least, 10),
          word + symbol + right + left + edges,
        )
      }
      const cut: number[] = []
      for (let phone = 320; phone <= 430; phone += 1) {
        const gap = columnGap(
          ` gap: ${given(phone, ['.bottomRow', '.bottomRow:has(.compare)'], 'gap')};`,
        )
        const row =
          button(phone, '.again', again) +
          button(phone, '.again', compare) +
          button(phone, '.next', next) +
          2 * gap
        if (!(row <= phone - 32)) cut.push(phone)
      }
      expect(cut).toEqual([])
    },
  )

  describe.each([320, 360, 375, 390])(
    "The Grid's four pads in one row, on a phone of %i px",
    (width) => {
      const gap = parseInt(
        given(width, [".pads[data-shape='row4']"], 'gap') ?? '',
        10,
      )
      // Four pads and three gaps, and inside each pad's own edges.
      const inside = (width - 32 - 3 * gap) / 4 - 2

      it('keeps the longest name, Fourth, in one word', () => {
        const size = given(
          width,
          ['.padLabel', ".pads[data-shape='row4'] .padLabel"],
          'font-size',
        )
        // 63.2 px in Inter 600 at 20 px, the size a pad's name has. A pad
        // keeps 4 px free on each side.
        const word = (63.2 / 20) * parseInt(size ?? '20', 10)
        expect(word).toBeLessThanOrEqual(inside - 8)
      })

      it('keeps what it says under a name inside the pad', () => {
        const twoLines =
          given(
            width,
            [".pads[data-shape='row4'] .padCaption"],
            'white-space',
          ) === 'normal'
        // In Inter 600 at 13 px: "The answer" on one line, or the longest
        // word a language has there on two ("correcta").
        expect(twoLines ? 53 : 73.6).toBeLessThanOrEqual(inside)
      })
    },
  )

  describe.each([320, 360, 375, 390])(
    'the pads of a grid on a phone of %i px',
    (width) => {
      // Critique's six, with a name alone on each.
      const six = ".pads[data-shape='three']:has(> :nth-child(4))"
      const gap = parseInt(given(width, ['.pads'], 'gap') ?? '', 10)
      // Three pads and two gaps, and inside each pad its own edges, 2 px
      // once the answer is out, and the 4 px it keeps free on each side.
      const inside = (width - 32 - 2 * gap) / 3 - 4 - 8
      const size = parseInt(
        given(
          width,
          ['.padLabel', `${six}:not(:has(.padSub)) .padLabel`],
          'font-size',
        ) ?? '20',
        10,
      )

      // The widths in Inter 600 at 20 px, less the 0.2 px a letter gives up.
      it.each([
        ['Sibilance', 86.6],
        ['Pumping', 84.2],
        ['Aspereza', 89.8],
        ['Sibilancia', 91.3],
        ['Estrechez', 94.4],
      ])('keeps %s in one word', (_, wide) => {
        expect((wide / 20) * size).toBeLessThanOrEqual(inside)
      })

      it('keeps the words clear of the mark once the answer is out', () => {
        // Every pad 64 px high: two of them in a row, or two rows of three.
        const grid =
          ".pads[data-centred]:is( [data-shape='two'], [data-shape='three']:has(> :nth-child(4)) )"
        const answered = `${grid} .pad:has(.padCaption:not(:empty))`
        expect(given(width, [answered], 'justify-content')).toBe('flex-end')
        const low = parseInt(
          given(width, [answered], 'padding-bottom') ?? '',
          10,
        )
        const top = parseInt(
          given(
            width,
            ['.pads[data-centred] .padMark', `${grid} .padMark`],
            'top',
          ) ?? '',
          10,
        )
        // From the pad's top edge: 64 px of pad, 2 of edge, "Your pick" at
        // 13 px, 3 of gap, and a name's line of 1.08 at 20 px, whose capitals
        // begin 3.5 px down. The mark is drawn in the middle 11 px of 16.
        const capitals = 64 - 2 - low - 13 - 3 - 20 * 1.08 + 3.5
        expect(2 + top + 13.5).toBeLessThanOrEqual(capitals)
      })
    },
  )

  it("Merc's row is as tall as his words where the console scrolls", () => {
    const row = rules(css(SHEETS.room)).find((rule) => rule.head === '.mercRow')
    expect(row?.body).toMatch(/\sflex: none;/u)
  })

  it("a long line in the run's pill never makes the room wider than the phone", () => {
    const room = rules(css(SHEETS.room))
    const bodyOf = (head: string): string =>
      room.find((rule) => rule.head === head)?.body ?? ''
    expect(bodyOf('.room')).toMatch(
      /\sgrid-template-columns: minmax\(0, 1fr\);/u,
    )
    // The words cannot break, so the trace is what gives way.
    expect(bodyOf('.level')).toMatch(/\swhite-space: nowrap;/u)
    expect(bodyOf('.trace')).toMatch(/\sflex: 0 1 auto;/u)
    expect(bodyOf('.trace')).toMatch(/\smin-width: 0;/u)
  })

  it('two buttons under a question are halves until a long word needs more', () => {
    const room = rules(css(SHEETS.room))
    const bodyOf = (head: string): string =>
      room.find((rule) => rule.head === head)?.body ?? ''
    expect(bodyOf('.confirmActions')).toMatch(/\sdisplay: flex;/u)
    expect(bodyOf('.confirmActions')).toMatch(/\sgap: 12px;/u)
    const button = bodyOf('.confirmActions > *')
    // From their halves, not from nothing: the two have different padding.
    expect(button).toMatch(/\sflex: 1 1 calc\(50% - 6px\);/u)
    expect(button).toMatch(/\smin-width: min-content;/u)
    expect(button).toMatch(/\spadding-inline: 10px;/u)
  })

  it("an interval's name in two lines makes its key taller", () => {
    const key = rules(css(SHEETS.room)).find(
      (rule) => rule.head === ".pads[data-shape='grid34'] .pad",
    )
    expect(key?.body).toMatch(/\sheight: auto;/u)
    expect(key?.body).toMatch(/\smin-height: var\(--pad-h\);/u)
  })
})

describe("a sung answer's mic", () => {
  const all = rules(css(SHEETS.room))
  const inside = (head: string): ReturnType<typeof rules> =>
    rules(all.find((rule) => rule.head === head)?.body ?? '')

  it.each([
    ['a phone over 700 px high', all],
    ['a phone up to 700 px high', inside('@media (max-height: 700px)')],
    [
      'a phone on its side up to 400',
      inside('@media (orientation: landscape) and (max-height: 400px)'),
    ],
  ])('has the word under it past its circles: %s', (_, sheet) => {
    const px = (head: string, property: string): number =>
      parseFloat(
        new RegExp(`\\s${property}: ([\\d.]+)px;`, 'u').exec(
          sheet.find((rule) => rule.head === head)?.body ?? '',
        )?.[1] ?? '',
      )
    // Where a circle sent in the quiet is gone, past the disc's edge. To the
    // pixel: the last of it is all but unseen.
    const disc = px('.micHost > button', '--mic-size')
    const reach = (disc / 2) * (REACH.quiet - 1)
    expect(px('.micHost', 'gap')).toBeGreaterThan(reach - 1)
  })
})

describe('the row after a run: Calibrate, Run again and Done', () => {
  const plate = rules(css(SHEETS.plate))
  const bodyOf = (head: string): string =>
    plate.find((rule) => rule.head === head)?.body ?? ''
  const px = (body: string, property: string): number =>
    parseFloat(
      new RegExp(`\\s${property}: (?:0 |)([\\d.]+)px`, 'u').exec(body)?.[1] ??
        '',
    )

  // The three labels in Inter 600 at 16 px, measured in a browser.
  it.each([
    ['English', 69.7, 76.4, 40.5],
    ['Spanish', 61.1, 82.1, 50.3],
    ['German', 84.1, 72.8, 44.8],
    ['French', 61.2, 54.5, 63.1],
  ])('keeps each label on one line from 340 px up (%s)', (_, ...labels) => {
    const oneLine = rules(bodyOf('@media (min-width: 340px)')).find(
      (rule) => rule.head === '.pair > *',
    )
    expect(oneLine?.body).toMatch(/\swhite-space: nowrap;/u)
    // And the row holds them, so no button is pushed off its end.
    const ends =
      2 * (px(bodyOf('.plain'), 'padding') + px(bodyOf('.plain'), 'border'))
    const needs = labels.reduce((sum, label) => sum + label + ends, 0)
    expect(needs + 2 * px(bodyOf('.pair'), 'gap')).toBeLessThan(340 - 32)
  })
})

describe("the lines under a run's number", () => {
  it('never leave their last word alone: "más alto, / más seguridad"', () => {
    const lines = rules(css(SHEETS.plate)).find(
      (rule) =>
        rule.head.includes('.direction') && rule.head.includes('.stats'),
    )
    expect(lines?.body).toMatch(/\stext-wrap: pretty;/u)
  })
})

describe("the report's range: four weeks, twelve weeks, all", () => {
  const report = rules(css(SHEETS.report))
  const bodyOf = (head: string): string =>
    report.find((rule) => rule.head === head)?.body ?? ''
  const px = (body: string, property: string): number =>
    parseFloat(
      new RegExp(`\\s${property}: (?:0 |)([\\d.]+)px`, 'u').exec(body)?.[1] ??
        '',
    )

  // The three labels in Inter at 15 px, 600 for the longest, 500 for the
  // others, measured in a browser.
  it.each([
    ['English', 60.1, 66.4, 18.2],
    ['Spanish', 78.2, 84.7, 36.0],
    ['German', 72.7, 79.1, 55.1],
    ['French', 82.3, 88.9, 31.8],
  ])('stands on one line on a phone 320 px wide (%s)', (_, ...labels) => {
    const button = bodyOf('.rangeButton')
    // A button is as wide as its label at least, and takes that from the
    // shorter ones.
    expect(button).toMatch(/\sflex: 1 1 0;/u)
    expect(button).toMatch(/\smin-width: max-content;/u)
    // And the row holds the three.
    const ends = 2 * (px(button, 'padding') + px(button, 'border'))
    const needs = labels.reduce((sum, label) => sum + label + ends, 0)
    const row = bodyOf('.range')
    const own = 2 * (px(row, 'padding') + px(row, 'border') + px(row, 'gap'))
    expect(needs + own).toBeLessThan(320 - 2 * 16)
  })
})

describe("the console's wide buttons", () => {
  it.each(['.primary', '.secondary'])(
    'leave no word alone on a second row: "… : D’un / cheveu" (%s)',
    (head) => {
      const button = rules(css(SHEETS.room)).find((rule) => rule.head === head)
      expect(button?.body).toMatch(/\stext-wrap: pretty;/u)
    },
  )
})

describe('the big pair of pads on a phone 360 px wide', () => {
  const room = rules(css(SHEETS.room))
  const bodyOf = (sheet: typeof room, head: string): string =>
    sheet.find((rule) => rule.head === head)?.body ?? ''
  const narrow = rules(
    bodyOf(room, '@container merc-console (max-width: 21rem)'),
  )

  it.each(['picked-right', 'truth', 'picked-wrong'])(
    'has "The second" on one line, also once the answer is out (%s)',
    (look) => {
      // Inter 600 at 23 px, the letters 1% closer, measured in a browser.
      const words = 128.4
      const ends = /\spadding-inline: ([\d.]+)px;/u.exec(
        bodyOf(narrow, ".pads[data-shape='two']:not([data-centred]) .pad"),
      )?.[1]
      const edge = /\sborder: ([\d.]+)px/u.exec(
        bodyOf(room, `.pad[data-look='${look}']`),
      )?.[1]
      const gap = /\sgap: ([\d.]+)px;/u.exec(bodyOf(room, '.pads'))?.[1]
      const pad = (360 - 2 * 16 - Number(gap)) / 2
      expect(pad - 2 * (Number(ends) + Number(edge))).toBeGreaterThan(words)
    },
  )
})

describe("the start button's two parts", () => {
  const bench = rules(css(SHEETS.bench))
  const bodyOf = (head: string): string =>
    bench.find((rule) => rule.head === head)?.body ?? ''

  it('the dot between them ends the first line, and takes no room there', () => {
    const dot = bodyOf('.primary span::after')
    expect(dot).toMatch(/\scontent: '·';/u)
    expect(dot).toMatch(/\sposition: absolute;/u)
    // It scrolls with the name it follows.
    expect(bodyOf('.primary span')).toMatch(/\sposition: relative;/u)
    // The rest may stand under the name, in the middle as the name is.
    expect(bodyOf('.primary')).toMatch(/\sflex-wrap: wrap;/u)
    expect(bodyOf('.primary small')).toMatch(/\smargin-inline: 4px;/u)
  })

  it('keeps the triangle beside the name on a phone 320 px wide', () => {
    const ends = Number(
      /\spadding: 8px (\d+)px;/u.exec(bodyOf('.primary'))?.[1] ?? Number.NaN,
    )
    // The card takes 66 px of the screen. The triangle is 18 px, the gap 8,
    // and a newcomer's first drill is always Hairline: "Empezar con Por un
    // pelo" is 192.1 px of Inter 600 at 16 px, its longest name.
    expect(320 - 66 - 2 * ends).toBeGreaterThanOrEqual(18 + 8 + 192.1)
  })
})

describe('the bench on a phone 320 px wide', () => {
  const bench = rules(css(SHEETS.bench))
  const bodyOf = (head: string): string =>
    bench.find((rule) => rule.head === head)?.body ?? ''

  it("a station's rows are as wide as the sheet, and no wider", () => {
    expect(bodyOf('.rows')).toMatch(
      /\sgrid-template-columns: minmax\(0, 1fr\);/u,
    )
  })

  it("a drill's name keeps clear of the two facts beside it", () => {
    const narrow = (width: number, head: string): string =>
      rules(bodyOf(`@media (max-width: ${width}px)`)).find(
        (rule) => rule.head === head,
      )?.body ?? ''
    // One stands under the other on every phone narrower than 400 px.
    expect(narrow(399, '.rowPair')).toMatch(/\swidth: min-content;/u)
    expect(narrow(399, '.rowPair')).toMatch(/\swhite-space: normal;/u)
    // And the row gives 16 px more at 320.
    expect(narrow(359, '.row')).toMatch(/\sgap: 8px;/u)
    expect(narrow(359, '.row')).toMatch(/\spadding: 10px 8px;/u)
  })

  it("Merc's line has the room above it when it needs more than its own", () => {
    expect(bodyOf('.heroSay')).toMatch(/\sflex-direction: column;/u)
    // What holds the bubble at its place gives way first.
    expect(bodyOf('.heroSay::before')).toMatch(/\sflex: 0 1 [\d.]+cqw;/u)
    expect(bodyOf('.heroBubble')).toMatch(/\sflex: none;/u)
  })

  it('a number of the day stays beside its unit', () => {
    expect(bodyOf('.moveBefore, .moveAfter')).toMatch(/\swhite-space: nowrap;/u)
  })
})

describe('the drill room on a phone on its side', () => {
  const side = rules(
    rules(css(SHEETS.room)).find(
      (rule) =>
        rule.head === '@media (orientation: landscape) and (max-height: 500px)',
    )?.body ?? '',
  )
  const bodyOf = (head: string): string =>
    side.find((rule) => rule.head === head)?.body ?? ''

  it("keeps the instrument above the home indicator's inset, as the console does", () => {
    expect(bodyOf('.world')).toMatch(
      /\spadding-bottom: env\(safe-area-inset-bottom, 0px\);/u,
    )
  })

  it("gives the console the height beside the run's pill", () => {
    // Across both halves the pill took 40 px from the console, which has more
    // to show than a phone on its side has room for.
    expect(bodyOf('.runLine')).toMatch(/\sgrid-column: 1;/u)
    expect(bodyOf('.console')).toMatch(/\sgrid-row: 2 \/ 4;/u)
  })

  it('keeps Next and Hear it again in sight while the rest scrolls', () => {
    // After a miss in Leap, Next stood 111 px under the edge at 740x360.
    expect(bodyOf('.console')).toMatch(/\soverflow-y: auto;/u)
    expect(bodyOf('.bottomRow')).toMatch(/\sposition: sticky;/u)
    expect(bodyOf('.bottomRow')).toMatch(/\sbottom: 0;/u)
    // Over Merc's bubble and the pads, on a ground that hides them to the
    // console's foot and fades in the gap over the row alone: what fits
    // stands clear of it.
    const ground = bodyOf('.bottomRow::before')
    expect(ground.replace(/\s+/gu, ' ')).toContain(
      'linear-gradient( 180deg, rgb(5 8 26 / 0%), #05081a var(--console-gap) );',
    )
    expect(bodyOf('.console')).toMatch(/\sgap: var\(--console-gap\);/u)
    const foot = /\spadding: 4px 16px ([^;]+);/u.exec(
      rules(css(SHEETS.room)).find((rule) => rule.head === '.console')?.body ??
        '',
    )?.[1]
    expect(foot).toBeDefined()
    expect(ground.replace(/\s+/gu, ' ')).toContain(
      `inset: calc(-1 * var(--console-gap)) -16px calc(-1 * ${foot});`,
    )
    // What the room scrolls to itself keeps that foot under it too: the last
    // way on where the microphone is refused (MicRefused.tsx).
    expect(bodyOf('.console')).toContain(` scroll-padding-bottom: ${foot};`)
  })

  it("lets its sheets take the height, as the app's other sheets do", () => {
    // Sheet.module.css has the same rule for the rest of the app.
    const whole =
      /\smax-height: calc\(\s*100% - var\(--safe-top, 0px\) - 8px - var\(--consent-banner-space, 0px\)\s*\);/u
    expect(bodyOf('.sheet')).toMatch(whole)
    const bench = rules(
      rules(css(SHEETS.bench)).find(
        (rule) =>
          rule.head ===
          '@media (pointer: coarse) and (orientation: landscape) and (max-height: 500px)',
      )?.body ?? '',
    )
    // The station's, where 64 px went to the bench behind it.
    expect(bench.find((rule) => rule.head === '.sheet')?.body).toMatch(whole)
    // Its "?" stands clear of the Index's pill, which comes right under it,
    // and further up when a message of more than one line hangs from it.
    expect(bench.find((rule) => rule.head === '.topBar')?.body).toMatch(
      /\smargin-bottom: calc\(8px \+ max\(0px, /u,
    )
  })

  it("leaves Leap's twelve answers whole over that row on a small one", () => {
    // Measured in a browser: 72 for Merc, 160 for the pads, 44 for the row,
    // two gaps and the console's 16 of padding are the 304 px that a phone
    // 360 px high has there. At 52 and 10 they came to 324.
    const small = rules(
      rules(css(SHEETS.room)).find(
        (rule) =>
          rule.head ===
          '@media (orientation: landscape) and (max-height: 400px)',
      )?.body ?? '',
    )
    const said = (head: string): string =>
      small.find((rule) => rule.head === head)?.body ?? ''
    expect(said('.console')).toMatch(/\s--console-gap: 6px;/u)
    expect(said(".pads[data-shape='grid34']")).toMatch(/\s--pad-h: 48px;/u)
    // 2 and 6 px beside an edge of one, and less beside a judged pad's two.
    expect(said(".pads[data-shape='grid34'] .pad")).toMatch(
      /\spadding-block: calc\(3px - var\(--edge\)\) calc\(7px - var\(--edge\)\);/u,
    )
  })

  it("keeps the name under each of Leap's answers on one line there", () => {
    // Measured in a browser: "gr. Sekunde", the longest German has, is 74 px
    // wide at 13 px and 68 at 12. A pad has 72 px for it on a phone 740 px
    // wide, and 68 on one of 667, where an answered pad's thicker edge takes
    // two of them. A second line made its row 16 px higher, and the names of
    // the last four stood half under the pinned row.
    const sheet = rules(css(SHEETS.room))
    const small = rules(
      sheet.find(
        (rule) =>
          rule.head ===
          '@media (orientation: landscape) and (max-height: 400px)',
      )?.body ?? '',
    )
    const name = (among: typeof sheet, query: string): string =>
      among
        .filter((rule) => rule.head === `@container merc-console ${query}`)
        .flatMap((rule) => rules(rule.body))
        .find((rule) => rule.head === ".pads[data-shape='grid34'] .padSub")
        ?.body ?? ''
    expect(name(small, '(max-width: 22rem)')).toMatch(/\sfont-size: 12px;/u)
    // The narrowest console's, held upright or not.
    expect(name(sheet, '(max-width: 20rem)')).toMatch(
      /\sletter-spacing: -0\.02em;/u,
    )
  })

  it("keeps the word under a sung answer's mic clear of it", () => {
    // Measured in a browser: with Merc's line on three rows, as German's is
    // in Echo with songs, the word stood 5 px under the row on a phone 360 px
    // high.
    const small = rules(
      rules(css(SHEETS.room)).find(
        (rule) =>
          rule.head ===
          '@media (orientation: landscape) and (max-height: 400px)',
      )?.body ?? '',
    )
    const said = (head: string): string =>
      small.find((rule) => rule.head === head)?.body ?? ''
    expect(said('.micHost')).toMatch(/\spadding: 10px 0 0;/u)
    expect(said('.micHost > button')).toMatch(/\s--mic-size: 44px;/u)
  })

  it('leaves both rows of the ladder over it in a narrow console', () => {
    // Measured in a browser at 667 x 375, three notes into a phrase: 78 for
    // Merc, 67 for the strip in two lines, 102 for the keys, 44 for the row,
    // two gaps and 16 of padding are the 319 px there. At 62 and 10 they came
    // to 351, and the names 5 to 8 stood under the row.
    const small = rules(css(SHEETS.room)).find(
      (rule) =>
        rule.head === '@media (orientation: landscape) and (max-height: 400px)',
    )
    const narrow = rules(
      rules(small?.body ?? '').find(
        (rule) => rule.head === '@container merc-console (max-width: 20rem)',
      )?.body ?? '',
    )
    const said = (head: string): string =>
      narrow.find((rule) => rule.head === head)?.body ?? ''
    expect(said('.controls')).toMatch(/\sgap: 6px;/u)
    expect(said(".pads[data-shape='ladder'] > :nth-child(n)")).toMatch(
      /\s--pad-h: 48px;/u,
    )
    expect(said(".pads[data-shape='ladder'] .pad")).toMatch(
      /\spadding-block: 2px 6px;/u,
    )
    // What the row says is taller than the row there: it goes over it above
    // and below alike, so its last line stays on the screen.
    expect(said('.bottomRow')).toMatch(/\salign-content: center;/u)
    expect(said('.status')).toMatch(/\sfont-size: 12px;/u)
  })
})
