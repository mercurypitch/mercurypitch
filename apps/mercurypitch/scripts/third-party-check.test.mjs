// ============================================================
// The bundle's notices file, as scripts/assert-bundle.mjs checks it
// ============================================================

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { noticesChecks } from './third-party-check.mjs'

/** @type {string} */
let dist

/** @param {string} path @param {string} text */
function file(path, text) {
  mkdirSync(dirname(join(dist, path)), { recursive: true })
  writeFileSync(join(dist, path), text)
}

/** @param {Record<string, unknown>} notices */
const write = (notices) =>
  file('third-party-notices.json', JSON.stringify(notices))

const WHOLE = {
  version: 1,
  entries: [
    {
      id: 'npm:example@1.0.0',
      group: 'libraries',
      name: 'example',
      version: '1.0.0',
      license: 'MIT',
      texts: ['t1'],
    },
    {
      id: 'android:proprietary',
      group: 'other-software',
      name: 'A proprietary library',
      license: 'LicenseRef-Terms',
      openSource: false,
      terms: 'https://example.com/terms',
    },
  ],
  app: {
    name: 'Mercury Pitch',
    holder: 'Example Holder',
    years: '2026',
    license: 'AGPL-3.0-or-later',
    source: 'example.com/example/app',
    text: 't-agpl',
  },
  texts: {
    t1: 'MIT License\n',
    't-agpl':
      'GNU AFFERO GENERAL PUBLIC LICENSE\nVersion 3, 19 November 2007\n',
  },
}

/** @param {Parameters<typeof noticesChecks>[1]} [options] */
const failed = (options) =>
  noticesChecks(dist, { entries: [], ...options })
    .filter((check) => !check.ok)
    .map((check) => check.label)

beforeEach(() => {
  dist = mkdtempSync(join(tmpdir(), 'third-party-check-'))
})

afterEach(() => {
  rmSync(dist, { recursive: true, force: true })
})

describe('noticesChecks', () => {
  it('fails a bundle without the notices file', () => {
    expect(failed()).toEqual(['third-party-notices.json is in the bundle'])
  })

  it('passes a bundle whose notices are whole', () => {
    write(WHOLE)
    const checks = noticesChecks(dist, { entries: [] })
    expect(checks.length).toBeGreaterThan(1)
    expect(checks.filter((check) => !check.ok)).toEqual([])
  })

  it('fails an entry that has neither its text nor a terms page', () => {
    write({
      ...WHOLE,
      entries: [
        { ...WHOLE.entries[0], texts: ['missing'] },
        { ...WHOLE.entries[1], terms: undefined },
      ],
    })
    expect(failed()).toEqual(['every notices entry opens a text or its terms'])
  })

  it('fails an MPL-2.0 entry without a link to its source', () => {
    const mpl = { ...WHOLE.entries[0], license: 'MPL-2.0' }
    write({ ...WHOLE, entries: [mpl] })
    expect(failed()).toEqual(['every MPL-2.0 entry links to its source'])
    write({
      ...WHOLE,
      entries: [{ ...mpl, source: 'https://github.com/example/example' }],
    })
    expect(failed()).toEqual([])
  })

  it('fails a bundle that ships a file without the entry that covers it', () => {
    write(WHOLE)
    file('models/model.onnx', 'onnx')
    const entries = [
      {
        id: 'model:example',
        group: /** @type {const} */ ('models'),
        name: 'An example model',
        license: 'MIT',
        texts: [],
        when: { file: ['models/model.onnx'] },
        from: [],
      },
    ]
    expect(failed({ entries })).toEqual([
      'every shipped file third-party/entries.mjs covers has its entry',
    ])
    write({
      ...WHOLE,
      entries: [...WHOLE.entries, { ...WHOLE.entries[0], id: 'model:example' }],
    })
    expect(failed({ entries })).toEqual([])
  })

  it('fails a text whose words the screen would change in flowing it', () => {
    const wrapped = [
      'Permission is given to use, copy and change this example work, and to',
      'pass it on with this notice kept beside it, in source or compiled form.',
      '',
    ].join('\n')
    write({ ...WHOLE, texts: { ...WHOLE.texts, t1: wrapped } })
    expect(failed()).toEqual([])
    // A flow that drops a word, as a broken one would.
    const dropping = (/** @type {string} */ text) => text.replace(' work,', '')
    expect(failed({ flowed: dropping })).toEqual([
      'every notices text keeps its words as the screen flows it',
    ])
    expect(
      noticesChecks(dist, { entries: [], flowed: dropping }).find(
        (check) => !check.ok,
      )?.fix,
    ).toMatch(/^t1: /)
  })

  it("fails a part of the app's notice that stands in for an answer", () => {
    write({ ...WHOLE, app: { ...WHOLE.app, holder: '<owner>' } })
    expect(failed()).toEqual(["the app's own notice holds only answers"])
    write({ ...WHOLE, app: { ...WHOLE.app, source: 'TODO' } })
    expect(failed()).toEqual(["the app's own notice holds only answers"])
    write(WHOLE)
    expect(failed()).toEqual([])
  })

  it("fails an app's notice that lacks a part, or a license version 3 or later", () => {
    const { years: _years, ...yearless } = WHOLE.app
    write({ ...WHOLE, app: yearless })
    expect(failed()).toEqual([
      "the app's own notice is whole and opens the AGPL",
    ])
    write({ ...WHOLE, app: undefined })
    expect(failed()).toEqual([
      "the app's own notice is whole and opens the AGPL",
    ])
    write({ ...WHOLE, app: { ...WHOLE.app, license: 'GPL-3.0-or-later' } })
    expect(failed()).toEqual([
      "the app's own notice is whole and opens the AGPL",
    ])
  })

  it("fails an app's notice under any name but the app's two words", () => {
    write({ ...WHOLE, app: { ...WHOLE.app, name: 'MercuryPitch' } })
    expect(failed()).toEqual([
      "the app's own notice is whole and opens the AGPL",
    ])
  })

  it('fails a CC BY song that does not say what was changed', () => {
    const song = {
      id: 'song:1',
      group: 'songs',
      name: 'An Example Song',
      by: 'An Example Artist',
      license: 'CC-BY-4.0',
      licenseName: 'CC BY 4.0',
      texts: ['t1'],
    }
    write({ ...WHOLE, entries: [...WHOLE.entries, song] })
    expect(failed()).toEqual(['every CC BY song says what was changed'])
    write({
      ...WHOLE,
      entries: [...WHOLE.entries, { ...song, changes: 'Split in two.' }],
    })
    expect(failed()).toEqual([])
  })

  it("fails an app's notice whose license text is not in the list", () => {
    write({ ...WHOLE, app: { ...WHOLE.app, text: 't-missing' } })
    expect(failed()).toEqual([
      "the app's own notice is whole and opens the AGPL",
    ])
    write({ ...WHOLE, app: { ...WHOLE.app, text: 't1' } })
    expect(failed()).toEqual([
      "the app's own notice is whole and opens the AGPL",
    ])
  })

  describe('the texts stay out of the JS', () => {
    const LONG = [
      'Example License',
      '',
      'Copyright (c) 2026 An Example Author',
      '',
      'Permission is given to use, copy and change this example, "as is",',
      'and to pass it on with this notice kept beside it: © the author.',
    ].join('\n')
    const LISTED = {
      ...WHOLE,
      texts: { ...WHOLE.texts, t1: LONG },
    }

    it('passes JS that carries a short licence comment, not a whole text', () => {
      write(LISTED)
      file(
        'assets/index-a1.js',
        '/*! Copyright (c) 2026 An Example Author */console.log(1)',
      )
      file('ort/ort-wasm.mjs', 'export const x=1')
      expect(failed()).toEqual([])
    })

    it('fails a chunk that imported the list itself', () => {
      write(LISTED)
      file(
        'assets/licenses-b2.js',
        `const n=JSON.parse(${JSON.stringify(JSON.stringify(LISTED))});export{n}`,
      )
      expect(failed()).toEqual(['no JS file holds a notices text'])
    })

    it('fails a chunk that imported one text, in any of its spellings', () => {
      for (const spelled of [
        // a ?raw import, minified to a template literal
        `const t=\`${LONG}\``,
        // an object literal with escaped newlines and quotes
        `const t=${JSON.stringify(LONG)}`,
        // and with every non-ASCII letter escaped
        `const t=${JSON.stringify(LONG).replace('©', '\\u00a9')}`,
      ]) {
        write(LISTED)
        file('assets/text-c3.js', spelled)
        expect(failed()).toEqual(['no JS file holds a notices text'])
      }
    })

    it('leaves a text too short to tell from a comment alone', () => {
      write(WHOLE)
      file('assets/index-d4.js', '/* MIT License */')
      expect(failed()).toEqual([])
    })
  })
})
