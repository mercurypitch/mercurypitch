// ============================================================
// No em dash in the copy of the Ear Lab, the Ear Quiz, Home, Voice Mirror, Break
// a glass, the karaoke playlist overlay, the plan and the feedback survey
// ============================================================
//
// The owner's product voice keeps the em dash out of visible English: a full
// stop, a colon, parentheses or a shorter sentence does the job instead. The
// 0.9.20 store frames still showed "grid — except one", "Today counts —" and
// "±19 cents —", so these features were swept: The Grid first, then every
// Ear Lab drill so their feedback lines share one shape ("Right. The …"),
// and the profile's voice twin with the rest of Voice Mirror. This guard keeps
// a dash from coming back to them. The plan (src/features/plan) joined as it
// was written; its folder is read in full, so a screen added to it later is
// swept without a change here. The Ear Lab's own library (src/lib/ear) is
// read in full too, since its words began to move into messages modules
// there, so each one is swept as it lands. The Ear Quiz was written without a
// dash, and its folder is read in full. The feedback survey's modal
// joined when it was cut down to one question: its Skip button's tooltip kept
// its words and gave up the dash. The glass room had given up its dashes
// before (GlassApp.copy.test.tsx) and joined as its words moved into messages
// modules, which say what only a singer who got that far would read. What
// Voice Mirror says from outside its own folder, the weekly Check-up's words
// with it, joined in the same way, and so did the cards of Home. The Legend's
// card still joins two of its messages with a dash, in four places of
// WeeklyLegendHero.tsx, so of that card only the messages are read.
//
// It reads the source rather than a rendered screen, because most of these
// lines appear only after a sung take or a finished session. The TypeScript
// parser hands over every string, template and JSX text node, and comments
// are not nodes, so the many dashes in comments stay out of it. Two things are
// exempt: a literal that is the dash alone (the empty-value placeholder in a
// stat that has no number yet) and arguments to `console.*`, which no singer
// reads.

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

const EM_DASH = '—'

/** The source of each swept feature: a file, or a directory read in full. */
const SWEPT: readonly (readonly [string, string])[] = [
  ['the Ear Lab', 'src/features/ear-lab'],
  ['the Ear Lab', 'src/lib/ear'],
  ['the Ear Quiz', 'src/features/ear-quiz'],
  ['Home', 'src/pages/HomePage.tsx'],
  ['Home', 'src/pages/home-page.messages.ts'],
  ['Home', 'src/features/home'],
  ['Home', 'src/features/check-up'],
  ['Home', 'src/features/challenges/legend-hero.messages.ts'],
  ['Home', 'src/features/onboarding/museum/home-museum-card.messages.ts'],
  ['Home', 'src/features/onboarding/museum/museum-rooms.messages.ts'],
  ['Home', 'src/lib/current-lesson.messages.ts'],
  ['Voice Mirror', 'src/features/mirror'],
  ['Voice Mirror', 'src/lib/mirror'],
  ['Voice Mirror', 'src/lib/check-up'],
  ['Voice Mirror', 'src/lib/voiceprint.messages.ts'],
  ['Voice Mirror and Break a glass', 'src/lib/mic-panel.messages.ts'],
  ['Voice Mirror', 'src/features/community/ProfileView.tsx'],
  ['Voice Mirror', 'src/features/community/profile-view.messages.ts'],
  ['Break a glass', 'src/features/glass'],
  ['Break a glass', 'src/lib/glass'],
  ['Break a glass', 'src/lib/voice-fx.messages.ts'],
  ['the karaoke playlist overlay', 'src/components/KaraokePlaylistOverlay.tsx'],
  ['the plan', 'src/features/plan'],
  ['the feedback survey', 'src/components/UserSurveyModal.tsx'],
]

function sourceFiles(path: string): string[] {
  if (!statSync(path).isDirectory()) return [path]
  return readdirSync(path)
    .flatMap((name) => sourceFiles(join(path, name)))
    .filter((file) => /\.tsx?$/u.test(file) && !/\.test\.tsx?$/u.test(file))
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
      if (text.includes(EM_DASH) && text !== EM_DASH) {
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
    ].join('\n')

    const found = emDashLines('sample.tsx', code)

    expect(found).toEqual([
      'sample.tsx:1: one — two',
      'sample.tsx:2: three — $',
      'sample.tsx:4: six — seven',
    ])
  })
})

describe('visible copy without an em dash', () => {
  it.each(SWEPT)('%s keeps it out of %s', (_, path) => {
    const found = sourceFiles(path).flatMap((file) =>
      emDashLines(file, readFileSync(file, 'utf8')),
    )

    expect(found).toEqual([])
  })
})
