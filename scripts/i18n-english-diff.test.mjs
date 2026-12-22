// The English diff reads the English a person is shown on both sides of a
// change, and fails a move that changed a static string.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { compareEnglish, englishOf, isEnglishMessages, main, normalize, readsAsCopy, readsEnglish, } from './i18n-english-diff.mjs'

const SCRIPT = fileURLToPath(
  new URL('./i18n-english-diff.mjs', import.meta.url),
)

/** Each string a file says, as `[text, built with values]`. */
const said = (file, source) =>
  englishOf(file, source).strings.map(({ text, dynamic }) => [text, dynamic])

// A card before its copy moved, after, and its messages.
const CARD_BEFORE = `export function Card(props: { count: number }) {
  return (
    <section>
      <h2>Your library</h2>
      <p>You have {props.count} songs left</p>
      <button aria-label="Close the card">Close</button>
      <button>Close</button>
    </section>
  )
}
`
const CARD_AFTER = `import { LIBRARY } from './library.messages'

export function Card(props: { count: number }) {
  return (
    <section>
      <h2>{LIBRARY.title}</h2>
      <p>{LIBRARY.left({ count: props.count })}</p>
      <button aria-label={LIBRARY.closeCard}>{LIBRARY.close}</button>
      <button>{LIBRARY.close}</button>
    </section>
  )
}
`
const messages = ({
  closeCard = 'Close the card',
  left = "'You have {count} songs left'",
} = {}) => `import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  title: 'Your library',
  left: ${left},
  closeCard: '${closeCard}',
  close: 'Close',
} as const

export const LIBRARY = /* @__PURE__ */ defineCopy('i18n:library', EN)
`

test('compares strings with one space for white space and {} for every slot', () => {
  assert.deepEqual(
    [
      normalize('  You  have\n {count}  songs '),
      normalize('{ n } songs, { name }'),
      normalize('Tap {} to sing'),
    ],
    ['You have {} songs', '{} songs, {}', 'Tap {} to sing'],
  )
})

test('reads words a person is shown as copy, and keys, classes and code as not', () => {
  const copy = [
    'Save',
    'Delete account',
    'On course to move up to {}',
    'Español',
    'OK',
  ]
  const code = [
    'mp:cloud-offer',
    'card mp-card__title',
    'https://example.com/a',
    'songsLeft',
    'ICON_NAME',
    'pitch-trail.ts',
    '{} days',
    '12:30',
  ]

  assert.deepEqual(copy.filter(readsAsCopy), copy)
  assert.deepEqual(code.filter(readsAsCopy), [])
})

test('reads a component: each JSX line whole, its shown attributes, templates and concatenations', () => {
  const source = `import { thing } from './thing'

export function Card(props: { count: number; name: string }) {
  console.log('Card rendered')
  const label = 'Your songs ' + props.count + ' left'
  if (props.name === 'Merc Pitch') return null
  return (
    <section class="card mp-card" aria-label="Song card" data-testid="song-card">
      <h2>Your library</h2>
      <p>
        You have {props.count} songs
        left this week
      </p>
      <p>Tap <strong>Start</strong> to sing</p>
      <Button label="Sing now" icon="mic" />
      <span title={\`Sing with \${props.name} now\`}>{label}</span>
    </section>
  )
}
`
  const english = englishOf('src/features/library/Card.tsx', source)

  assert.deepEqual(said('src/features/library/Card.tsx', source), [
    ['Your songs {} left', true],
    ['Song card', false],
    ['Your library', false],
    ['You have {} songs left this week', true],
    ['Tap {} to sing', true],
    ['Start', false],
    ['Sing now', false],
    ['Sing with {} now', true],
  ])
  // Every piece is in the pool the other side is checked against.
  for (const piece of [
    'Tap',
    'to sing',
    'You have',
    'Merc Pitch',
    'card mp-card',
  ])
    assert.equal(english.pool.has(piece), true, piece)
  assert.equal(english.strings[2].line, 9)
})

test('reads JSX text and a JSX attribute as they are shown, their entities decoded', () => {
  const source = `export function Note() {
  return (
    <p title="Rock &amp; roll">
      Enter your email and we&apos;ll send a link.{' '}
      Hold&nbsp;it &#8230; or &#x2192; on, &unknown; stays.
    </p>
  )
}
`
  assert.deepEqual(said('src/features/library/Note.tsx', source), [
    ['Rock & roll', false],
    [
      "Enter your email and we'll send a link.{}Hold it \u2026 or \u2192 on, &unknown; stays.",
      true,
    ],
  ])
  // The message that replaces the line compares with it as the page shows it.
  const { pool } = englishOf('src/features/library/Note.tsx', source)
  assert.equal(pool.has("Enter your email and we'll send a link."), true)
})

test("reads a messages module's English: each leaf, each plural form, each function's strings", () => {
  const source = `import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  title: 'Your library',
  left: 'You have {count} songs left this week',
  days: plural({ one: '{n} day', other: '{n} days' }),
  who: select({ merc: 'Merc sings', other: 'You sing' }),
  card: { open: 'Open', close: 'Close the card' },
  line: (name: string) => \`Sing with \${name} now\`,
} as const

export const LIBRARY = /* @__PURE__ */ defineCopy('i18n:library', EN)
`

  assert.deepEqual(said('src/features/library/library.messages.ts', source), [
    ['Your library', false],
    ['You have {} songs left this week', true],
    ['{} day', true],
    ['{} days', true],
    ['Merc sings', false],
    ['You sing', false],
    ['Open', false],
    ['Close the card', false],
    ['Sing with {} now', true],
  ])
})

test('reads the English of app sources, and not tests, fixtures, types or catalogs', () => {
  const read = [
    'src/features/library/Card.tsx',
    'apps/mercurypitch/src/shell/duration-words.ts',
    'src/features/library/library.messages.ts',
    'src/features/karaoke-room/cloud-offer.cloud.messages.ts',
  ]
  const skipped = [
    'src/features/library/Card.test.tsx',
    'src/e2e/library.spec.ts',
    'src/tests/setup.ts',
    'src/lib/i18n/testing.ts',
    'apps/mercurypitch/src/test-setup.ts',
    'src/types/env.d.ts',
    'src/features/library/library.messages.es.ts',
    'scripts/bundle.mjs',
  ]

  assert.deepEqual(read.filter(readsEnglish), read)
  assert.deepEqual(skipped.filter(readsEnglish), [])
  assert.deepEqual(read.filter(isEnglishMessages), [
    'src/features/library/library.messages.ts',
    'src/features/karaoke-room/cloud-offer.cloud.messages.ts',
  ])
})

/** One side, from files given as `{ path: source }`. */
const side = (files) => {
  const strings = []
  const held = new Set()
  for (const [path, source] of Object.entries(files)) {
    const english = englishOf(path, source)
    strings.push(...english.strings)
    for (const text of english.pool) held.add(text)
  }
  return { strings, held, pool: new Set(held) }
}

test('passes a move that keeps the English, and lists a message read in two places as one string', () => {
  const diff = compareEnglish(
    side({ 'src/Card.tsx': CARD_BEFORE }),
    side({ 'src/Card.tsx': CARD_AFTER, 'src/library.messages.ts': messages() }),
  )

  assert.deepEqual(
    {
      static: diff.static,
      dynamic: diff.dynamic,
      recounted: diff.recounted,
      same: diff.same,
    },
    {
      static: { removed: [], added: [] },
      dynamic: { removed: [], added: [] },
      recounted: [{ text: 'Close', base: 2, head: 1 }],
      same: 3,
    },
  )
})

test('fails a move that changed a static string, naming it on both sides', () => {
  const diff = compareEnglish(
    side({ 'src/Card.tsx': CARD_BEFORE }),
    side({
      'src/Card.tsx': CARD_AFTER,
      'src/library.messages.ts': messages({ closeCard: 'Close this card' }),
    }),
  )

  assert.deepEqual(diff.static, {
    removed: [
      { text: 'Close the card', dynamic: false, file: 'src/Card.tsx', line: 6 },
    ],
    added: [
      {
        text: 'Close this card',
        dynamic: false,
        file: 'src/library.messages.ts',
        line: 6,
      },
    ],
  })
})

test('lists a string built with values that differs, and passes', () => {
  const diff = compareEnglish(
    side({ 'src/Card.tsx': CARD_BEFORE }),
    side({
      'src/Card.tsx': CARD_AFTER,
      'src/library.messages.ts': messages({
        left: "plural({ one: 'You have {n} song left', other: 'You have {n} songs left' })",
      }),
    }),
  )

  assert.deepEqual(diff.static, { removed: [], added: [] })
  assert.deepEqual(
    diff.dynamic.added.map(({ text }) => text),
    ['You have {} song left'],
  )
  assert.deepEqual(diff.dynamic.removed, [])
})

/** A messages module of one key, `line`, set to `message`. */
const oneMessage = (
  message,
) => `import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = { line: ${message} } as const

export const PROMISE = /* @__PURE__ */ defineCopy('i18n:promise', EN)
`

const PROMISE_BEFORE = `export function promise(noun: string): string {
  return \`Your voice stays on this \${noun}.\`
}
`
const PROMISE_AFTER = `import { PROMISE } from './promise.messages'

export function promise(noun: 'phone' | 'iPad'): string {
  return PROMISE.line(noun)
}
`

test("lists the cases of a select that took a template's place, with the template, and passes", () => {
  const diff = compareEnglish(
    side({ 'src/promise.ts': PROMISE_BEFORE }),
    side({
      'src/promise.ts': PROMISE_AFTER,
      'src/promise.messages.ts': oneMessage(
        "select({ phone: 'Your voice stays on this phone.', iPad: 'Your voice stays on this iPad.' })",
      ),
    }),
  )

  assert.deepEqual(diff.static, { removed: [], added: [] })
  assert.deepEqual(diff.built.removed, [])
  assert.deepEqual(
    diff.built.added.map(({ text, template }) => [text, template]),
    [
      ['Your voice stays on this phone.', 'Your voice stays on this {}.'],
      ['Your voice stays on this iPad.', 'Your voice stays on this {}.'],
    ],
  )
  assert.deepEqual(
    diff.dynamic.removed.map(({ text }) => text),
    ['Your voice stays on this {}.'],
  )
})

test("lists a static line a count's form took over, and a fragment a whole sentence took in", () => {
  const before = `const ONE = 'starts with no clear note: the voice slides into it.'
const MORE = 'start with no clear note: the voice slides into it.'

export function ready(n: number): string {
  return n === 1 ? '1 song ready' : \`\${n} songs ready\`
}

export function unsteady(n: number): string {
  return \`\${n} \${n === 1 ? ONE : MORE}\`
}
`
  const after = `import { SONGS } from './songs.messages'

export const ready = (n: number): string => SONGS.ready(n)
export const unsteady = (n: number): string => SONGS.unsteady(n)
`
  const english = `import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  ready: plural({ one: '{n} song ready', other: '{n} songs ready' }),
  unsteady: plural({
    one: '{n} starts with no clear note: the voice slides into it.',
    other: '{n} start with no clear note: the voice slides into it.',
  }),
} as const

export const SONGS = /* @__PURE__ */ defineCopy('i18n:songs', EN)
`
  const diff = compareEnglish(
    side({ 'src/songs.ts': before }),
    side({ 'src/songs.ts': after, 'src/songs.messages.ts': english }),
  )

  assert.deepEqual(diff.static, { removed: [], added: [] })
  assert.deepEqual(
    diff.built.removed.map(({ text, template }) => [text, template]),
    [
      [
        'starts with no clear note: the voice slides into it.',
        '{} starts with no clear note: the voice slides into it.',
      ],
      [
        'start with no clear note: the voice slides into it.',
        '{} start with no clear note: the voice slides into it.',
      ],
      ['1 song ready', '{} song ready'],
    ],
  )
})

// A note and its small print, before their copy moved: each one JSX line
// around elements.
const NOTE_BEFORE = `export const Fine = () => (
  <p>
    New here? It sets up your account as you sign in. By continuing you
    accept the{' '}<a href="/terms">Terms</a>.
  </p>
)

export const Offline = (props: { here: string }) => (
  <p>
    <strong>No connection.</strong> Check the connection and try again. You
    are still practicing on {props.here}.
  </p>
)
`
const NOTE_AFTER = `import { NOTE } from './note.messages'

export const Fine = () => (
  <p>
    {NOTE.newHere} {NOTE.accept}
  </p>
)

export const Offline = (props: { noun: 'phone' | 'iPad' }) => (
  <p>
    <strong>{NOTE.title}</strong> {NOTE.body(props.noun)}
  </p>
)
`
const noteMessages = ({
  newHere = 'New here? It sets up your account as you sign in.',
  phone = 'Check the connection and try again. You are still practicing on this phone.',
} = {}) => `import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  newHere: '${newHere}',
  accept: 'By continuing you accept the {terms}.',
  terms: 'Terms',
  title: 'No connection.',
  body: select({
    phone: '${phone}',
    iPad: 'Check the connection and try again. You are still practicing on this iPad.',
  }),
} as const

export const NOTE = /* @__PURE__ */ defineCopy('i18n:note', EN)
`

test('lists the words a line drew beside an element, and sentences a line held whole, and passes', () => {
  const diff = compareEnglish(
    side({ 'src/Note.tsx': NOTE_BEFORE }),
    side({
      'src/Note.tsx': NOTE_AFTER,
      'src/note.messages.ts': noteMessages(),
    }),
  )

  assert.deepEqual(diff.static, { removed: [], added: [] })
  assert.deepEqual(
    diff.built.added.map(({ text, template }) => [text, template]),
    [
      [
        'New here? It sets up your account as you sign in.',
        'New here? It sets up your account as you sign in. By continuing you accept the{}{}.',
      ],
      [
        'Check the connection and try again. You are still practicing on this phone.',
        '{} Check the connection and try again. You are still practicing on {}.',
      ],
      [
        'Check the connection and try again. You are still practicing on this iPad.',
        '{} Check the connection and try again. You are still practicing on {}.',
      ],
    ],
  )
})

test('still fails a sentence that changed as its line split, or beside an element', () => {
  const diff = compareEnglish(
    side({ 'src/Note.tsx': NOTE_BEFORE }),
    side({
      'src/Note.tsx': NOTE_AFTER,
      'src/note.messages.ts': noteMessages({
        newHere: 'New here? It sets up an account as you sign in.',
        phone:
          'Check your connection and try again. You are still practicing on this phone.',
      }),
    }),
  )

  assert.deepEqual(
    diff.static.added.map(({ text }) => text),
    [
      'New here? It sets up an account as you sign in.',
      'Check your connection and try again. You are still practicing on this phone.',
    ],
  )
})

test('takes no part of a sentence for a sentence a line held whole', () => {
  const diff = compareEnglish(
    side({ 'src/Note.tsx': NOTE_BEFORE }),
    side({
      'src/Note.tsx': NOTE_AFTER,
      'src/note.messages.ts': noteMessages({
        newHere: 'sets up your account as you sign in.',
      }),
    }),
  )

  assert.deepEqual(
    diff.static.added.map(({ text }) => text),
    ['sets up your account as you sign in.'],
  )
})

test('still fails a static string no template of the other side builds with a few words', () => {
  const diff = compareEnglish(
    side({
      'src/clean.ts':
        'export const clean = (count: string) => `All ${count}. Clean.`\n',
    }),
    side({
      'src/clean.ts': 'export const clean = () => CLEAN.line\n',
      'src/clean.messages.ts': oneMessage(
        "select({ ten: 'All ten. Clean.', many: 'All of the notes you sang. Clean.' })",
      ),
    }),
  )

  assert.deepEqual(
    diff.built.added.map(({ text }) => text),
    ['All ten. Clean.'],
  )
  assert.deepEqual(
    diff.static.added.map(({ text }) => text),
    ['All of the notes you sang. Clean.'],
  )
})

test('builds nothing from a template with no word of its own, or a short phrase beside a slot', () => {
  const diff = compareEnglish(
    side({
      'src/a.tsx':
        'export const A = (p: { from: string; to: string }) => <p>{`${p.from} to ${p.to}`}</p>\n',
      'src/b.tsx': 'export const B = () => <p>Your turn</p>\n',
    }),
    side({
      'src/a.tsx': 'export const A = () => <p>Back to top</p>\n',
      'src/b.tsx':
        'export const B = (p: { n: number }) => <p>{`Your turn: ${p.n}`}</p>\n',
    }),
  )

  assert.deepEqual(
    diff.static.removed.map(({ text }) => text),
    ['Your turn'],
  )
  assert.deepEqual(
    diff.static.added.map(({ text }) => text),
    ['Back to top'],
  )
  assert.deepEqual(diff.built, { removed: [], added: [] })
})

test('lists a phrase of a word or two that a string of the other side holds whole, and passes', () => {
  const leapBefore = `export function leapName(up: boolean, size: string): string {
  return \`\${up ? 'Up' : 'Down'} a \${size}\`
}
`
  const leapAfter = `import { PROMISE } from './promise.messages'

export function leapName(up: boolean, size: string): string {
  return PROMISE.line(up ? 'up' : 'down', { size })
}
`
  const taskBefore = `export const task = (below: boolean): string =>
  below ? 'A third below' : 'A third above'
export const said = (below: boolean): string =>
  \`Sing \${task(below).toLowerCase()} his line.\`
export const LANDED = ['Every note a third below.', 'Every note a third above.']
`
  const taskAfter = `export const TASK = { below: 'A third below', above: 'A third above' }
export const IN_LINE = { below: 'a third below', above: 'a third above' }
export const LANDED = ['Every note a third below.', 'Every note a third above.']
`
  const diff = compareEnglish(
    side({ 'src/leap.ts': leapBefore, 'src/task.ts': taskBefore }),
    side({
      'src/leap.ts': leapAfter,
      'src/task.ts': taskAfter,
      'src/promise.messages.ts': oneMessage(
        "select({ up: 'Up a {size}', down: 'Down a {size}' })",
      ),
    }),
  )

  assert.deepEqual(diff.static, { removed: [], added: [] })
  assert.deepEqual(
    diff.built.removed.map(({ text, template }) => [text, template]),
    [
      ['Up', 'Up a {}'],
      ['Down', 'Down a {}'],
    ],
  )
  assert.deepEqual(
    diff.built.added.map(({ text, template }) => [text, template]),
    [
      ['a third below', 'Every note a third below.'],
      ['a third above', 'Every note a third above.'],
    ],
  )
})

test('still fails a phrase of three words held whole, or a phrase a message holds beside a slot', () => {
  const diff = compareEnglish(
    side({
      'src/a.tsx':
        "export const A = (p: { note: boolean }) => <p>{p.note ? 'the note sung' : ''}</p>\n",
      'src/b.tsx': 'export const B = () => <p>Your turn</p>\n',
    }),
    side({
      'src/a.tsx': 'export const A = () => <p>Tap the note sung twice.</p>\n',
      'src/b.tsx': `import { PROMISE } from './promise.messages'

export const B = (p: { n: number }) => <p>{PROMISE.line({ n: p.n })}</p>
`,
      'src/promise.messages.ts': oneMessage("'Your turn: {n}'"),
    }),
  )

  assert.deepEqual(
    diff.static.removed.map(({ text }) => text),
    ['the note sung', 'Your turn'],
  )
  assert.deepEqual(diff.built.removed, [])
})

/** The static strings that fail, those only at the fork first. */
const failing = (diff) =>
  [diff.static.removed, diff.static.added].map((strings) =>
    strings.map(({ text }) => text),
  )
/** What passes with what of the other side says it, those only at the fork first. */
const passing = (diff) =>
  [diff.built.removed, diff.built.added].map((strings) =>
    strings.map(({ text, template }) => [text, template]),
  )

/** A move that made one whole sentence of a template and its fallback. */
const completedWith = (sentence) =>
  compareEnglish(
    side({
      'src/completed.ts': `export const completed = (name: string | null, place: string): string =>
  \`You completed \${name ?? 'your latest practice'} in \${place}.\`
`,
    }),
    side({
      'src/completed.messages.ts': oneMessage(
        `select({ named: 'You completed {name} in {place}.', latest: '${sentence}' })`,
      ),
    }),
  )

test('lists a sentence a template makes with a phrase of its own files, and the phrase, and passes', () => {
  const whole = 'You completed your latest practice in the Studio.'
  const diff = completedWith(whole)

  assert.deepEqual(failing(diff), [[], []])
  assert.deepEqual(passing(diff), [
    [['your latest practice', whole]],
    [[whole, 'You completed {} in {}.']],
  ])
})

test('takes the template of such a sentence from its file, copy or not', () => {
  const diff = compareEnglish(
    side({
      'src/mapped.ts':
        "export const mapped = (date: string | null) => `Mapped ${date ?? 'on an unknown date'}`\n",
    }),
    side({
      'src/mapped.messages.ts': oneMessage("'Mapped on an unknown date'"),
    }),
  )

  assert.deepEqual(failing(diff), [[], []])
  assert.deepEqual(passing(diff), [
    [['on an unknown date', 'Mapped on an unknown date']],
    [['Mapped on an unknown date', 'Mapped {}']],
  ])
})

test('still fails a sentence that is not the template and the phrase to the letter', () => {
  for (const sentence of [
    // The phrase changed.
    'You completed your last practice in the Studio.',
    // The template's words did.
    'You finished your latest practice in the Studio.',
    // The other slot holds more than two words.
    'You completed your latest practice in the room by the sea.',
  ])
    assert.deepEqual(failing(completedWith(sentence)), [
      ['your latest practice'],
      [sentence],
    ])
})

test('still fails a sentence whose template is only in a message the change left alone', () => {
  const fork = side({
    'src/latest.ts': "export const LATEST = 'your latest practice'\n",
  })
  fork.pool.add('You completed {}.')
  const diff = compareEnglish(
    fork,
    side({
      'src/latest.messages.ts': oneMessage(
        "'You completed your latest practice.'",
      ),
    }),
  )

  assert.deepEqual(failing(diff), [
    ['your latest practice'],
    ['You completed your latest practice.'],
  ])
})

test('reads a noun handed to a plural helper after its count as the forms it draws', () => {
  const forms = (helper) =>
    said(
      'src/line.ts',
      `${helper}
export const line = (n: number): string =>
  [plural(n, 'active week'), plural(n, 'word end', 'word endings')].join(', ')
`,
    )

  // The helper adds the s, in a template of its own or as a string, and a
  // call's third string is the other form as it is.
  for (const helper of [
    'const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`',
    "function plural(n: number, one: string) { return `${n} ${one}${n === 1 ? '' : 's'}` }",
  ])
    assert.deepEqual(forms(helper), [
      ['{} active week', true],
      ['{} active weeks', true],
      ['{} word end', true],
      ['{} word endings', true],
    ])
  // A helper that adds no s, or one of another file: the noun as given.
  for (const helper of [
    'const plural = (n: number, one: string) => `${n} ${one}`',
    "import { plural } from './count'",
  ])
    assert.deepEqual(forms(helper), [
      ['{} active week', true],
      ['{} word end', true],
      ['{} word endings', true],
    ])
})

test("reads the language layer's plural, and a call with no string after its count, as before", () => {
  assert.deepEqual(
    said(
      'src/forms.ts',
      `import { plural } from '@/lib/i18n/copy'

const FORMS = plural({ one: 'One more week', other: 'Many more weeks' })
const nouns = (n: number, long: boolean) =>
  plural(n, long ? 'active week' : 'busy week')
`,
    ),
    [
      ['One more week', false],
      ['Many more weeks', false],
      ['active week', false],
      ['busy week', false],
    ],
  )
})

test("passes a counted noun a message's forms say, and lists a form that differs", () => {
  const movedTo = (forms) =>
    compareEnglish(
      side({
        'src/weeks.ts': `const plural = (n: number, one: string): string =>
  \`\${n} \${one}\${n === 1 ? '' : 's'}\`
export const weeks = (n: number): string => plural(n, 'active week')
`,
      }),
      side({ 'src/weeks.messages.ts': oneMessage(`plural(${forms})`) }),
    )
  const same = movedTo("{ one: '{n} active week', other: '{n} active weeks' }")
  const wrong = movedTo("{ one: '{n} active week', other: '{n} active week' }")

  assert.deepEqual([same, wrong].map(failing), [
    [[], []],
    [[], []],
  ])
  assert.deepEqual(
    [same, wrong].map(({ dynamic }) => dynamic.removed.map(({ text }) => text)),
    [[], ['{} active weeks']],
  )
})

test('lists a one-word select case that is its own key, and passes', () => {
  const diff = compareEnglish(
    side({
      'src/tier.tsx':
        'export const Tier = (p: { tier: string }) => <span>{p.tier}</span>\n',
    }),
    side({
      'src/tier.messages.ts': oneMessage(
        "select({ gold: 'gold', silver: 'silver' })",
      ),
    }),
  )

  assert.deepEqual(failing(diff), [[], []])
  assert.deepEqual(passing(diff), [
    [],
    [
      ['gold', '{}'],
      ['silver', '{}'],
    ],
  ])
})

test('still fails a message like its key that is no such case, or one the head no longer has', () => {
  const tiers = (message) =>
    side({ 'src/tier.messages.ts': oneMessage(message) })
  const nothing = side({ 'src/tier.ts': 'export const TIERS = 4\n' })

  assert.deepEqual(
    [
      // Another case than its key.
      compareEnglish(nothing, tiers("select({ gold: 'Gold' })")),
      // More than a word.
      compareEnglish(nothing, tiers("select({ 'solid gold': 'solid gold' })")),
      // A key of the messages, not a select's case.
      compareEnglish(nothing, tiers("'line'")),
      // A case only the fork has.
      compareEnglish(
        tiers("select({ gold: 'gold', silver: 'silver' })"),
        tiers("select({ gold: 'gold' })"),
      ),
    ].map(failing),
    [
      [[], ['Gold']],
      [[], ['solid gold']],
      [[], ['line']],
      [['silver'], []],
    ],
  )
})

// ------------------------------------------------------------
// The command, on a repository of its own
// ------------------------------------------------------------

/** A repository with a card on main, and a branch that moves its copy. */
function repository(t) {
  const repo = mkdtempSync(join(tmpdir(), 'english-diff-'))
  t.after(() => rmSync(repo, { recursive: true, force: true }))
  const git = (...args) =>
    execFileSync(
      'git',
      [
        '-c',
        'user.name=test',
        '-c',
        'user.email=test@example.invalid',
        '-c',
        'commit.gpgsign=false',
        ...args,
      ],
      { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    )
  const write = (files) => {
    for (const [path, source] of Object.entries(files)) {
      mkdirSync(dirname(join(repo, path)), { recursive: true })
      writeFileSync(join(repo, path), source)
    }
  }
  const commit = (message, files) => {
    write(files)
    git('add', '-A')
    git('commit', '-q', '-m', message)
  }
  git('init', '-q', '-b', 'main')
  commit('a card', {
    'src/features/library/Card.tsx': CARD_BEFORE,
    'src/features/library/Card.test.tsx': "it('says Your library', () => {})\n",
    'src/features/other/Other.tsx':
      'export const Other = () => <p>Sing on</p>\n',
  })
  git('checkout', '-q', '-b', 'move')
  commit('move the card copy', {
    'src/features/library/Card.tsx': CARD_AFTER,
    'src/features/library/library.messages.ts': messages(),
    'src/features/library/Card.test.tsx':
      "it('says Your library!', () => {})\n",
  })
  return { repo, git, commit }
}

/** The command's exit code and what it printed. */
function run(repo, ...refs) {
  const lines = []
  const status = main(['node', SCRIPT, ...refs], {
    cwd: repo,
    out: (line) => lines.push(line),
    err: (line) => lines.push(`error: ${line}`),
  })
  return { status, text: lines.join('\n') }
}

test('exits 0 on a move that kept the English, from where the branch forked, whatever main did since', (t) => {
  const { repo, git, commit } = repository(t)
  git('checkout', '-q', 'main')
  commit('a new line on main', {
    'src/features/other/Other.tsx':
      'export const Other = () => <p>Sing again</p>\n',
  })

  const { status, text } = run(repo, 'main', 'move')

  assert.equal(status, 0)
  assert.match(text, /Read 1 changed file at the fork and 2 at the head/u)
  assert.match(text, /Static English: the same on both sides \(3 strings\)\./u)
  assert.match(text, /"Close": 2 at the fork, 1 at the head/u)
  assert.doesNotMatch(text, /Sing again|Sing on/u)
  assert.match(text, /the static English held\.$/u)
})

test('exits 1 on a branch that changed a static string, and names it', (t) => {
  const { repo, commit } = repository(t)
  commit('reword the close button', {
    'src/features/library/library.messages.ts': messages({
      closeCard: 'Close this card',
    }),
  })

  const { status, text } = run(repo, 'main', 'HEAD')

  assert.equal(status, 1)
  assert.match(
    text,
    /only at the fork: "Close the card" {2}src\/features\/library\/Card\.tsx:6/u,
  )
  assert.match(
    text,
    /only at the head: "Close this card" {2}src\/features\/library\/library\.messages\.ts:6/u,
  )
  assert.match(
    text,
    /the static English changed \(1 string only at the fork, 1 only at the head\)\.$/u,
  )
})

test('exits 2, saying why, when it cannot compare', (t) => {
  const { repo } = repository(t)

  assert.deepEqual(run(repo), {
    status: 2,
    text: 'error: usage: node scripts/i18n-english-diff.mjs <base> [<head>]',
  })
  const unknown = run(repo, 'no-such-branch')
  assert.equal(unknown.status, 2)
  assert.match(unknown.text, /git knows no commit "no-such-branch"/u)
})

test('runs as a command, with node given the script', (t) => {
  const { repo } = repository(t)

  const result = spawnSync(process.execPath, [SCRIPT, 'main', 'move'], {
    cwd: repo,
    encoding: 'utf8',
    timeout: 60000,
  })

  assert.equal(result.status, 0)
  assert.match(result.stdout, /the static English held\.\n$/u)
})

test('exits 0 on a move that turned a template into a select, naming the template behind each case', (t) => {
  const { repo, commit } = repository(t)
  commit('say the count in words', {
    'src/features/library/library.messages.ts': messages({
      left: "select({ two: 'You have 2 songs left', many: 'You have 20 songs left' })",
    }),
  })

  const { status, text } = run(repo, 'main', 'HEAD')

  assert.equal(status, 0)
  assert.match(
    text,
    /Static English: the same on both sides \(3 strings\), but for the strings one side builds with values, listed below\./u,
  )
  assert.match(
    text,
    /only at the head: "You have 2 songs left" {2}src\/features\/library\/library\.messages\.ts:5 {2}\(the fork built it: "You have \{\} songs left"\)/u,
  )
  assert.match(text, /the static English held\.$/u)
})

test('exits 1 on a sentence whose template the change held and whose phrase is in a file it left alone', (t) => {
  const { repo, git, commit } = repository(t)
  git('checkout', '-q', 'main')
  // A messages module, whose English the fork's side holds, changed or not.
  commit('a date and its fallback', {
    'src/undated.messages.ts': oneMessage("'on an unknown date'"),
    'src/mapped.ts': `import { PROMISE } from './undated.messages'

export const mapped = (date: string | null): string =>
  \`Mapped \${date ?? PROMISE.line}\`
`,
  })
  git('checkout', '-q', '-b', 'move-the-date')
  commit('make a whole message of the two', {
    'src/mapped.ts': `import { PROMISE } from './mapped.messages'

export const mapped = (): string => PROMISE.line
`,
    'src/mapped.messages.ts': oneMessage("'Mapped on an unknown date'"),
  })

  const { status, text } = run(repo, 'main', 'move-the-date')

  assert.equal(status, 1)
  assert.match(
    text,
    /only at the head: "Mapped on an unknown date" {2}src\/mapped\.messages\.ts:3/u,
  )
})

test('says beside a case that is its own key that the fork may have drawn the id, and asks for its pin', (t) => {
  const { repo, commit } = repository(t)
  commit('name the tier', {
    'src/features/library/tier.messages.ts': oneMessage(
      "select({ gold: 'gold' })",
    ),
  })

  const { status, text } = run(repo, 'main', 'HEAD')

  assert.equal(status, 0)
  assert.match(
    text,
    /only at the head: "gold" {2}src\/features\/library\/tier\.messages\.ts:3 {2}\(its own key: the fork may have drawn the id itself\. Name the pin that reads it as drawn\)/u,
  )
})
