// ============================================================
// The checks on a bundle's third-party notices file
// ============================================================
//
// scripts/assert-bundle.mjs runs these over every bundle root it checks (the
// build's dist, and the Android copy cap sync left). The file is written by
// scripts/third-party-notices.mjs during the build; these read only what
// shipped: the file is there and parses, every entry opens a text or (for
// proprietary software) its terms, every MPL-2.0 entry links its source,
// every shipped file that an entry in third-party/entries.mjs covers has
// that entry, the app's own notice is whole (every part, the app's name,
// the AGPL version 3 or later, and its text in the list) and holds answers,
// not stand-ins, every CC BY song says what was changed in it, no
// JS file holds a text of the list, and every text keeps its
// words when the screen flows it (src/shell/settings/license-text.ts: a text
// that would not is drawn as stored, and this keeps that from happening
// unseen). Each check is { ok, label, fix }, the shape assert-bundle
// records.
//
// The last one keeps the list where the screen reads it: Licenses and
// credits fetches the file when it opens
// (src/shell/settings/licenses-list.ts), and the texts are about half a
// megabyte that no chunk should carry. A text counts as held when the whole
// of it is in a file, compared with every escape, space and non-ASCII letter
// taken out of both, so a JSON import, a `?raw` import and a template literal
// all count. A library's licence comment is a line or two of a text, not the
// whole of it; texts under MIN_PROBE characters are too short to tell from
// one and are left alone.

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { flowedText, sameWords } from '../src/shell/settings/license-text.ts'
import { ENTRIES } from '../third-party/entries.mjs'

const FILE = 'third-party-notices.json'

/** What a stand-in for an owner's answer looks like. */
const STAND_IN = /^\s*$|<[^>]*>|\{[^}]*\}|\bTODO\b|\bTBD\b|\bplaceholder\b/i

/** The parts of the app's own notice, each a string (third-party/entries.mjs APP_NOTICE). */
const APP_PARTS = ['name', 'holder', 'years', 'license', 'source', 'text']

/** The app's name, in the two words its documents use. */
const APP_NAME = 'Mercury Pitch'

/**
 * The app's license. The screen's GNU short notice says version 3 or any
 * later version (src/shell/settings/licenses-list.ts), so the notice must too.
 */
const APP_LICENSE = 'AGPL-3.0-or-later'

/** The shortest text, squashed, that the JS check looks for. */
const MIN_PROBE = 100

/**
 * A text with every JS escape, space and non-ASCII letter taken out, so the
 * same words compare equal however a chunk spelled them.
 *
 * @param {string} text
 */
function squash(text) {
  return text
    .replace(
      /\\+(?:u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|[nrtvfb])/g,
      '',
    )
    .replace(/\\+/g, '')
    .replace(/[^\x21-\x7e]/g, '')
}

/**
 * Every .js and .mjs file under a bundle root, by its path from the root.
 *
 * @param {string} root
 * @returns {string[]}
 */
function scripts(root, dir = '') {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap(
    (item) => {
      const path = dir === '' ? item.name : `${dir}/${item.name}`
      if (item.isDirectory()) return scripts(root, path)
      return /\.m?js$/.test(item.name) ? [path] : []
    },
  )
}

/**
 * @typedef {{ ok: boolean, label: string, fix: string }} Check
 */

/**
 * @param {string} root  a bundle root
 * @param {{ entries?: import('../third-party/entries.mjs').Entry[], synced?: boolean, flowed?: (text: string) => string }} [options]
 *   `flowed` is a test seam: the screen's flow otherwise.
 * @returns {Check[]}
 */
export function noticesChecks(
  root,
  { entries = ENTRIES, synced = false, flowed = flowedText } = {},
) {
  const path = join(root, FILE)
  /** @type {any} */
  let notices
  try {
    notices = JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    notices = undefined
  }
  if (!Array.isArray(notices?.entries)) {
    return [
      {
        ok: false,
        label: `${FILE} is in the bundle`,
        fix: `${path} is missing or not JSON. vite.config.ts writes it through thirdPartyNotices() (scripts/third-party-notices.mjs); rebuild with the native config${synced ? ', then cap sync' : ''}.`,
      },
    ]
  }

  /** @type {{ id: string, license?: string, openSource?: boolean, terms?: string, source?: string, texts?: string[] }[]} */
  const listed = notices.entries
  const texts = /** @type {Record<string, unknown>} */ (notices.texts ?? {})
  const https = (/** @type {unknown} */ url) =>
    typeof url === 'string' && url.startsWith('https://')

  const textless = listed
    .filter((entry) =>
      entry.openSource === false
        ? !https(entry.terms)
        : (entry.texts ?? []).length === 0 ||
          (entry.texts ?? []).some(
            (id) => typeof texts[id] !== 'string' || texts[id] === '',
          ),
    )
    .map((entry) => entry.id)

  const sourceless = listed
    .filter((entry) => entry.license === 'MPL-2.0' && !https(entry.source))
    .map((entry) => entry.id)

  const ids = new Set(listed.map((entry) => entry.id))
  const uncovered = entries
    .filter(
      (entry) =>
        (entry.when?.file ?? []).some((file) => existsSync(join(root, file))) &&
        !ids.has(entry.id),
    )
    .map((entry) => entry.id)

  const standIns = Object.entries(
    /** @type {Record<string, unknown>} */ (notices.app ?? {}),
  )
    .filter(([, value]) => typeof value !== 'string' || STAND_IN.test(value))
    .map(([key]) => key)

  const app = /** @type {Record<string, unknown>} */ (notices.app ?? {})
  const appText = typeof app.text === 'string' ? texts[app.text] : undefined
  const appMissing = [
    ...APP_PARTS.filter(
      (part) => typeof app[part] !== 'string' || app[part] === '',
    ),
    ...(app.name === APP_NAME ? [] : [`the name ${APP_NAME}`]),
    ...(app.license === APP_LICENSE ? [] : [`license ${APP_LICENSE}`]),
    ...(typeof appText === 'string' &&
    appText.includes('GNU AFFERO GENERAL PUBLIC LICENSE')
      ? []
      : ['the AGPL text in the list']),
  ]

  const unchanged =
    /** @type {{ id: string, group?: string, license?: string, changes?: unknown }[]} */ (
      listed
    )
      .filter(
        (entry) =>
          entry.group === 'songs' &&
          String(entry.license ?? '').startsWith('CC-BY') &&
          (typeof entry.changes !== 'string' || entry.changes.trim() === ''),
      )
      .map((entry) => entry.id)

  const probes = Object.entries(texts)
    .map(([id, text]) => [id, typeof text === 'string' ? squash(text) : ''])
    .filter(([, probe]) => probe.length >= MIN_PROBE)
  const held = scripts(root).flatMap((path) => {
    const code = squash(readFileSync(join(root, path), 'utf8'))
    const ids = probes.filter(([, probe]) => code.includes(probe))
    return ids.length === 0
      ? []
      : [`${path} (${ids.map(([id]) => id).join(', ')})`]
  })

  const reworded = Object.entries(texts)
    .filter(
      ([, text]) => typeof text === 'string' && !sameWords(flowed(text), text),
    )
    .map(([id]) => id)

  return [
    { ok: true, label: `${FILE} is in the bundle`, fix: '' },
    {
      ok: textless.length === 0,
      label: 'every notices entry opens a text or its terms',
      fix: `No text (or, for proprietary software, no https terms page) for ${textless.join(', ')}. Its texts in third-party/entries.mjs, or the package's license files, did not reach the list.`,
    },
    {
      ok: sourceless.length === 0,
      label: 'every MPL-2.0 entry links to its source',
      fix: `${sourceless.join(', ')} ${sourceless.length === 1 ? 'has' : 'have'} no https source link. MPL 2.0 section 3.2(a) asks that recipients learn where the source is; give the entry a source in third-party/entries.mjs.`,
    },
    {
      ok: uncovered.length === 0,
      label: 'every shipped file third-party/entries.mjs covers has its entry',
      fix: `The bundle ships a file named in the \`when.file\` of ${uncovered.join(', ')}, and the list leaves ${uncovered.length === 1 ? 'it' : 'them'} out. A stale list${synced ? ' that cap sync did not overwrite' : ''}, or a plugin that did not see the file: rebuild.`,
    },
    {
      ok: standIns.length === 0,
      label: "the app's own notice holds only answers",
      fix: `The app notice's ${standIns.join(', ')} ${standIns.length === 1 ? 'is' : 'are'} empty or a stand-in. A part the owner has not given stays out of APP_NOTICE in third-party/entries.mjs.`,
    },
    {
      ok: appMissing.length === 0,
      label: "the app's own notice is whole and opens the AGPL",
      fix: `The app's notice lacks ${[...new Set(appMissing)].join(', ')}. APP_NOTICE in third-party/entries.mjs gives every part, and its \`text\` (the repository's LICENSE) is stored with the list's texts by scripts/third-party-notices.mjs.`,
    },
    {
      ok: unchanged.length === 0,
      label: 'every CC BY song says what was changed',
      fix: `${unchanged.join(', ')} ${unchanged.length === 1 ? 'is a CC BY song with' : 'are CC BY songs with'} no note of what was changed. CC BY 4.0 section 3(a)(1)(B) asks that a change be indicated; give the song's slug a note in SONG_CHANGES (third-party/entries.mjs).`,
    },
    {
      ok: reworded.length === 0,
      label: 'every notices text keeps its words as the screen flows it',
      fix: `${reworded.join(', ')}: the flow in src/shell/settings/license-text.ts would change the words of ${reworded.length === 1 ? 'this text' : 'these texts'}, so the screen draws ${reworded.length === 1 ? 'it' : 'them'} as stored, with every line break. Fix the flow; flowLines must only put one space where a break and its spaces were.`,
    },
    {
      ok: held.length === 0,
      label: 'no JS file holds a notices text',
      fix: `${held.join('; ')} ${held.length === 1 ? 'holds' : 'hold'} the whole of a text from ${FILE}. Licenses and credits reads that file when it opens (src/shell/settings/licenses-list.ts); a chunk must not import the file or a text in it.`,
    },
  ]
}
