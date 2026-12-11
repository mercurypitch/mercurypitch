// Cloud's words, for the CLOUD OFF check in assert-bundle.mjs.
//
// A build without Cloud (KARAOKE_IMPORT off) says none of these words in any
// string it carries: Cloud's name, its offer and padlock, and the words that
// point a singer at the import. The list came from a sweep of a Cloud-off
// bundle's strings by meaning (11 Dec 2026); a new Cloud string almost
// always holds one of them. CLOUD_WORDS_ALLOWED names the strings that hold
// a word and are not about Cloud, or never show in a native build, each with
// its reason. Both lists change only in a diff someone reviews.

import { parseAst } from 'vite'

export const CLOUD_WORDS = [
  /\bCloud\b/u,
  /\bPremium\b/u,
  /\bSubscribe\b/u,
  /\bsubscriptions?\b/iu,
  /\brestore purchases?\b/iu,
  /\bRevenueCat\b/iu,
  /\bfree (?:runs?|warm-up)\b/iu,
  /\bsongs? left\b/iu,
  /\buses? (?:a|no) songs?\b/iu,
  // A song again from the server: the import queue's, and the results'.
  /\bSeparate again\b/u,
  /\bseparation server\b/iu,
  // A song, not a MIDI or Guitar Pro file: those imports are not Cloud's.
  /\bimport (?:a |your (?:own )?)?songs?\b|\bimport one\b/iu,
  /\bsongs you import\b/iu,
  /\bsplit (?:a|your) songs?\b/iu,
  /\bseparate (?:a|your) songs?\b/iu,
  /\b(?:your|my) own songs\b|\bsongs of your own\b/iu,
  /\bfrom Files\b/u,
  /\bOur servers\b/u,
  /(?:€|£|\$)\s?\d+[.,]\d\d\b|\b\d+[.,]\d\d\s?(?:€|£)/u,
]

const SEPARATION =
  "the web's separation (UvrPanel.tsx and its kin), which a native build never starts: the studio's header and Upload view are behind !IS_NATIVE_BUILD, and a song chosen in the studio goes to the room"
const WALKTHROUGH =
  "the web's walkthrough (walkthrough-content-extended.ts), whose control App.tsx draws behind !IS_NATIVE_BUILD"
const WHATS_NEW =
  "What's New (whats-new-content.tsx), which a native build never shows (use-whats-new.ts)"
const ADMIN =
  "the admin console's supporter perks (AdminContentStudio), which only the web's #/admin address opens"
const FIELD_BOOK =
  "Merc's Field Book reads the songs on the phone, the three examples included (fieldBookSessions, wild-store.ts): it does not point at the import"

/**
 * Each entry is a part of a string, taken out wherever it appears, or a
 * regular expression for a whole string too short to name by a part.
 */
export const CLOUD_WORDS_ALLOWED = [
  ['Cloud processing hit an unexpected error', SEPARATION],
  ['or switch to Cloud Server mode', SEPARATION],
  ['Cloud GPU upload limit', SEPARATION],
  ['Processing: Cloud GPU, studio quality', SEPARATION],
  [
    /^Cloud GPU$/u,
    "the processing view's mode (UvrProcessControl.tsx), which only a separation opens: " +
      SEPARATION,
  ],
  [
    /^Separate again$/u,
    "the processing view's button for a song the server separated (UvrProcessControl.tsx), which only a separation opens: " +
      SEPARATION,
  ],
  [
    'stems on the separation server',
    "the results view's band split (UvrResultViewer.tsx): " + SEPARATION,
  ],
  [
    'Credits pay for separating songs on the Cloud GPU',
    "the web Settings tab's tour (PAGE_TOURS, app-store.ts): no native bundle carries the web Settings panel (the SETTINGS check)",
  ],
  ['Split a song into stems, then sing along', WALKTHROUGH],
  ['## Separate a song', WALKTHROUGH],
  ['Separate a song or two first', WHATS_NEW],
  ['Ear drills on your own songs', WHATS_NEW],
  [
    'Sing into the mic above, or separate a song in',
    "the web's Analysis tab (TakePicker.tsx), which the native rail, alley and More sheet never open",
  ],
  ['Premium perks', ADMIN],
  ['Premium Perks', ADMIN],
  ['Premium Jam background', ADMIN],
  [
    'Premium backgrounds',
    "the Jam room's backgrounds for supporters (background-catalog-store.ts), the web's perk: no native build opens the Jam room",
  ],
  ['Your own songs, read for the notes your voice lands on.', FIELD_BOOK],
  ['A drill on one of your own songs.', FIELD_BOOK],
  [
    'First note forgets what it found in your own songs',
    'the Developer screen, in test builds only (FirstNoteReadPanel.tsx)',
  ],
]

/**
 * Every string a chunk carries: its string literals and the text parts of
 * its template literals, read from the syntax tree, so a word in a name, a
 * comment or a regular expression is not a word the app says.
 *
 * @param {string} code
 * @returns {string[]}
 */
export function bundleLiterals(code) {
  const out = []
  const stack = [parseAst(code)]
  while (stack.length > 0) {
    const node = stack.pop()
    if (Array.isArray(node)) {
      for (let i = node.length - 1; i >= 0; i -= 1) stack.push(node[i])
      continue
    }
    if (node === null || typeof node !== 'object') continue
    if (node.type === 'Literal' && typeof node.value === 'string') {
      out.push(node.value)
    } else if (node.type === 'TemplateElement') {
      out.push(node.value.cooked ?? node.value.raw)
    }
    for (const key of Object.keys(node).reverse()) {
      if (key !== 'type') stack.push(node[key])
    }
  }
  return out
}

/** A string short enough to read in a log, around the word it says. */
function aroundWord(left, at) {
  if (left.length <= 140) return left
  const start = Math.max(0, at - 60)
  return `${start > 0 ? '…' : ''}${left.slice(start, at + 80)}…`
}

/**
 * The strings of `literals` that say a word of Cloud once their allowed
 * parts are out, each as `file: "string"`, and how many strings were read.
 * Taking the allowed part out, not the whole string, means a string that
 * also says something new still fails.
 *
 * @param {Iterable<{ file: string, literal: string }>} literals
 * @param {[string | RegExp, string][]} [allowed]
 * @returns {{ said: string[], read: number }}
 */
export function cloudWordsIn(literals, allowed = CLOUD_WORDS_ALLOWED) {
  const said = new Set()
  let read = 0
  for (const { file, literal } of literals) {
    read += 1
    let left = literal
    for (const [part] of allowed) {
      left =
        typeof part === 'string'
          ? left.split(part).join(' ')
          : left.replace(part, ' ')
    }
    for (const word of CLOUD_WORDS) {
      const match = word.exec(left)
      if (match === null) continue
      said.add(`${file}: ${JSON.stringify(aroundWord(left, match.index))}`)
      break
    }
  }
  return { said: [...said], read }
}
