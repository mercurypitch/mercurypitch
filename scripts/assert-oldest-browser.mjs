// ============================================================
// assert-oldest-browser: a 2022 television can still run the build
// ============================================================
//
// The oldest browser the site promises is Chromium 87 (November 2020), which
// LG's televisions of 2022 came with (webOS 22). Nothing else here holds a
// build to that. `build.target` is esnext, the type checker knows ES2024, and
// every other check runs in this year's browser, so in December 2026 Karaoke
// Night stopped on such a television at `list.at(-1)`, in a release, while
// every check was green.
//
// So this reads the built files, the packages' code included, and looks for
//   1. syntax Chromium 87 cannot read: the whole file is lost there;
//   2. calls to standard functions that came later, unless something is in
//      place for a browser without them:
//        - src/lib/older-browsers.ts adds the function. Every page carries it.
//          A worker, and a file a worker loads, is asked about on its own;
//        - or the code looks before it calls, in the same function or around
//          it: `x.name?.()`, `typeof x.name`, `if (x.name)`, `'name' in x`.
//
// What it cannot see: a function LATER, OWNER and ADDED don't name (a map's
// `.values().map()` is refused by the type checker), one reached by a computed
// name, a missing CSS feature (tools/css-legacy-fallbacks.ts and
// Lightning CSS look after those), or a browser that has a function and gets it
// wrong. And it says nothing about other old browsers: Safari and Firefox got
// these functions in other years.
//
// Files a television is not asked to run are named in NOT_THERE, with why.
//
// Usage: node scripts/assert-oldest-browser.mjs <dist-dir>

import { readdirSync, readFileSync } from 'node:fs'
import { basename, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseAst } from 'vite'

const OLDEST = 87

/** What src/lib/older-browsers.ts adds, with the Chrome it came in. */
const ADDED = new Map([
  ['at', 92],
  ['randomUUID', 92],
  ['hasOwn', 93],
  ['findLast', 97],
  ['findLastIndex', 97],
  ['structuredClone', 98],
  ['roundRect', 99],
  ['throwIfAborted', 100],
])

/** Later functions nothing adds, with the Chrome they came in. */
const LATER = new Map([
  // Lists, sets and strings
  ['with', 110],
  ['toReversed', 110],
  ['toSorted', 110],
  ['toSpliced', 110],
  ['isWellFormed', 111],
  ['toWellFormed', 111],
  ['symmetricDifference', 122],
  ['isSubsetOf', 122],
  ['isSupersetOf', 122],
  ['isDisjointFrom', 122],
  // The page
  ['checkVisibility', 105],
  ['showPicker', 99],
  ['showPopover', 114],
  ['hidePopover', 114],
  ['togglePopover', 114],
  ['startViewTransition', 111],
  ['setHTMLUnsafe', 124],
  ['getHTML', 125],
  // Drawing and files
  ['createConicGradient', 99],
  ['createSyncAccessHandle', 102],
])

/** Later functions of one object each. By name alone, the app's own `rules.any`
 *  or `queue.timeout` would be taken for them. */
const OWNER = new Map([
  ['AbortSignal.abort', 93],
  ['AbortSignal.timeout', 103],
  ['AbortSignal.any', 116],
  ['Array.fromAsync', 121],
  ['Intl.supportedValuesOf', 99],
  ['Intl.DurationFormat', 129],
  ['Map.groupBy', 117],
  ['Object.groupBy', 117],
  ['Promise.withResolvers', 119],
  ['Promise.try', 128],
  ['RegExp.escape', 136],
  ['Response.json', 105],
  ['URL.canParse', 120],
  ['URL.parse', 126],
  ['scheduler.postTask', 94],
  ['scheduler.yield', 129],
])

/** Later functions called by their bare name. */
const GLOBAL = new Map([
  ['structuredClone', 98],
  ['reportError', 95],
])

/** Files a 2022 television is not asked to run, by the start of their name. What
 *  they are for does not work there, and has never been promised. */
const NOT_THERE = [
  ['vendor-three-', 'the 3D of Glassworks'],
  ['vendor-gpu-', 'WebGPU, which came in Chrome 113'],
  ['vendor-alphatab-', "Guitar Night's tab reader"],
  ['alphaTab-', "Guitar Night's tab reader"],
  ['guitar-recorder.worker-', "Guitar Night's recorder"],
  ['guitar-refinement.worker-', "Guitar Night's recorder"],
  ['room-song.worker-', "the phone app's Piano and Guitar rooms"],
  ['voice-stt-worker-', 'voice control'],
  ['whisper-worker-', 'words from a recording'],
]

/** The calls that throw on a selector the browser cannot read. */
const SELECTOR_CALLS = new Set([
  'querySelector',
  'querySelectorAll',
  'matches',
  'closest',
])

/** The later syntax in one node, if it is any. */
function laterSyntax(node, insideFunction) {
  if (node.type === 'StaticBlock') return ['static { } in a class', 94]
  if (
    node.type === 'BinaryExpression' &&
    node.left.type === 'PrivateIdentifier'
  )
    return ['#name in object', 91]
  if (!insideFunction) {
    if (node.type === 'AwaitExpression') return ['await outside a function', 89]
    if (node.type === 'ForOfStatement' && node.await)
      return ['for await outside a function', 89]
  }
  if (node.type === 'Literal' && node.regex) {
    if (node.regex.flags.includes('d')) return ['the d flag on a pattern', 90]
    if (node.regex.flags.includes('v')) return ['the v flag on a pattern', 112]
  }
  if (node.type === 'ImportDeclaration' && node.attributes?.length > 0)
    return ['import ... with { }', 123]
  return undefined
}

const isFunction = (node) =>
  node.type === 'FunctionDeclaration' ||
  node.type === 'FunctionExpression' ||
  node.type === 'ArrowFunctionExpression'

/** The words of a string or of a template without gaps. */
function textOf(node) {
  if (node?.type === 'Literal') return String(node.value)
  if (node?.type === 'TemplateLiteral')
    return node.quasis.map((part) => part.value.cooked).join('')
  return ''
}

/** The name an object goes by: `Intl` in `Intl.x` and in `globalThis.Intl.x`. */
const nameOf = (node) =>
  node.type === 'MemberExpression' ? node.property.name : node.name

/** Whether `node` stands where its value is only looked at, never called.
 *  `inside`: the whole condition it is a part of is. */
function isLookedAt(node, parent, inside) {
  switch (parent?.type) {
    case 'UnaryExpression':
      return parent.operator === 'typeof' || parent.operator === '!'
    case 'BinaryExpression':
      return /^[!=]==?$/.test(parent.operator)
    case 'LogicalExpression':
      // `x.f && ...`, or `x.f || (x.f = ...)`, which fills the gap itself.
      return parent.operator === '&&'
        ? inside || parent.left === node
        : parent.right.type === 'AssignmentExpression'
    case 'IfStatement':
    case 'ConditionalExpression':
      return parent.test === node
    default:
      return false
  }
}

/** A later function this member expression names, as `[name, since]`. */
function laterMember(node) {
  if (node.computed) return undefined
  const name = node.property.name
  const owner = nameOf(node.object)
  const whole = `${owner}.${name}`
  if (OWNER.has(whole)) return [whole, OWNER.get(whole)]
  if (GLOBAL.has(name) && /^(?:window|globalThis)$/.test(owner))
    return [name, GLOBAL.get(name)]
  const since = LATER.get(name) ?? ADDED.get(name)
  return since === undefined ? undefined : [name, since]
}

/**
 * What one built file asks of a browser: `[what, since, place]` for the later
 * syntax and for each later function it calls without looking first.
 */
export function laterNeeds(code) {
  const needs = []
  const calls = []
  // One scope per function: what it looked at holds for it and all inside it.
  const visit = (node, parent, scope, inside = false, whole = node) => {
    if (node === null || typeof node !== 'object') return
    if (Array.isArray(node)) {
      for (const item of node) visit(item, parent, scope)
      return
    }
    if (typeof node.type !== 'string') return
    // `a?.b` is wrapped in a node of its own, which stands for it.
    if (node.type === 'ChainExpression') {
      visit(node.expression, parent, scope, inside, node)
      return
    }

    const syntax = laterSyntax(node, scope.outer !== undefined)
    if (syntax) needs.push([...syntax, node.start])

    const called =
      (parent?.type === 'CallExpression' || parent?.type === 'NewExpression') &&
      parent.callee === whole
    const looked = isLookedAt(whole, parent, inside)
    const later =
      node.type === 'MemberExpression'
        ? laterMember(node)
        : node.type === 'Identifier' && GLOBAL.has(node.name)
          ? [node.name, GLOBAL.get(node.name)]
          : undefined
    if (later !== undefined) {
      // A list's `with(place, item)`; GPU pipelines have one of their own.
      const another = later[0] === 'with' && parent.arguments?.length !== 2
      if (called && !parent.optional && !another)
        calls.push([...later, node.start, scope])
      else if (looked) scope.looked.add(later[0])
    }
    if (node.type === 'BinaryExpression' && node.operator === 'in') {
      const name = textOf(node.left)
      scope.looked.add(name).add(`${nameOf(node.right)}.${name}`)
    }
    if (
      node.type === 'CallExpression' &&
      SELECTOR_CALLS.has(node.callee.property?.name) &&
      node.arguments.some((part) => textOf(part).includes(':has('))
    ) {
      calls.push([':has( ) in a selector', 105, node.start, scope])
    }

    const own = isFunction(node) ? { looked: new Set(), outer: scope } : scope
    for (const key of Object.keys(node)) {
      if (key !== 'type') visit(node[key], node, own, looked)
    }
  }
  visit(parseAst(code), undefined, { looked: new Set(), outer: undefined })
  for (const [what, since, place, scope] of calls) {
    let at = scope
    while (at !== undefined && !at.looked.has(what)) at = at.outer
    if (at === undefined) needs.push([what, since, place])
  }
  return needs.filter(([, since]) => since > OLDEST)
}

/** A worker's file has its own global scope, without the page's additions. */
const isWorker = (name) => /work(?:er|let)|^sw\.js$/i.test(name)

/** Whether a file's own code carries src/lib/older-browsers.ts. */
const carriesAdditions = (code) =>
  [...ADDED.keys()].every((name) =>
    new RegExp(`["'\`]${name}["'\`]`).test(code),
  )

/** A built file's bare name, at the end of an address. */
const FILE = String.raw`["'\`](?:[\w./-]*/)?([\w.-]+\.m?js)["'\`]`
const IMPORTED = new RegExp(
  String.raw`(?:\bfrom|\bimport|\bimportScripts)\s*\(?\s*${FILE}`,
  'g',
)

/** The built files a script imports, now or later. */
const importedBy = (code) =>
  [...code.matchAll(IMPORTED)].map(([, name]) => name)

/** The files that run in a worker without the additions: each worker that does
 *  not carry them, and all it loads. `files` is each file's name and code. */
export function bareFiles(files) {
  const bare = new Set()
  const next = [...files]
    .filter(([name, code]) => isWorker(name) && !carriesAdditions(code))
    .map(([name]) => name)
  while (next.length > 0) {
    const name = next.pop()
    if (bare.has(name) || !files.has(name)) continue
    bare.add(name)
    next.push(...importedBy(files.get(name)))
  }
  return bare
}

/** What in the built files a 2022 television would stop at: `[file, line]`. */
export function stopsAt(files) {
  const bare = bareFiles(files)
  const problems = []
  for (const [name, code] of files) {
    if (NOT_THERE.some(([start]) => name.startsWith(start))) continue
    for (const [what, since, place] of laterNeeds(code)) {
      if (!bare.has(name) && ADDED.has(what)) continue
      const near = code.slice(Math.max(0, place - 40), place + 60)
      problems.push([
        name,
        `${what} (Chrome ${since}): ${near.replace(/\s+/g, ' ').trim()}`,
      ])
    }
  }
  return problems
}

/** The pages that carry the additions neither in the head nor in a script of
 *  their own. `pages` is each page's name and HTML. */
export function pagesWithout(pages, files) {
  return [...pages]
    .filter(([, html]) => {
      const own = [
        ...html.matchAll(
          new RegExp(`<script type="module"[^>]*src=${FILE}`, 'g'),
        ),
      ]
      if (own.length === 0) return false
      if (html.includes('<script data-older-browsers')) return false
      return !own.some(([, name]) => carriesAdditions(files.get(name) ?? ''))
    })
    .map(([name]) => name)
}

/** Every file of a kind under `dir`: its name and what is in it. */
function read(dir, kind, nameFor) {
  return new Map(
    readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && kind.test(entry.name))
      .map((entry) => join(entry.parentPath, entry.name))
      .sort()
      .map((path) => [nameFor(path), readFileSync(path, 'utf8')]),
  )
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = process.argv[2] ?? 'dist'
  // Vite gives every script a name of its own, so the bare name will do.
  const files = read(root, /\.m?js$/, (path) => basename(path))
  const pages = read(root, /\.html$/, (path) => relative(root, path))
  if (files.size === 0) {
    console.error(`assert-oldest-browser: no scripts in ${root}; build first.`)
    process.exit(2)
  }
  const problems = [
    ...stopsAt(files),
    ...pagesWithout(pages, files).map((name) => [
      name,
      'does not carry src/lib/older-browsers.ts',
    ]),
  ]
  if (problems.length > 0) {
    console.error(
      `assert-oldest-browser: Chrome ${OLDEST} (LG televisions of 2022) stops at:\n\n` +
        problems.map(([name, line]) => `  ${name}\n    ${line}\n`).join('') +
        '\nWrite it another way, look before calling it, or add it to\n' +
        'src/lib/older-browsers.ts and to ADDED in this script. A worker has\n' +
        'to import that file itself.',
    )
    process.exit(1)
  }
  console.log(
    `assert-oldest-browser: ${files.size} scripts and ${pages.size} pages, nothing Chrome ${OLDEST} stops at.`,
  )
}
