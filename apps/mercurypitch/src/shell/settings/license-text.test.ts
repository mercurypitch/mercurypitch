import { describe, expect, it } from 'vitest'
import type { Frames, Piece } from './license-text'
import { drawLater, drawnText, flowText, orAsStored, sameWords, stretchesOf, } from './license-text'

// Example prose in the shape of a license paragraph. None of it is a real
// license: the flow only cares where its authors broke the lines.
const PROSE =
  'Permission is given to anyone who receives a copy of this example work to use it, copy it, change it and pass it on, in source or compiled form, provided that this notice stays with every copy and that the names of its authors are not used to endorse what anyone builds from it without their written consent.'
const DISCLAIMER =
  'THE EXAMPLE WORK IS PROVIDED AS IT IS, WITHOUT A PROMISE OF ANY KIND THAT IT WORKS OR SUITS A PURPOSE, AND ITS AUTHORS ANSWER FOR NO CLAIM, DAMAGE OR OTHER LIABILITY THAT ARISES FROM IT OR FROM ITS USE.'
const ITEM =
  'Copies of the example work in source form keep this notice, the list of conditions in it and the disclaimer under it, word for word.'

/**
 * Wrap a paragraph the way an author's editor does: as many words as fit in
 * `width` columns on each line, the first line after `first`, the rest after
 * `rest` (a list item's hanging indent).
 */
function wrap(text: string, width: number, first = '', rest = first): string {
  const lines: string[] = []
  let line = first
  for (const word of text.split(' ')) {
    const lead = lines.length === 0 ? first : rest
    if (line.length > lead.length && line.length + 1 + word.length > width) {
      lines.push(line)
      line = rest + word
    } else {
      line = line.length > lead.length ? `${line} ${word}` : line + word
    }
  }
  return [...lines, line].join('\n')
}

/** What the screen draws for a stored text. */
const drawn = (stored: string): string => drawnText(flowText(stored))

describe('flowText', () => {
  it('joins the lines an author wrapped inside a paragraph back into one', () => {
    for (const width of [48, 64, 72, 80]) {
      for (const indent of ['', '   ', '      ']) {
        const stored = `${wrap(PROSE, width, indent)}\n`
        expect(stored.split('\n').length).toBeGreaterThan(3)
        expect(drawn(stored)).toBe(`${indent}${PROSE}\n`)
      }
    }
    expect(drawn(`${wrap(DISCLAIMER, 76)}\n`)).toBe(`${DISCLAIMER}\n`)
  })

  it('joins lines an author broke short of the margin, as long as the sentence goes on', () => {
    // An editor that wraps by hand leaves a ragged margin: the next word
    // would have fitted on these lines, and the break is still not meant.
    const stored = [
      'Permission is given to anyone who receives a copy of this example',
      'work to use it, copy it, change it and pass it on, in source or',
      'compiled form.',
    ].join('\n')
    expect(drawn(stored)).toBe(
      'Permission is given to anyone who receives a copy of this example work to use it, copy it, change it and pass it on, in source or compiled form.',
    )
  })

  it('keeps the blank lines between paragraphs', () => {
    const stored = `${wrap(PROSE, 72)}\n\n${wrap(DISCLAIMER, 72)}\n\n\n${wrap(PROSE, 72)}\n`
    expect(drawn(stored)).toBe(`${PROSE}\n\n${DISCLAIMER}\n\n\n${PROSE}\n`)
  })

  it('keeps headings and other short lines on lines of their own', () => {
    expect(drawn(`PREAMBLE\n${wrap(PROSE, 72)}\n`)).toBe(`PREAMBLE\n${PROSE}\n`)
    const address = 'Example Organisation\n1 Example Street\nExample City\n'
    expect(drawn(address)).toBe(address)
    expect(
      drawn(`${wrap(PROSE, 72)}\n# Example section\n${wrap(PROSE, 72)}\n`),
    ).toBe(`${PROSE}\n# Example section\n${PROSE}\n`)
    // A heading underlined by a rule is a heading however long it is.
    const heading = 'An Example Heading That Runs Long Enough To Fill A Line'
    expect(
      drawn(`${wrap(PROSE, 60)}\n${heading}\n${'='.repeat(heading.length)}\n`),
    ).toBe(`${PROSE}\n${heading}\n${'='.repeat(heading.length)}\n`)
  })

  it("keeps list items apart, and joins each item's own lines", () => {
    const hanging = [
      wrap(`1. ${ITEM}`, 72, '', '   '),
      wrap(`2. ${ITEM}`, 72, '', '   '),
      wrap(`(a) ${ITEM}`, 72, '    ', '        '),
      wrap(`(b) ${ITEM}`, 72, '    ', '        '),
      wrap(`- ${ITEM}`, 72, '  ', '    '),
      wrap(`* ${ITEM}`, 72, '  ', '    '),
      wrap(`iv) ${ITEM}`, 72, '', '    '),
    ].join('\n')
    expect(drawn(`${hanging}\n`)).toBe(
      [
        `1. ${ITEM}`,
        `2. ${ITEM}`,
        `    (a) ${ITEM}`,
        `    (b) ${ITEM}`,
        `  - ${ITEM}`,
        `  * ${ITEM}`,
        `iv) ${ITEM}`,
        '',
      ].join('\n'),
    )
    // An item whose lines go on at its own margin, as a numbered clause can.
    const clauses = `${wrap(`5.1. ${ITEM}`, 72)}\n${wrap(`5.2. ${ITEM}`, 72)}\n`
    expect(drawn(clauses)).toBe(`5.1. ${ITEM}\n5.2. ${ITEM}\n`)
  })

  it('joins a line that a section number starts in the middle of a sentence', () => {
    // MPL-2.0 wraps "under Section" / "2.1 of this License": a bare number
    // with a word in lower case after it goes on with the sentence.
    const lines = (after: string): string =>
      [
        'The rights given to you by every author of the example work under Section',
        `2.1 ${after}`,
        '',
      ].join('\n')
    expect(
      drawn(
        lines('of this notice end when you bring a claim against any of them.'),
      ),
    ).toBe(
      'The rights given to you by every author of the example work under Section 2.1 of this notice end when you bring a claim against any of them.\n',
    )
    // With a capital after it, a bare number starts an item, as before.
    const item = lines(
      'Example Grants. Each author gives you the rights below.',
    )
    expect(drawn(item)).toBe(item)
  })

  it('keeps an indented block apart from the paragraphs around it', () => {
    const address =
      '    https://example.com/an/address/that/stays/on/a/line/of/its/own'
    const stored = `${wrap(PROSE, 72)}\n${address}\n${wrap(DISCLAIMER, 72)}\n`
    expect(drawn(stored)).toBe(`${PROSE}\n${address}\n${DISCLAIMER}\n`)
  })

  it('keeps copyright lines, labelled lines, table rows and names with addresses on lines of their own', () => {
    const kept = [
      'Copyright (c) 2020 Example Author One and the Example Project Contributors',
      'Copyright (c) 2021 Example Author Two and the Example Project Contributors',
      'Example-Regular[wght].ttf: Copyright 2020 The Example Project Authors (https://example.com)',
      '',
      '    Library: Example Library With A Name Long Enough To Fill Up A Line',
      '    URL: https://example.com/example-library',
      '    Purpose: An example purpose, on a line long enough to be called full',
      '',
      'Example component one    path/to/example/component/one/LICENSE.TXT',
      'Example component two    path/to/example/component/two/LICENSE.TXT',
      '',
      'Example Person Number One <person.one@example.com>',
      'Example Person Number Two <person.two@example.com>',
      '',
    ].join('\n')
    expect(drawn(kept)).toBe(kept)
  })

  it('keeps a copyright line its own, and joins the line it wraps onto', () => {
    const stored = [
      'Copyright (c) 2015-present, An Example Project and its affiliates. All rights',
      'reserved.',
      'Copyright (c) 2016 Another Example Author',
      '',
    ].join('\n')
    expect(drawn(stored)).toBe(
      [
        'Copyright (c) 2015-present, An Example Project and its affiliates. All rights reserved.',
        'Copyright (c) 2016 Another Example Author',
        '',
      ].join('\n'),
    )
  })

  it('draws a rule line as a piece of its own, to keep on one line', () => {
    const stored = `Example License\n${'='.repeat(60)}\n\n${wrap(PROSE, 72)}\n${'-'.repeat(70)}\n`
    expect(flowText(stored)).toEqual([
      { rule: false, text: 'Example License\n' },
      { rule: true, text: '='.repeat(60) },
      { rule: false, text: `\n\n${PROSE}\n` },
      { rule: true, text: '-'.repeat(70) },
      { rule: false, text: '\n' },
    ])
    const rules = ['* * *', '_____', '  -=-=-=-', '***']
    for (const rule of rules) {
      expect(flowText(`a\n${rule}\nb\n`).filter((piece) => piece.rule)).toEqual(
        [{ rule: true, text: rule }],
      )
    }
    for (const line of ['- an item', '---x', '--', '== a ==']) {
      expect(flowText(`a\n${line}\nb\n`).some((piece) => piece.rule)).toBe(
        false,
      )
    }
  })

  it('keeps every word: what is drawn equals what is stored once whitespace is collapsed', () => {
    const samples = [
      '',
      '\n',
      'x',
      'no newline at the end',
      `${wrap(PROSE, 72)}`,
      `\t${wrap(PROSE, 60, '\t')}\n`,
      `${wrap(PROSE, 72)}   \n   \n${wrap(DISCLAIMER, 72, '  ')}\n`,
      `a\f\n${wrap(PROSE, 64)}\n\u00a0\n${'='.repeat(80)}\n`,
    ]
    for (const stored of samples) {
      expect(sameWords(drawn(stored), stored)).toBe(true)
    }
  })
})

describe('orAsStored', () => {
  it('draws a text as stored when its flow would change its words', () => {
    const stored = 'One two three\nfour.\n'
    const lost: readonly Piece[] = [{ rule: false, text: 'One two three\n' }]
    expect(orAsStored(stored, lost)).toEqual([{ rule: false, text: stored }])
    const kept: readonly Piece[] = [
      { rule: false, text: 'One two three four.\n' },
    ]
    expect(orAsStored(stored, kept)).toBe(kept)
  })
})

describe('sameWords', () => {
  it('compares texts with every run of whitespace as one space', () => {
    expect(sameWords('a  b\n c\n', 'a b c ')).toBe(true)
    expect(sameWords('a\tb', 'a b')).toBe(true)
    expect(sameWords('a b', 'ab')).toBe(false)
    expect(sameWords('a b', ' a b')).toBe(false)
  })
})

describe('stretchesOf', () => {
  /** Paragraphs of about 600 characters, a blank line between each two. */
  const paragraphs = Array.from(
    { length: 60 },
    (_, index) => `${index}: ${wrap(PROSE.repeat(2), 72)}\n`,
  ).join('\n')

  it('cuts a text into stretches that join back into it, each ending a line', () => {
    const lines = `${'An example notice line.\n'.repeat(5000)}`
    for (const text of [paragraphs, lines, `${lines}no newline at the end`]) {
      const stretches = stretchesOf(text, 4000, 12_000)
      expect(stretches.join('')).toBe(text)
      expect(stretches.length).toBeGreaterThan(2)
      for (const stretch of stretches.slice(0, -1)) {
        expect(stretch.endsWith('\n')).toBe(true)
      }
    }
  })

  it('draws about a screenful first, then stretches about a frame long', () => {
    const stretches = stretchesOf(paragraphs, 4000, 12_000)
    expect(stretches[0]?.length).toBeGreaterThanOrEqual(4000)
    expect(stretches[0]?.length).toBeLessThan(4000 + 1000)
    for (const stretch of stretches.slice(1, -1)) {
      expect(stretch.length).toBeGreaterThanOrEqual(12_000)
      expect(stretch.length).toBeLessThan(12_000 + 1000)
    }
  })

  it('cuts at a blank line, so a paragraph is flowed whole', () => {
    const stretches = stretchesOf(paragraphs, 4000, 12_000)
    expect(stretches.length).toBeGreaterThan(2)
    for (const next of stretches.slice(1))
      expect(next.startsWith('\n')).toBe(true)
    expect(
      stretches.map((stretch) => drawnText(flowText(stretch))).join(''),
    ).toBe(drawnText(flowText(paragraphs)))
  })

  it('keeps a short text whole, and a text with no break after the mark', () => {
    expect(stretchesOf('', 4000, 12_000)).toEqual([''])
    expect(stretchesOf('A short text.\n', 4000, 12_000)).toEqual([
      'A short text.\n',
    ])
    const unbroken = `${'x'.repeat(3000)}\n${'y'.repeat(30_000)}`
    expect(stretchesOf(unbroken, 4000, 12_000)).toEqual([unbroken])
  })
})

describe('drawLater', () => {
  /** Frames that run only when the test says. */
  function testFrames(): Frames & { run(): void; readonly waiting: number } {
    const queue = new Map<number, () => void>()
    let next = 0
    return {
      next(step) {
        next += 1
        const id = next
        queue.set(id, step)
        return () => queue.delete(id)
      },
      run() {
        const steps = [...queue.values()]
        queue.clear()
        for (const step of steps) step()
      },
      get waiting() {
        return queue.size
      },
    }
  }

  it('draws one stretch a frame, in order, and asks for no frame after the last', () => {
    const frames = testFrames()
    const drawn: string[] = []
    drawLater(['b', 'c', 'd'], (stretch) => drawn.push(stretch), frames)

    expect(drawn).toEqual([])
    frames.run()
    expect(drawn).toEqual(['b'])
    frames.run()
    frames.run()
    expect(drawn).toEqual(['b', 'c', 'd'])
    expect(frames.waiting).toBe(0)
  })

  it('draws nothing more once cancelled, and leaves no frame waiting', () => {
    const frames = testFrames()
    const drawn: string[] = []
    const cancel = drawLater(
      ['b', 'c', 'd'],
      (stretch) => drawn.push(stretch),
      frames,
    )

    frames.run()
    cancel()
    expect(frames.waiting).toBe(0)
    frames.run()
    expect(drawn).toEqual(['b'])
    cancel()
  })

  it('asks for no frame when there is nothing left to draw', () => {
    const frames = testFrames()
    drawLater([], () => undefined, frames)
    expect(frames.waiting).toBe(0)
  })
})
