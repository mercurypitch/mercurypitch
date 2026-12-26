// The oldest browser the site promises is Chromium 87. Each case hands the
// check a chunk as the build would write it, one that such a browser stops at
// or one that only looks like it.

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { bareFiles, pagesWithout, stopsAt } from './assert-oldest-browser.mjs'

const SCRIPT = fileURLToPath(
  new URL('./assert-oldest-browser.mjs', import.meta.url),
)

/** What the named files stop at, without the code around it. */
const inFiles = (files) =>
  stopsAt(new Map(Object.entries(files))).map(([, line]) => line.split(' (')[0])
const inPage = (code) => inFiles({ 'index-Ab12Cd34.js': code })

/** What older-browsers.ts leaves of itself in a file that imports it. */
const ADDITIONS =
  'add("at","hasOwn","findLast","findLastIndex","randomUUID","structuredClone","roundRect","throwIfAborted");'

test('syntax the browser cannot read is found', () => {
  assert.deepEqual(inPage('class A{static{A.b=1}}'), ['static { } in a class'])
  assert.deepEqual(inPage('class A{#a;has(o){return #a in o}}'), [
    '#name in object',
  ])
  assert.deepEqual(inPage('const a=await load();export{a}'), [
    'await outside a function',
  ])
  assert.deepEqual(inPage('const r=/a/d'), ['the d flag on a pattern'])
  assert.deepEqual(inPage('const r=/[a--b]/v'), ['the v flag on a pattern'])
})

test('syntax it can read is not', () => {
  assert.deepEqual(
    inPage(
      'class A{static a=1;#b=2;c(){return this.#b}}let x;x??=a?.b;const f=async()=>{await x;for await(const y of z);};const r=/(?<=a)b/gu;x=1_000',
    ),
    [],
  )
})

test('a later function called without looking first is found', () => {
  assert.deepEqual(inPage('const a=list.toSorted()'), ['toSorted'])
  assert.deepEqual(inPage('const a=list.with(0,x)'), ['with'])
  assert.deepEqual(inPage('const a=Object.groupBy(list,key)'), [
    'Object.groupBy',
  ])
  assert.deepEqual(inPage('const s=AbortSignal.timeout(5e3)'), [
    'AbortSignal.timeout',
  ])
  assert.deepEqual(inPage('const s=globalThis.AbortSignal.any([a,b])'), [
    'AbortSignal.any',
  ])
  assert.deepEqual(inPage('reportError(e)'), ['reportError'])
  assert.deepEqual(inPage('window.reportError(e)'), ['reportError'])
  assert.deepEqual(inPage('if(a||el.showPicker)el.showPicker()'), [
    'showPicker',
  ])
  assert.deepEqual(inPage('box.querySelector(":has(> input)")'), [
    ':has( ) in a selector',
  ])
})

test('looking before calling is enough', () => {
  assert.deepEqual(inPage('el.showPicker?.()'), [])
  assert.deepEqual(
    inPage('typeof el.checkVisibility=="function"&&el.checkVisibility()'),
    [],
  )
  assert.deepEqual(inPage('"showPopover"in el&&el.showPopover()'), [])
  assert.deepEqual(inPage('if(a.getHTML)a.getHTML()'), [])
  assert.deepEqual(inPage('if(el?.showPicker)el.showPicker()'), [])
  assert.deepEqual(inPage('open&&el.showPicker&&el.showPicker()'), [])
  assert.deepEqual(inPage('if(!el||!el.showPicker)f();el.showPicker()'), [])
  // A package that fills the gap itself, as a minifier writes it.
  assert.deepEqual(inPage('X.toSorted||(X.toSorted=f),X.toSorted()'), [])
  assert.deepEqual(inPage('if(open&&el.showPicker)el.showPicker()'), [])
  assert.deepEqual(
    inPage('"timeout"in AbortSignal&&AbortSignal.timeout(5)'),
    [],
  )
  // Asked once for the whole file, called in a function of it.
  assert.deepEqual(
    inPage('const can=!!el.getHTML;function f(){return can&&el.getHTML()}'),
    [],
  )
})

test('looking in one function says nothing about another', () => {
  const look = 'function f(){typeof el.showPicker=="function"&&el.showPicker()}'
  assert.deepEqual(inPage(look), [])
  assert.deepEqual(inPage(`${look}function g(){el.showPicker()}`), [
    'showPicker',
  ])
})

test("the app's own names are not taken for the browser's", () => {
  assert.deepEqual(
    inPage('queue.timeout(5);rules.any(x);JSON.parse(x);notes.groupBy(k)'),
    [],
  )
  assert.deepEqual(inPage('pipeline.with(group)'), [])
})

test('a page has what older-browsers.ts adds, a worker only its own', () => {
  const code = 'const last=list.at(-1),twin=structuredClone(last)'
  assert.deepEqual(inPage(code), [])
  for (const name of ['meter.worker-Ab12.js', 'meter.worklet-Ab12.js', 'sw.js'])
    assert.deepEqual(inFiles({ [name]: code }), ['at', 'structuredClone'])
  assert.deepEqual(inFiles({ 'meter.worker-Ab12.js': ADDITIONS + code }), [])
})

test('a field of that name is not a look at the function', () => {
  assert.deepEqual(
    inFiles({ 'meter.worker-Ab12.js': 'const t=note.at;list.at(-1)' }),
    ['at'],
  )
})

test('what a worker loads is asked about as the worker is', () => {
  const files = {
    'read.worker-Ab12.js': 'import{a}from"./tab-Ab12.js";a()',
    'tab-Ab12.js': 'import("./deep-Ab12.js")',
    'deep-Ab12.js': 'list.at(-1)',
    'page-Ab12.js': 'list.at(-1);new Worker("/assets/read.worker-Ab12.js")',
  }
  assert.deepEqual([...bareFiles(new Map(Object.entries(files)))].sort(), [
    'deep-Ab12.js',
    'read.worker-Ab12.js',
    'tab-Ab12.js',
  ])
  assert.deepEqual(inFiles(files), ['at'])
  // The offline worker lists every file of the build, and runs none of them.
  files['sw.js'] = 'precache([{url:"assets/page-Ab12.js"}])'
  assert.deepEqual(inFiles(files), ['at'])
  files['read.worker-Ab12.js'] += `;${ADDITIONS}`
  assert.deepEqual(inFiles(files), [])
})

test('what a television is not asked to run is left out', () => {
  const code = 'class A{static{A.b=1}}'
  assert.deepEqual(inFiles({ 'vendor-three-Ab12.js': code }), [])
  assert.equal(inFiles({ 'three-Ab12.js': code }).length, 1)
})

test('each page with modules has to carry the additions', () => {
  const uses = (file) => `<script type="module" src="/assets/${file}"></script>`
  assert.deepEqual(
    pagesWithout(
      new Map([
        ['index.html', `<script data-older-browsers>1</script>${uses('a.js')}`],
        ['cast.html', uses('cast.js')],
        ['jam.html', uses('a.js')],
        ['404.html', '<p>Nothing here</p>'],
      ]),
      new Map([
        ['a.js', 'list.at(-1)'],
        ['cast.js', ADDITIONS],
      ]),
    ),
    ['jam.html'],
  )
})

/** Runs the check over a build with one chunk and one page. */
function checkBuild(code, head) {
  const dist = mkdtempSync(join(tmpdir(), 'oldest-browser-'))
  try {
    mkdirSync(join(dist, 'assets'))
    writeFileSync(join(dist, 'assets', 'index-Ab12Cd34.js'), code)
    writeFileSync(
      join(dist, 'index.html'),
      `${head}<script type="module" src="/assets/index-Ab12Cd34.js"></script>`,
    )
    return spawnSync(process.execPath, [SCRIPT, dist], { encoding: 'utf8' })
  } finally {
    rmSync(dist, { recursive: true, force: true })
  }
}

test('a build fails with the file, the function and its Chrome', () => {
  const head = '<script data-older-browsers>1</script>'
  const good = checkBuild('list.at(-1)', head)
  assert.equal(good.status, 0, good.stderr)
  const bad = checkBuild('const sorted=list.toSorted()', head)
  assert.equal(bad.status, 1)
  assert.match(bad.stderr, /index-Ab12Cd34\.js\n.*toSorted \(Chrome 110\)/)
  const bare = checkBuild('list.at(-1)', '')
  assert.equal(bare.status, 1)
  assert.match(bare.stderr, /index\.html\n.*older-browsers\.ts/)
})
