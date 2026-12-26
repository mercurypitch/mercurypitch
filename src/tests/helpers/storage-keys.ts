// ============================================================
// Every key the app writes to localStorage, read from its source
// ============================================================
//
// A reset of the settings removes every key but a few (clear-settings.ts), so
// what it takes is whatever the app has ever written there. No list in the
// app says what that is, and one kept by hand would miss the next store. So
// this reads the source: each call that writes a key, and each place that
// hands one to a helper which writes it. `what-a-reset-takes.ts` says what
// each key holds, and `reset-question.test.tsx` holds the two together.
//
// sessionStorage is left out: a reset clears it whole, and it goes with the
// tab anyway.

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import ts from 'typescript'

const ROOT = process.cwd()
/** The web app, the native one, and the packages the two are built from. */
const SCANNED = ['src', 'packages', 'apps/mercurypitch/src']
const NOT_THE_APP =
  /(?:\/|^)(?:node_modules|dist|e2e|e2e-cloud|e2e-devices|tests|__tests__|beside-cue-core)\/|\.(?:test|spec|fixture|test-fixtures|d)\.tsx?$/

/** Calls whose first argument is a key they write. */
const WRITERS =
  /^(?:setItem|createPersistedSignal|storageSet|persisted|persistedMasterVolume|persistedZoomMultiplier|createDemoSeen|lazyFlag|googleSeparationIntentStore)$/

/** Settings of a helper, or of a component, whose value is a key it writes. */
const NAMES_A_KEY =
  /^(?:storageKey|bestsKey|noteKey|demoSeenKey|\w+PrefsKey|prefsKey)$/

/** Files with none of these write nothing, and are not parsed. */
const MAY_WRITE =
  /setItem|createPersistedSignal|storageSet|persisted\w*\(|createDemoSeen|lazyFlag|googleSeparationIntentStore|[a-z]Key[:=]/

export interface StorageWrite {
  /** From the repository's root, with its line: `src/stores/a.ts:12`. */
  at: string
  file: string
  /** What writes it: `setItem`, `createPersistedSignal`, a helper's `noteKey`. */
  by: string
  /** The key, `*` standing for each part the code fills in, or undefined. */
  key: string | undefined
  /** What the code calls it, for a key that cannot be read off the source. */
  said: string
}

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    const from = relative(ROOT, path)
    if (NOT_THE_APP.test(`${from}/`)) return []
    if (statSync(path).isDirectory()) return sources(path)
    return /\.tsx?$/.test(name) && !NOT_THE_APP.test(from) ? [path] : []
  })
}

type Names = (name: string) => string | undefined

/** The text an expression comes to, `*` for what only the run knows. */
function textOf(node: ts.Expression, names: Names): string | undefined {
  if (ts.isAsExpression(node) || ts.isParenthesizedExpression(node))
    return textOf(node.expression, names)
  if (ts.isStringLiteralLike(node)) return node.text
  if (ts.isIdentifier(node)) return names(node.text)
  if (ts.isTemplateExpression(node)) {
    const parts = node.templateSpans.map(
      (span) => (textOf(span.expression, names) ?? '*') + span.literal.text,
    )
    return node.head.text + parts.join('')
  }
  if (
    ts.isBinaryExpression(node) &&
    node.operatorToken.kind === ts.SyntaxKind.PlusToken
  ) {
    const left = textOf(node.left, names) ?? '*'
    return left + (textOf(node.right, names) ?? '*')
  }
  // `deps.prefsKey ?? 'the usual one'`: the one written here is the usual one.
  if (
    ts.isBinaryExpression(node) &&
    node.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken
  )
    return textOf(node.right, names)
  return undefined
}

/** Every write of a key in the app's source, in the order of its files. */
export function storageWrites(): StorageWrite[] {
  const files = SCANNED.flatMap((dir) => sources(join(ROOT, dir))).map(
    (path) => ({ path, text: readFileSync(path, 'utf8') }),
  )
  // Constants by name, over all the app: a key is often written by one file
  // under a constant that another one exports.
  const everywhere = new Map<string, Set<string>>()
  for (const { text } of files) {
    for (const [, name, , value] of text.matchAll(
      /\bconst ([A-Z][A-Z0-9_]*)(?:: [\w<>, ]+)? =\s*(['"`])([^'"`$\n]+)\2/g,
    )) {
      everywhere.set(name, (everywhere.get(name) ?? new Set()).add(value))
    }
  }

  const writes: StorageWrite[] = []
  for (const { path, text } of files) {
    if (!MAY_WRITE.test(text)) continue
    const file = relative(ROOT, path)
    const source = ts.createSourceFile(
      file,
      text,
      ts.ScriptTarget.Latest,
      true,
      path.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    )
    const here = new Map<string, ts.Expression>()
    const names: Names = (name) => {
      const own = here.get(name)
      if (own !== undefined) return textOf(own, names)
      const others = everywhere.get(name)
      return others?.size === 1 ? [...others][0] : undefined
    }
    const note = (
      node: ts.Node,
      by: string,
      expression: ts.Expression,
    ): void => {
      const { line } = source.getLineAndCharacterOfPosition(node.getStart())
      const key = textOf(expression, names)
      writes.push({
        at: `${file}:${line + 1}`,
        file,
        by,
        // One that starts with a part only the run knows tells nothing.
        key: key?.startsWith('*') === true ? undefined : key,
        said: expression.getText().replace(/\s+/g, ' '),
      })
    }
    const read = (node: ts.Node): void => {
      if (
        ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        node.initializer !== undefined &&
        /^[A-Z]/.test(node.name.text)
      )
        here.set(node.name.text, node.initializer)
      ts.forEachChild(node, read)
    }
    const find = (node: ts.Node): void => {
      if (ts.isCallExpression(node) && node.arguments.length > 0) {
        const called = node.expression
        const name = ts.isPropertyAccessExpression(called)
          ? called.name.text
          : called.getText()
        const on = ts.isPropertyAccessExpression(called)
          ? called.expression.getText()
          : ''
        if (WRITERS.test(name) && !on.includes('sessionStorage'))
          note(node, name, node.arguments[0])
      }
      if (
        ts.isPropertyAssignment(node) &&
        NAMES_A_KEY.test(node.name.getText())
      )
        note(node, node.name.getText(), node.initializer)
      if (
        ts.isJsxAttribute(node) &&
        NAMES_A_KEY.test(node.name.getText()) &&
        node.initializer !== undefined &&
        ts.isStringLiteral(node.initializer)
      )
        note(node, node.name.getText(), node.initializer)
      ts.forEachChild(node, find)
    }
    read(source)
    find(source)
  }
  return writes
}
