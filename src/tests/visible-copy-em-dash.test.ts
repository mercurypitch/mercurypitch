// ============================================================
// No em dash in what the website says
// ============================================================
//
// The owner's product voice keeps the em dash out of visible English: a full
// stop, a colon, parentheses or a shorter sentence does the job instead. No
// message may hold one either (src/lib/i18n/catalog-rules.ts), so a sentence
// with a dash could not be translated.
//
// The features gave it up one by one, from The Grid of the 0.9.20 store frames
// on ("grid — except one", "±19 cents —"). Since the last of them did, this
// reads the code of every screen in full: one written tomorrow is swept
// without a change here. NOT_READ names what may hold a dash, with the reason.
//
// It reads the source rather than a rendered screen, because most of these
// lines appear only after a sung take or a finished session. The TypeScript
// parser hands over every string, template and JSX text node, and comments
// are not nodes, so the many dashes in comments stay out of it. Two things are
// exempt: a literal that is the dash alone (the empty-value placeholder in a
// stat that has no number yet) and arguments to `console.*`, which no singer
// reads.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

/** The dash itself, and the two ways to write it in code. */
const EM_DASH = /—|\\u2014|&mdash;/u
const DASH_ALONE = /^(?:—|\\u2014|&mdash;)$/u

/** Read in full, with every folder in them. */
const SWEPT = [
  'src/components',
  'src/features',
  'src/lib',
  'src/pages',
  'src/stores',
] as const

/** What may hold one, and why. A folder is left out with all that is in it. */
const NOT_READ: Readonly<Record<string, string>> = {
  'src/features/admin': 'our own pages, which no singer opens',
  'src/features/challenges/AdminWeeklyPage.tsx':
    'our own page, which no singer opens',
  'src/features/lab': 'our own bench',
  'src/components/PitchTestingTab.tsx': 'our own bench',
  'src/stores/jam-diagnostics-store.ts': 'a report for us, copied as text',
  'src/components/VoiceRangeTestModal.tsx': 'not swept yet',
  'src/components/VoiceTypeDetectorModal.tsx': 'not swept yet',
  'src/lib/audio-input/level-health.ts': 'not swept yet',
  'src/features/karaoke-night/examples-library.ts':
    'the name its songs were saved under once',
  'src/features/voice-history/guided-voice-take.ts':
    'the title its takes are saved under',
  'src/features/piano/instrument/piano-sample-manifest.ts':
    'what its maker calls the piano',
  'src/lib/mark-table.ts': 'what it reads in the older lines of the server',
}

function sourceFiles(path: string): string[] {
  if (path in NOT_READ) return []
  if (!statSync(path).isDirectory()) return [path]
  return readdirSync(path)
    .flatMap((name) => sourceFiles(join(path, name)))
    .filter((file) => /\.tsx?$/u.test(file) && !/\.test\.tsx?$/u.test(file))
}

/**
 * Whether a dash stands on a line of code. Half of all files have one in a
 * comment, and the parser would need most of a minute for them.
 */
function dashInCode(code: string): boolean {
  let inComment = false
  return code.split('\n').some((line) => {
    if (inComment || /^\s*\{?\/\*/u.test(line)) {
      inComment = !line.includes('*/')
      return false
    }
    const dash = line.search(EM_DASH)
    const comment = line.search(/(?:^|\s)\/\//u)
    return dash >= 0 && (comment < 0 || dash < comment)
  })
}

const TEXT_KINDS = new Set<ts.SyntaxKind>([
  ts.SyntaxKind.StringLiteral,
  ts.SyntaxKind.NoSubstitutionTemplateLiteral,
  ts.SyntaxKind.TemplateHead,
  ts.SyntaxKind.TemplateMiddle,
  ts.SyntaxKind.TemplateTail,
  ts.SyntaxKind.JsxText,
])

/** Every string, template piece and JSX text in `code` that holds an em
 *  dash, as `file:line: text`. */
function emDashLines(file: string, code: string): string[] {
  const source = ts.createSourceFile(
    file,
    code,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  )
  const found: string[] = []
  const visit = (node: ts.Node): void => {
    if (
      ts.isCallExpression(node) &&
      /^console\./u.test(node.expression.getText(source))
    ) {
      return
    }
    if (TEXT_KINDS.has(node.kind)) {
      const raw = node.getText(source)
      const text =
        node.kind === ts.SyntaxKind.JsxText ? raw.trim() : raw.slice(1, -1)
      if (EM_DASH.test(text) && !DASH_ALONE.test(text)) {
        const { line } = source.getLineAndCharacterOfPosition(
          node.getStart(source),
        )
        found.push(`${file}:${line + 1}: ${text.replace(/\s+/gu, ' ')}`)
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return found
}

describe('the em dash scan', () => {
  it('finds a dash in a string, a template and JSX text, and not in a comment or a placeholder', () => {
    const code = [
      "const a = 'one — two'",
      'const b = `three — ${a}`',
      '// four — five',
      "const c = () => <p>six — seven {a ?? '—'}</p>",
      "console.warn('eight — nine')",
      "const d = 'ten \\u2014 eleven'",
      'const e = <p>twelve &mdash; thirteen</p>',
    ].join('\n')

    const found = emDashLines('sample.tsx', code)

    expect(found).toEqual([
      'sample.tsx:1: one — two',
      'sample.tsx:2: three — $',
      'sample.tsx:4: six — seven',
      'sample.tsx:6: ten \\u2014 eleven',
      'sample.tsx:7: twelve &mdash; thirteen',
    ])
  })

  it.each([
    ['a string', "const a = 'one — two'", true],
    [
      'a string before a comment',
      "const a = 'one — two' // three — four",
      true,
    ],
    ['a line of text', '  one — two', true],
    ['a comment at the end of a line', 'const a = 1 // one — two', false],
    ['a line of comment', '  // one — two', false],
    ['a block', '/**\n * one — two\n */\nconst a = 1', false],
    ['a block in JSX', '{/* one\n    two — three */}\n<p>four</p>', false],
    ['a line after a block', '/* one */\nconst a = `two — three`', true],
  ])('knows whether the dash stands in code: %s', (_, code, expected) => {
    expect(dashInCode(code)).toBe(expected)
  })

  it('leaves out nothing that is not there', () => {
    expect(Object.keys(NOT_READ).filter((path) => !existsSync(path))).toEqual(
      [],
    )
  })
})

describe('visible copy without an em dash', () => {
  it.each(SWEPT)('%s', (folder) => {
    const found = sourceFiles(folder).flatMap((file) => {
      const code = readFileSync(file, 'utf8')
      return dashInCode(code) ? emDashLines(file, code) : []
    })

    expect(found).toEqual([])
  })
})
