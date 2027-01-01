// ============================================================
// A tap on a plain element is heard by the element itself
// ============================================================
//
// WebKit on an iPhone makes a click of a tap only if something under <body>
// answers to one: a control, a focusable element, an element with a listener
// of its own, or one that says `cursor: pointer` (nodeRespondingToClickEvents,
// FrameIOS.mm). Solid's `onClick` listens on the document, so a tap on a plain
// <div onClick> did nothing there: no sheet of the phone app closed by a tap
// beside it. Chromium makes the click either way, and it is the only engine
// the checks run, so this reads the code of what the app shows.

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import * as ts from 'typescript'
import { describe, expect, it } from 'vitest'

const ROOT = process.cwd()

const SHOWN_IN_THE_APP = [
  'apps/mercurypitch/src',
  'src/components/mobile',
  'src/components/room-kit',
  'src/components/room-stage',
  'src/components/notice-pill',
  'src/components/ConfirmDialog.tsx',
  'src/components/KaraokeMobileStage.tsx',
  'src/components/UvrPanel.tsx',
  'src/components/UvrSessionResult.tsx',
  'src/features/ear-lab',
  'src/features/ear-quiz',
  'src/features/instrument-rooms',
  'src/features/karaoke-room',
  'src/features/play-along',
  'src/features/sing-room',
]

/** These answer because their style says `cursor: pointer`. */
const BY_THEIR_CURSOR = [
  'apps/mercurypitch/src/alley/RoomsAlley.tsx', // .mp-alley__hit
  'src/components/KaraokeMobileStage.tsx', // .line
]

const ANSWERS = new Set(
  'a audio button details iframe input label option select summary textarea video'.split(
    ' ',
  ),
)

function files(path: string): string[] {
  if (statSync(path).isFile()) return [path]
  return readdirSync(path, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() || entry.name.endsWith('.tsx')
      ? files(join(path, entry.name))
      : [],
  )
}

/** The plain elements of one file that leave their tap to the document. */
function deaf(path: string): string[] {
  const text = readFileSync(path, 'utf8')
  if (!text.includes('onClick')) return []
  const source = ts.createSourceFile(
    path,
    text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  )
  const found: string[] = []
  const visit = (node: ts.Node): void => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(source)
      const given = new Map(
        node.attributes.properties
          .filter(ts.isJsxAttribute)
          .map((one) => [
            one.name.getText(source).toLowerCase(),
            one.initializer?.getText(source) ?? '',
          ]),
      )
      const click = given.get('onclick')
      const onlyStops =
        click !== undefined &&
        /^\{\(?(\w+)\)? => \1\.stopPropagation\(\)\}$/u.test(click)
      if (
        /^[a-z]/u.test(tag) &&
        !ANSWERS.has(tag) &&
        click !== undefined &&
        !onlyStops &&
        !given.has('tabindex')
      ) {
        const { line } = source.getLineAndCharacterOfPosition(node.getStart())
        found.push(`${relative(ROOT, path)}:${line + 1} <${tag}>`)
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return found
}

describe('what a finger can tap in the phone app', () => {
  it('hears the tap itself where it is no control', () => {
    const read = SHOWN_IN_THE_APP.flatMap((path) =>
      files(join(ROOT, path)),
    ).filter((path) => !path.includes('.test.'))
    const left = read
      .filter((path) => !BY_THEIR_CURSOR.includes(relative(ROOT, path)))
      .flatMap(deaf)

    expect(read.length).toBeGreaterThan(150)
    expect(left).toEqual([])
  })

  it('sees one that does not', () => {
    expect(
      BY_THEIR_CURSOR.flatMap((path) => deaf(join(ROOT, path))),
    ).toHaveLength(2)
  })
})
