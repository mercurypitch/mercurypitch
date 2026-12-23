#!/usr/bin/env node
// ============================================================
// The English diff: a change that moves copy leaves the English as it was
// ============================================================
//
//   node scripts/i18n-english-diff.mjs <base> [<head>]
//
// Moving a surface's copy into `<surface>.messages.ts` (src/lib/i18n/copy.ts)
// changes where its English lives and nothing else. This reads the English
// a person may be shown in every TypeScript file that changed between the
// commit <head> forked from <base> at and <head> (HEAD when not given), on
// both sides, and compares them:
//
//   - a static string must be on the other side exactly as it was, or the
//     script exits 1 and names it;
//   - a string built with values (a template, a JSX line around an
//     expression, a concatenation, a message with placeholders, a plural's
//     forms) is listed where the two sides differ, so the pull request can
//     name the pin test that covers each one;
//   - a string read in a different number of places is listed too, as a
//     message read twice is one string where the old code wrote it twice;
//   - a static string the other side builds with values is listed with the
//     template that builds it, and passes: a select's case that took a
//     template's place ("Your voice stays on this phone." for "Your voice
//     stays on {}."), a count's form that took a static line's ("1 song
//     ready" for "{n} song ready"), a fragment a whole sentence took in
//     ("starts with no clear note" in "{n} starts with no clear note"), the
//     words a line drew beside an element at its start or its end ("Check
//     the connection." for "{} Check the connection." after a bold lead),
//     or sentences a line held whole that a move split into messages ("New
//     here? It sets up your account." in "New here? It sets up your
//     account. By continuing you accept the {}."). A slot stands for two
//     words at most, beside a word of three letters or more, and a fragment
//     has three words or more, so a template cannot pass a sentence that
//     changed. Name the pin test behind each one too;
//   - a static phrase of a word or two that a string of the other side's
//     changed files holds whole, among its words, is listed with that
//     string, and passes: a piece the old code glued into a line that a
//     whole message now holds ("Up" in "Up a {size}"), or a phrase a
//     message now gives whole that the old code built by changing a word
//     ("a third below", from "A third below" lowercased, held in "Every
//     note a third below."). A phrase beside a slot is a line that took a
//     value ("Your turn" in "Your turn: {n}"), and still fails. Name the
//     pin behind each one too;
//   - a whole sentence that a template of the other side's changed files
//     makes with a static string of those same files in one slot, to the
//     letter, is listed with that template, and passes ("You completed your
//     latest practice." from "You completed {}." and the fallback "your
//     latest practice"). The template may be too short to read as copy
//     ("Mapped {}"); the string must. Any other slot of the template stays
//     at two words, and the string that filled the slot passes on its own
//     side only with such a sentence, which it is listed with;
//   - a select's case new at the head that is one word and exactly its own
//     key (`gold: 'gold'`) is listed and passes: the old code may have drawn
//     the id itself, which no string of it shows. Name the pin that reads
//     it as drawn.
//
// A noun handed to a helper named `plural` after its count reads as what is
// drawn: `plural(count, 'active week')` is "{} active week", and "{} active
// weeks" too from a helper that adds the s, or the other form the call
// gives. The language layer's own `plural({ one, other })` is a message, and
// reads as one.
//
// Placeholders and slots compare as `{}`, so `${count} songs` and `{n} songs`
// are the same string, and white space compares as one space, as JSX shows
// it. On each side, the English of every `defineCopy` object in the tree
// counts as there, changed or not, so a move may read a message another
// surface already has. What counts as shown is a heuristic (`readsAsCopy`
// below): a key, a class name, a log line or a test is not, and a word that
// reads like a key is missed.
//
// A pull request that moves copy runs it and quotes what it prints. The PR
// Gate does not run it: most pull requests change English on purpose. A CI
// job that does needs the history back to where the branch forked
// (`fetch-depth: 0`, or a fetch of <base>), since the comparison starts
// there. Exits 0 when the static English is the same, 1 when it is not, 2
// when it cannot compare (a ref git does not know, a wrong argument).

import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const USAGE = 'usage: node scripts/i18n-english-diff.mjs <base> [<head>]'

// ------------------------------------------------------------
// Which files hold English
// ------------------------------------------------------------

/** A catalog: a surface's messages in a language other than English. */
const CATALOG = /\.messages\.[a-z]{2}\.ts$/u

/** Tests and what only tests load. */
const TEST_FILE =
  /\.(?:test|spec)\.tsx?$|(?:^|\/)(?:e2e|tests|__tests__|test-fixtures)\/|(?:^|\/)(?:testing|test-setup|test-utils|render-for-test)\.tsx?$|\.fixtures?\.tsx?$/u

/** A TypeScript file whose strings a person may be shown. */
export function readsEnglish(path) {
  return (
    /\.tsx?$/u.test(path) &&
    !path.endsWith('.d.ts') &&
    !TEST_FILE.test(path) &&
    !CATALOG.test(path)
  )
}

/** A surface's English messages: `<surface>.messages.ts`, Cloud's included. */
export function isEnglishMessages(path) {
  return /\.messages\.ts$/u.test(path) && readsEnglish(path)
}

// ------------------------------------------------------------
// What a string is
// ------------------------------------------------------------

/** A placeholder as a message writes it: `{name}`. */
const PLACEHOLDER = /\{\s*[A-Za-z_$][\w$]*\s*\}/gu

/**
 * A string as it compares: `{}` for each placeholder, one space for each run
 * of white space, none at either end.
 */
export function normalize(text) {
  return text.replace(PLACEHOLDER, '{}').replace(/\s+/gu, ' ').trim()
}

const hasLetters = (text) => /\p{L}/u.test(text.replaceAll('{}', ''))

const STOP = new Set(
  'a an the to of and or your you is are in on for with it its this that not no be can will at as by from up out what when how one more all any here there now'.split(
    ' ',
  ),
)

/**
 * Whether a string reads as words a person is shown: not a URL, a key, a
 * class list, a name in camelCase, a file name, CSS, SQL or a number. A slot
 * reads as a number.
 */
export function readsAsCopy(text) {
  const s = text.replaceAll('{}', '0')
  if (s.length < 2 || !/\p{L}/u.test(s)) return false
  if (
    /^(?:https?:|mailto:|data:|blob:|\/|\.\/|\.\.\/|#|@|--|var\(|rgba?\(|hsla?\(|url\(|mp[:_-]|M\d|m\d|translate|rotate|scale\(|matrix|cubic-bezier|linear-gradient|radial-gradient)/iu.test(
      s,
    )
  )
    return false
  if (/^[a-z0-9_.:/-]+$/u.test(s)) return false
  if (/^[a-z]+[A-Z][A-Za-z0-9]*$/u.test(s)) return false
  if (/^[A-Z0-9_]+$/u.test(s) && s.length > 3) return false
  if (
    /^[\w.-]+\.(?:ts|tsx|js|mjs|css|png|webp|svg|mp3|json|html|wav|onnx|mid|midi|gp\d?|lrc)$/iu.test(
      s,
    )
  )
    return false
  if (
    /[{};]\s*$|^\s*[.#]?[a-z-]+\s*\{|:\s*[\d.]+(?:px|rem|em|%|ms|s|vh|vw)\b/u.test(
      s,
    )
  )
    return false
  if (/^(?:SELECT|INSERT|UPDATE|DELETE|CREATE|WITH)\b/u.test(s)) return false
  if (/^[\d\s.,:%+\-×x/()]+$/u.test(s)) return false
  const tokens = s.split(' ')
  const wordy = tokens.filter((t) => /\p{L}{2,}/u.test(t))
  if (tokens.length >= 2 && wordy.length >= 2) {
    // A class list in disguise.
    return !(
      tokens.every((t) => /^[a-z0-9]+(?:(?:--|__|[-_])[a-z0-9]+)*$/u.test(t)) &&
      tokens.some((t) => /__|^is-|^has-|^mp-|^bc-|-[a-z]+-/u.test(t))
    )
  }
  return (
    /^\p{Lu}\p{Ll}+(?:['\u2019]\p{Ll}+)?[.!?\u2026]?$/u.test(s) ||
    /^\p{Lu}\p{Ll}+-\p{Ll}+$/u.test(s) ||
    /^(?:OK|Ok|On|Off|Go|Up|No|Yes)$/u.test(s)
  )
}

// ------------------------------------------------------------
// Where a string is not shown
// ------------------------------------------------------------

/** Calls whose string arguments nobody reads. */
const SILENT_CALLS =
  /^(?:console\.\w+|log|logger\.\w+|debug|warn|trace|querySelector(?:All)?|\w+\.querySelector(?:All)?|closest|\w+\.closest|getElementById|\w+\.getElementById|addEventListener|removeEventListener|\w+\.(?:add|remove)EventListener|getItem|setItem|removeItem|\w+\.(?:getItem|setItem|removeItem)|createPersistedSignal|persisted\w*|fetch|\w+\.fetch|track\w*|logEvent|funnel\w*|record\w*Event|matchMedia|\w+\.matchMedia|postMessage|\w+\.postMessage|dispatchEvent|\w+\.dispatchEvent|emit|\w+\.emit|on|off|\w+\.on|\w+\.off|describe|it|test|vi\.\w+|expect|require|setAttribute|\w+\.setAttribute|getAttribute|\w+\.getAttribute|hasAttribute|\w+\.hasAttribute|removeAttribute|\w+\.removeAttribute|\w+\.setProperty|\w+\.getPropertyValue|createElement|\w+\.createElement|createElementNS|\w+\.createElementNS|\w+\.toggle|\w+\.classList\.\w+|\w+\.contains|\w+\.startsWith|\w+\.endsWith|\w+\.includes|\w+\.split|\w+\.replace(?:All)?|\w+\.join|\w+\.has|\w+\.get|\w+\.set|\w+\.delete|\w+\.indexOf|\w+\.match|\w+\.test|\w+\.padStart|\w+\.padEnd|Symbol|Symbol\.for|BroadcastChannel|Worker|SharedWorker|URL|URLSearchParams|\w+\.searchParams\.\w+|open|\w+\.open|Intl\.\w+|\w+\.toLocale\w+|\w+\.localeCompare|navigateTo|\w+\.mark|\w+\.measure|performance\.\w+|\w+\.addColorStop|\w+\.font|\w+\.createObjectStore|\w+\.objectStore|\w+\.index|\w+\.transaction|\w+\.prepare|\w+\.bind|\w+\.store|\w+\.version|\w+\.where|\w+\.equals|defineCopy|registerCatalog)$/u

/** Attributes a person reads, from a screen or a screen reader. */
const SHOWN_ATTRIBUTES = new Set([
  'aria-label',
  'aria-description',
  'aria-roledescription',
  'aria-valuetext',
  'aria-placeholder',
  'title',
  'placeholder',
  'alt',
  'label',
  'ariaLabel',
])

/** Attributes nobody reads: names, styles, wiring and SVG. */
const SILENT_ATTRIBUTES =
  /^(?:class|classList|className|id|key|ref|style|role|type|href|src|srcset|srcSet|for|htmlFor|data-.*|testId|testid|icon|tint|variant|size|kind|tone|mode|accept|autocomplete|autoComplete|inputmode|inputMode|enterkeyhint|rel|target|method|action|lang|dir|viewBox|d|fill|stroke|xmlns|width|height|value|min|max|step|pattern|sizes|loading|decoding|preload|crossorigin|part|slot|tabindex|tabIndex|aria-(?!label$|description$|roledescription$|valuetext$|placeholder$).*|draggable|hidden|disabled|checked|selected|readonly|multiple|required|autofocus|open|playsinline|muted|loop|autoplay|controls|poster|preserveAspectRatio|transform|x|y|cx|cy|r|rx|ry|x1|x2|y1|y2|points|offset|stop-color|stop-opacity|opacity|stroke-width|stroke-linecap|stroke-linejoin|stroke-dasharray|stroke-dashoffset|fill-rule|clip-rule|clip-path|mask|filter|gradientUnits|gradientTransform|text-anchor|dominant-baseline|font-size|font-weight|font-family|letter-spacing|marker-end|vector-effect|shape-rendering|paint-order|spellcheck|autocapitalize|autocorrect|capture|download|referrerpolicy|sandbox|allow|media|as|nonce|integrity|form|name|maxlength|minlength|maxLength|minLength|dateTime|datetime|colspan|rowspan|scope|on[A-Z].*|use:.*|prop:.*|attr:.*|bool:.*)$/u

/** A call's name as written: `f`, `a.f`, `a.b.f`. */
function calleeName(expr) {
  if (ts.isIdentifier(expr)) return expr.text
  if (ts.isPropertyAccessExpression(expr)) {
    const left = ts.isIdentifier(expr.expression)
      ? expr.expression.text
      : ts.isPropertyAccessExpression(expr.expression)
        ? calleeName(expr.expression)
        : 'x'
    return `${left}.${expr.name.text}`
  }
  return ''
}

const COMPARISONS = new Set([
  ts.SyntaxKind.EqualsEqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsEqualsToken,
  ts.SyntaxKind.EqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsToken,
  ts.SyntaxKind.InKeyword,
  ts.SyntaxKind.InstanceOfKeyword,
])

/** What a JSX attribute's string is: shown, or not. */
function attributeIsSilent(attribute) {
  const name = attribute.name.getText()
  if (SHOWN_ATTRIBUTES.has(name)) return false
  if (SILENT_ATTRIBUTES.test(name)) return true
  // A component's own prop is shown; an element's unknown one is not.
  const tag = attribute.parent?.parent?.tagName?.getText() ?? ''
  return !(/^[A-Z]/u.test(tag) || tag.includes('.'))
}

/** Whether what holds the string says nobody reads it, one step up. */
function silentAt(parent, child) {
  if (ts.isCallExpression(parent) && child !== parent.expression)
    return SILENT_CALLS.test(calleeName(parent.expression))
  if (ts.isBinaryExpression(parent))
    return COMPARISONS.has(parent.operatorToken.kind)
  if (ts.isCaseClause(parent)) return child === parent.expression
  if (ts.isPropertyAssignment(parent)) return child === parent.name
  if (ts.isElementAccessExpression(parent))
    return child === parent.argumentExpression
  if (ts.isTaggedTemplateExpression(parent))
    return /css|sql|html|glsl|wgsl/iu.test(parent.tag.getText())
  return (
    ts.isImportDeclaration(parent) ||
    ts.isExportDeclaration(parent) ||
    ts.isExternalModuleReference(parent) ||
    ts.isLiteralTypeNode(parent)
  )
}

/** Whether nobody reads the string at `node`: a key, a selector, a log. */
function isSilent(node) {
  let child = node
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (ts.isJsxAttribute(parent)) return attributeIsSilent(parent)
    if (
      ts.isJsxExpression(parent) &&
      (ts.isJsxElement(parent.parent) || ts.isJsxFragment(parent.parent))
    )
      return false
    if (silentAt(parent, child)) return true
    if (ts.isStatement(parent)) return false
    child = parent
  }
  return false
}

// ------------------------------------------------------------
// A noun beside its count
// ------------------------------------------------------------

/** Whether the helper named `plural` that a file declares adds an s to its noun. */
function pluralAddsS(sf) {
  /** An s of its own: `'s'`, or right after a slot, `${noun}s`. */
  const s = (node) =>
    (ts.isStringLiteralLike(node) && node.text === 's') ||
    (ts.isTemplateSpan(node) && /^s(?!\p{L})/u.test(node.literal.text)) ||
    ts.forEachChild(node, s) === true
  const declares = (node) =>
    ((ts.isFunctionDeclaration(node) || ts.isVariableDeclaration(node)) &&
      node.name?.getText(sf) === 'plural' &&
      s(node)) ||
    ts.forEachChild(node, declares) === true
  return declares(sf)
}

/**
 * The forms a helper named `plural` draws beside its count, for a call that
 * hands it a value and then a string: the noun, and its other form where
 * the call gives one or the helper adds an s. Null for any other call.
 */
function countedNoun(call, addsS) {
  const [count, noun, other] = call.arguments
  if (
    !/(?:^|\.)plural$/u.test(calleeName(call.expression)) ||
    noun === undefined ||
    !ts.isStringLiteralLike(noun) ||
    ts.isObjectLiteralExpression(unwrap(count))
  )
    return null
  if (other === undefined)
    return addsS ? [noun.text, `${noun.text}s`] : [noun.text]
  return ts.isStringLiteralLike(other) ? [noun.text, other.text] : [noun.text]
}

// ------------------------------------------------------------
// The English of one file
// ------------------------------------------------------------

/**
 * The characters JSX writes as entities, by name: the ones the app's
 * components use, and their kin. TypeScript keeps an entity as written in
 * JSX text and in a JSX attribute's string; the compiler turns it into its
 * character, and that is what a person reads.
 */
const ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
  times: '\u00d7',
  rarr: '\u2192',
  larr: '\u2190',
  lsquo: '\u2018',
  rsquo: '\u2019',
  ldquo: '\u201c',
  rdquo: '\u201d',
  lsaquo: '\u2039',
  rsaquo: '\u203a',
  plusmn: '\u00b1',
  le: '\u2264',
  ge: '\u2265',
  middot: '\u00b7',
  hellip: '\u2026',
  ndash: '\u2013',
  mdash: '\u2014',
  cent: '\u00a2',
  copy: '\u00a9',
  reg: '\u00ae',
  trade: '\u2122',
  deg: '\u00b0',
}

/** JSX's entities as the page shows them: `we&apos;ll` is "we'll". */
function decodeEntities(text) {
  return text.replace(
    /&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/giu,
    (written, decimal, hex, name) => {
      if (decimal !== undefined) return String.fromCodePoint(Number(decimal))
      if (hex !== undefined) return String.fromCodePoint(parseInt(hex, 16))
      return ENTITIES[name] ?? written
    },
  )
}

/**
 * JSX text as React and Solid show it: each line trimmed, lines joined by a
 * space, its entities decoded.
 */
function jsxText(raw) {
  const lines = raw.split(/\r\n|\n|\r/u)
  const last = lines.length - 1
  const kept = lines
    .map((line, i) => {
      let text = line.replaceAll('\t', ' ')
      if (i !== 0) text = text.replace(/^ +/u, '')
      if (i !== last) text = text.replace(/ +$/u, '')
      return text
    })
    .filter((text) => text !== '')
  return decodeEntities(kept.join(' '))
}

/** A string's or a template's text, with `{}` for each slot. */
function templateText(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
    return node.text
  return node.templateSpans.reduce(
    (text, span) => `${text}{}${span.literal.text}`,
    node.head.text,
  )
}

/** Through `as const`, `satisfies`, a cast or parentheses. */
function unwrap(node) {
  let inner = node
  while (
    ts.isAsExpression(inner) ||
    ts.isSatisfiesExpression(inner) ||
    ts.isParenthesizedExpression(inner) ||
    ts.isTypeAssertionExpression(inner)
  ) {
    inner = inner.expression
  }
  return inner
}

/** The English objects a file hands to `defineCopy`. */
function copyObjects(sf) {
  const declared = new Map()
  for (const statement of sf.statements) {
    if (!ts.isVariableStatement(statement)) continue
    for (const declaration of statement.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.initializer)
        declared.set(declaration.name.text, unwrap(declaration.initializer))
    }
  }
  const objects = []
  const find = (node) => {
    if (
      ts.isCallExpression(node) &&
      /(?:^|\.)defineCopy$/u.test(calleeName(node.expression)) &&
      node.arguments.length >= 2
    ) {
      const english = unwrap(node.arguments[1])
      const object = ts.isIdentifier(english)
        ? declared.get(english.text)
        : english
      if (object !== undefined && ts.isObjectLiteralExpression(object))
        objects.push(object)
    }
    ts.forEachChild(node, find)
  }
  find(sf)
  return objects
}

/**
 * The English of one file: each string a person may be shown, as it
 * compares, with where it is; and every string the file holds, which is
 * what the other side is checked against. `id` marks a select's case that
 * is one word and its own key.
 *
 * @param {string} file the path, for the report and the JSX question
 * @param {string} source the file's text
 * @returns {{ strings: { text: string, dynamic: boolean, file: string,
 *   line: number, id?: true }[], pool: Set<string> }}
 */
export function englishOf(file, source) {
  const sf = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  )
  const strings = []
  const pool = new Set()
  const english = new Set(copyObjects(sf))
  const addsS = pluralAddsS(sf)

  /** Into the pool, as it compares. */
  const keep = (raw) => {
    const text = normalize(raw)
    if (text !== '') pool.add(text)
    return text
  }
  /** Into the pool, and into the English when it reads as copy. */
  const say = (
    raw,
    node,
    { message = false, counted = false, id = false } = {},
  ) => {
    const text = keep(raw)
    if (!hasLetters(text)) return
    if (!message && (isSilent(node) || !readsAsCopy(text))) return
    const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
    strings.push({
      text,
      dynamic: counted || text.includes('{}'),
      file,
      line: line + 1,
      ...(id && { id: true }),
    })
  }

  /** A JSX child list, one line for each run of text and slots. */
  const jsxRuns = (children) => {
    let run = ''
    let first
    for (const child of children) {
      if (ts.isJsxText(child)) {
        const text = jsxText(child.text)
        if (text === '') continue
        keep(text)
        run += text
        first ??= child
      } else if (!ts.isJsxExpression(child) || child.expression) {
        run += '{}'
        first ??= child
      }
    }
    if (first !== undefined) say(run, first)
    for (const child of children) if (!ts.isJsxText(child)) visit(child)
  }

  /** A `+` chain with a string in it, read as one string. */
  const concatenation = (node) => {
    const parts = []
    const flatten = (part) => {
      const inner = unwrap(part)
      if (
        ts.isBinaryExpression(inner) &&
        inner.operatorToken.kind === ts.SyntaxKind.PlusToken
      ) {
        flatten(inner.left)
        flatten(inner.right)
      } else parts.push(inner)
    }
    flatten(node)
    const stringy = (part) =>
      ts.isStringLiteral(part) ||
      ts.isNoSubstitutionTemplateLiteral(part) ||
      ts.isTemplateExpression(part)
    if (!parts.some(stringy)) return false
    let text = ''
    for (const part of parts) {
      if (stringy(part)) {
        keep(templateText(part))
        text += templateText(part)
        if (ts.isTemplateExpression(part))
          for (const span of part.templateSpans) visit(span.expression)
      } else {
        text += '{}'
        visit(part)
      }
    }
    say(text, node)
    return true
  }

  /** A message's leaves: each string, each plural form, each function's strings. */
  const leaves = (object) => {
    for (const property of object.properties) {
      if (!ts.isPropertyAssignment(property)) {
        visit(property)
        continue
      }
      const value = unwrap(property.initializer)
      if (
        ts.isStringLiteral(value) ||
        ts.isNoSubstitutionTemplateLiteral(value)
      ) {
        say(value.text, value, { message: true })
      } else if (ts.isTemplateExpression(value)) {
        say(templateText(value), value, { message: true })
      } else if (ts.isObjectLiteralExpression(value)) {
        leaves(value)
      } else if (
        ts.isCallExpression(value) &&
        /^(?:plural|ordinal|select)$/u.test(calleeName(value.expression)) &&
        value.arguments[0] !== undefined &&
        ts.isObjectLiteralExpression(unwrap(value.arguments[0]))
      ) {
        const counted = calleeName(value.expression) !== 'select'
        for (const form of unwrap(value.arguments[0]).properties) {
          const text = ts.isPropertyAssignment(form)
            ? unwrap(form.initializer)
            : undefined
          if (
            text !== undefined &&
            (ts.isStringLiteral(text) ||
              ts.isNoSubstitutionTemplateLiteral(text))
          )
            say(text.text, text, {
              message: true,
              counted,
              id:
                !counted &&
                form.name.text === text.text &&
                /^\p{L}+$/u.test(text.text),
            })
        }
      } else {
        // A function leaf, or anything else: its strings as code.
        visit(value)
      }
    }
  }

  function visit(node) {
    if (english.has(node)) return leaves(node)
    if (
      ts.isImportDeclaration(node) ||
      ts.isExportDeclaration(node) ||
      ts.isInterfaceDeclaration(node) ||
      ts.isTypeAliasDeclaration(node) ||
      (ts.isTypeNode(node) && !ts.isExpressionWithTypeArguments(node))
    )
      return undefined
    if (ts.isJsxElement(node)) {
      visit(node.openingElement)
      return jsxRuns(node.children)
    }
    if (ts.isJsxFragment(node)) return jsxRuns(node.children)
    const forms = ts.isCallExpression(node) ? countedNoun(node, addsS) : null
    if (forms !== null) {
      const [count, noun, ...rest] = node.arguments
      keep(noun.text)
      for (const form of forms) say(`{} ${form}`, noun)
      visit(count)
      return rest.filter((arg) => !ts.isStringLiteralLike(arg)).forEach(visit)
    }
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.PlusToken &&
      concatenation(node)
    )
      return undefined
    if (ts.isStringLiteral(node) && ts.isJsxAttribute(node.parent))
      return say(decodeEntities(node.text), node)
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
      return say(node.text, node)
    if (ts.isTemplateExpression(node)) {
      keep(node.head.text)
      for (const span of node.templateSpans) {
        keep(span.literal.text)
        visit(span.expression)
      }
      return say(templateText(node), node)
    }
    return ts.forEachChild(node, visit)
  }

  visit(sf)
  return { strings, pool }
}

// ------------------------------------------------------------
// The two sides
// ------------------------------------------------------------

/** The first of each string, in the order the side holds them. */
function firstOfEach(strings) {
  const seen = new Map()
  for (const string of strings)
    if (!seen.has(string.text)) seen.set(string.text, string)
  return [...seen.values()]
}

/** How many times each string is written on a side. */
function counts(strings) {
  const count = new Map()
  for (const { text } of strings) count.set(text, (count.get(text) ?? 0) + 1)
  return count
}

/** What a slot of a template may stand for: two words at most. */
const fillsSlot = (value) =>
  value.length <= 24 && value.split(' ').filter(Boolean).length <= 2

const escapeRegExp = (text) => text.replace(/[\\^$.*+?()[\]{}|]/gu, '\\$&')

/** Tokens of a string with this many letters or more in a row. */
const wordsOf = (text, letters) =>
  text
    .replaceAll('{}', ' ')
    .split(' ')
    .filter((token) => new RegExp(`\\p{L}{${letters}}`, 'u').test(token))

/**
 * The templates a side holds: each string of its pool with a slot and a
 * word of three letters or more around it, as a pattern whose slots a few
 * words fill.
 */
function templatesOf(pool) {
  const templates = []
  for (const text of pool) {
    if (!text.includes('{}') || wordsOf(text, 3).length === 0) continue
    // The line without the element drawn at its start or its end: a bold
    // lead, an icon, a link after the words.
    const inner = text.replace(/^\{\}\s*/u, '').replace(/\s*\{\}$/u, '')
    templates.push({
      text,
      pattern: patternOf(text),
      inner: inner === text ? null : patternOf(inner),
    })
  }
  return templates
}

/** A template's text as a pattern, each slot a group. */
const patternOf = (text) =>
  new RegExp(`^${text.split('{}').map(escapeRegExp).join('(.*?)')}$`, 'u')

/** Whether `pattern` makes `text` with a few words in each slot. */
function fills(pattern, text) {
  const match = pattern.exec(text)
  return match !== null && match.slice(1).every(fillsSlot)
}

/** Whether `text` sits next to a slot of `template`, white space or a mark between. */
function besideSlot(text, template) {
  for (
    let at = template.indexOf(text);
    at !== -1;
    at = template.indexOf(text, at + 1)
  ) {
    const before = template.slice(0, at)
    const after = template.slice(at + text.length)
    if (/\{\}[\s\p{P}]*$/u.test(before) || /^[\s\p{P}]*\{\}/u.test(after))
      return true
  }
  return false
}

/**
 * Whether `text` is one or more of `template`'s sentences, whole: a line
 * split in two at a sentence's end, each part a message of its own.
 */
function wholeSentences(text, template) {
  if (!/[.!?\u2026]$/u.test(text)) return false
  for (
    let at = template.indexOf(text);
    at !== -1;
    at = template.indexOf(text, at + 1)
  ) {
    const before = template.slice(0, at)
    const after = template.slice(at + text.length)
    if (
      (before === '' || /[.!?\u2026]\s+$/u.test(before)) &&
      (after === '' || /^\s/u.test(after))
    )
      return true
  }
  return false
}

/**
 * The template of the other side that builds a static string with values,
 * or null: one whose slots a few words fill to make it, or, for a string of
 * three words or more, one that holds it next to a slot, one that makes it
 * with the element at its start or its end left out, or one that holds it
 * as whole sentences.
 */
function builtBy(text, templates) {
  const fragment = wordsOf(text, 2).length >= 3
  for (const template of templates) {
    if (fills(template.pattern, text)) return template.text
    if (!fragment) continue
    if (besideSlot(text, template.text)) return template.text
    if (template.inner !== null && fills(template.inner, text))
      return template.text
    if (wholeSentences(text, template.text)) return template.text
  }
  return null
}

/**
 * A string of `strings` (the other side's changed files) that holds `text`
 * whole, as words among its words, for a phrase of a word or two; null when
 * none does or the phrase is longer. A phrase beside a slot does not count:
 * it is a line that took a value. Three words or more are a fragment, which
 * only a template builds (`builtBy`).
 */
function heldWhole(text, strings) {
  if (wordsOf(text, 2).length > 2) return null
  const whole = new RegExp(
    `(?<![\\p{L}\\p{N}'\u2019])${escapeRegExp(text)}(?![\\p{L}\\p{N}'\u2019])`,
    'u',
  )
  return (
    strings.find(
      (other) =>
        other.text !== text &&
        whole.test(other.text) &&
        !besideSlot(text, other.text),
    )?.text ?? null
  )
}

/** A template with `phrase` in one of its slots: a text for each slot it has. */
function withPhrase(template, phrase) {
  const parts = template.split('{}')
  return parts
    .slice(1)
    .map((_, slot) =>
      parts.reduce(
        (text, part, at) => `${text}${at === slot + 1 ? phrase : '{}'}${part}`,
      ),
    )
}

/**
 * The template that makes `sentence` whole with one of `phrases` in a slot
 * and a few words in any other, or null.
 */
function madeWith(sentence, templates, phrases) {
  for (const phrase of phrases) {
    if (!sentence.includes(phrase)) continue
    for (const { text } of templates)
      if (
        withPhrase(text, phrase).some((filled) =>
          fills(patternOf(filled), sentence),
        )
      )
        return text
  }
  return null
}

/**
 * The static strings a person is shown from a side's changed files, and
 * every template those files hold.
 */
const partsOf = ({ strings, held }) => ({
  phrases: strings.filter(({ dynamic }) => !dynamic).map(({ text }) => text),
  templates: templatesOf(held),
})

/**
 * The two sides compared. Each side is the English of its changed files
 * (`strings`), every string those files hold (`held`), and that with the
 * English of every `defineCopy` object in its tree (`pool`).
 *
 * @param {{ strings: ReturnType<typeof englishOf>['strings'],
 *   held: Set<string>, pool: Set<string> }} base
 * @param {typeof base} head
 */
export function compareEnglish(base, head) {
  const only = (side, other) =>
    firstOfEach(side.strings.filter(({ text }) => !other.pool.has(text)))
  const removed = only(base, head)
  const added = only(head, base)
  const before = counts(base.strings)
  const after = counts(head.strings)
  const recounted = [...before]
    .filter(([text, n]) => after.has(text) && after.get(text) !== n)
    .map(([text, n]) => ({ text, base: n, head: after.get(text) }))
  /**
   * A side's static strings, each with what the other side says it with, or
   * null: the template that builds it, the string that holds it whole, the
   * template that makes it with a phrase of its own, or the sentence it
   * fills a slot of. For a select's case at the head that is its own key,
   * `{}`: a value drawn as it was.
   */
  const builtOn = (strings, own, other) => {
    const templates = templatesOf(other.pool)
    const mine = partsOf(own)
    const theirs = partsOf(other)
    const saidWith = (text, id) =>
      builtBy(text, templates) ??
      heldWhole(text, other.strings) ??
      madeWith(text, theirs.templates, theirs.phrases) ??
      theirs.phrases.find(
        (sentence) => madeWith(sentence, mine.templates, [text]) !== null,
      ) ??
      (id === true && own === head ? '{}' : null)
    return strings
      .filter(({ dynamic }) => !dynamic)
      .map(({ id, ...string }) => ({
        ...string,
        template: saidWith(string.text, id),
      }))
  }
  const removedStatic = builtOn(removed, base, head)
  const addedStatic = builtOn(added, head, base)
  const plain = ({ template: _template, ...string }) => string
  return {
    static: {
      removed: removedStatic
        .filter(({ template }) => template === null)
        .map(plain),
      added: addedStatic.filter(({ template }) => template === null).map(plain),
    },
    dynamic: {
      removed: removed.filter(({ dynamic }) => dynamic),
      added: added.filter(({ dynamic }) => dynamic),
    },
    built: {
      removed: removedStatic.filter(({ template }) => template !== null),
      added: addedStatic.filter(({ template }) => template !== null),
    },
    recounted,
    same: firstOfEach(base.strings).filter(
      ({ text, dynamic }) => !dynamic && head.pool.has(text),
    ).length,
  }
}

// ------------------------------------------------------------
// Git
// ------------------------------------------------------------

function git(args, cwd) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
}

/** The commit a ref names, or an error that says which ref git does not know. */
function commitOf(ref, cwd) {
  try {
    return git(
      ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`],
      cwd,
    ).trim()
  } catch {
    throw new Error(
      `git knows no commit ${JSON.stringify(ref)}. In CI, fetch it first, with the history back to where the branch forked.`,
    )
  }
}

/** The files a change touched, each with the sides it is on. */
function changedFiles(from, to, cwd) {
  const fields = git(
    ['diff', '--name-status', '-z', '--no-renames', from, to],
    cwd,
  )
    .split('\0')
    .filter((field) => field !== '')
  const files = []
  for (let i = 0; i + 1 < fields.length; i += 2) {
    const [status, path] = [fields[i], fields[i + 1]]
    if (!readsEnglish(path)) continue
    files.push({ path, base: status !== 'A', head: status !== 'D' })
  }
  return files
}

/** One side: the English of its changed files, and its whole pool. */
function sideAt(commit, paths, cwd) {
  const strings = []
  const held = new Set()
  for (const path of paths) {
    const english = englishOf(path, git(['show', `${commit}:${path}`], cwd))
    strings.push(...english.strings)
    for (const text of english.pool) held.add(text)
  }
  // Every defineCopy object in the tree, changed or not: a move may read a
  // message another surface already has.
  const pool = new Set(held)
  const changed = new Set(paths)
  const modules = git(['ls-tree', '-r', '-z', '--name-only', commit], cwd)
    .split('\0')
    .filter((path) => isEnglishMessages(path) && !changed.has(path))
  for (const path of modules) {
    const english = englishOf(path, git(['show', `${commit}:${path}`], cwd))
    for (const { text } of english.strings) pool.add(text)
  }
  return { strings, held, pool, files: paths.length, modules: modules.length }
}

/**
 * The English diff between where `headRef` forked from `baseRef` and
 * `headRef`, in the repository at `cwd`.
 */
export function diffRefs(baseRef, headRef, cwd) {
  const base = commitOf(baseRef, cwd)
  const head = commitOf(headRef, cwd)
  let fork
  try {
    fork = git(['merge-base', base, head], cwd).trim()
  } catch {
    throw new Error(
      `${baseRef} and ${headRef} share no history here. In CI, fetch the history back to where the branch forked.`,
    )
  }
  const files = changedFiles(fork, head, cwd)
  const before = sideAt(
    fork,
    files.filter((file) => file.base).map(({ path }) => path),
    cwd,
  )
  const after = sideAt(
    head,
    files.filter((file) => file.head).map(({ path }) => path),
    cwd,
  )
  return {
    baseRef,
    headRef,
    fork,
    head,
    before,
    after,
    ...compareEnglish(before, after),
  }
}

// ------------------------------------------------------------
// The report
// ------------------------------------------------------------

const where = ({ file, line }) => `${file}:${line}`
const files = (n) => `${n} changed ${n === 1 ? 'file' : 'files'}`
const modules = (n) => `${n} messages ${n === 1 ? 'module' : 'modules'}`

/** The lines that say what changed, and whether the static English held. */
export function reportLines(diff) {
  const lines = [
    `i18n-english-diff: ${diff.baseRef} (forked at ${diff.fork.slice(0, 9)}) to ${diff.headRef} (${diff.head.slice(0, 9)})`,
    `Read ${files(diff.before.files)} at the fork and ${diff.after.files} at the head, and the English of ${modules(diff.after.modules)} besides at the head.`,
  ]
  const list = (title, { removed, added }) => {
    if (removed.length + added.length === 0) return
    lines.push('', title)
    for (const string of removed)
      lines.push(
        `  only at the fork: ${JSON.stringify(string.text)}  ${where(string)}`,
      )
    for (const string of added)
      lines.push(
        `  only at the head: ${JSON.stringify(string.text)}  ${where(string)}`,
      )
  }
  const changed = diff.static.removed.length + diff.static.added.length
  const built = diff.built.removed.length + diff.built.added.length
  if (changed === 0) {
    lines.push(
      '',
      built === 0
        ? `Static English: the same on both sides (${diff.same} strings).`
        : `Static English: the same on both sides (${diff.same} strings), but for the strings one side builds with values, listed below.`,
    )
  }
  list(
    'Static English that changed. A move keeps each static string exactly as it was:',
    diff.static,
  )
  list(
    'Strings built with values that differ. Name the pin test that covers each one in the pull request:',
    diff.dynamic,
  )
  if (built > 0) {
    lines.push(
      '',
      'Static strings the other side builds with values. Name the pin test that covers each one in the pull request:',
    )
    for (const string of diff.built.removed)
      lines.push(
        `  only at the fork: ${JSON.stringify(string.text)}  ${where(string)}  (the head builds it: ${JSON.stringify(string.template)})`,
      )
    for (const string of diff.built.added)
      lines.push(
        `  only at the head: ${JSON.stringify(string.text)}  ${where(string)}  ${
          string.template === '{}'
            ? '(its own key: the fork may have drawn the id itself. Name the pin that reads it as drawn)'
            : `(the fork built it: ${JSON.stringify(string.template)})`
        }`,
      )
  }
  if (diff.recounted.length > 0) {
    lines.push(
      '',
      'Strings written a different number of times (one message read in several places is one string):',
    )
    for (const { text, base, head } of diff.recounted)
      lines.push(
        `  ${JSON.stringify(text)}: ${base} at the fork, ${head} at the head`,
      )
  }
  lines.push(
    '',
    changed === 0
      ? 'i18n-english-diff: the static English held.'
      : `i18n-english-diff: the static English changed (${diff.static.removed.length} ${diff.static.removed.length === 1 ? 'string' : 'strings'} only at the fork, ${diff.static.added.length} only at the head).`,
  )
  return { lines, ok: changed === 0 }
}

/**
 * The command: 0 when the static English held, 1 when it did not, 2 when
 * it could not compare.
 *
 * @param {string[]} argv process.argv
 * @param {{ cwd?: string, out?: (line: string) => void,
 *   err?: (line: string) => void }} [io]
 */
export function main(
  argv,
  { cwd = process.cwd(), out = console.log, err = console.error } = {},
) {
  const args = argv.slice(2)
  if (args.includes('--help') || args.includes('-h')) {
    out(USAGE)
    return 0
  }
  if (
    args.length < 1 ||
    args.length > 2 ||
    args.some((arg) => arg.startsWith('-'))
  ) {
    err(USAGE)
    return 2
  }
  const [baseRef, headRef = 'HEAD'] = args
  let diff
  try {
    diff = diffRefs(baseRef, headRef, cwd)
  } catch (error) {
    err(
      `i18n-english-diff: ${error instanceof Error ? error.message : String(error)}`,
    )
    return 2
  }
  const { lines, ok } = reportLines(diff)
  for (const line of lines) out(line)
  return ok ? 0 : 1
}

/** Whether node was given this file to run, by any path to it. */
const isEntryPoint = () => {
  const entry = process.argv[1]
  if (entry === undefined) return false
  try {
    return realpathSync(entry) === realpathSync(fileURLToPath(import.meta.url))
  } catch {
    return false
  }
}

if (isEntryPoint()) process.exit(main(process.argv))
