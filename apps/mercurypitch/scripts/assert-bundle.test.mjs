// ============================================================
// assert-bundle holds a bundle to the table, switch by switch
// ============================================================
//
// STAGE 2 names the pieces each switch of store-contents.mjs carries. A
// build must carry every piece of a switch it has on and none of one it has
// off, and a check that fails says which switch, in the build's own words:
// "the store build carries Community". The pieces are filed under headings,
// so a line added at the end of the list (the native Progress page's, today)
// is carried with the switch above it. The line that names the build is
// printed, and written to the job's summary when the workflow asks. And node
// runs the checks by any path to the script, through a symlinked folder or
// one with a space in its name, where a run that skipped them would exit 0
// and pass any bundle.

import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync, } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import { SWITCHES } from '../store-contents.mjs'
import { CLOUD_OFF_MUST_CARRY, CLOUD_OFF_PIECES, cloudOffChecks, KARAOKE_STAGE_2, KARAOKE_STAGE_2_ANDROID, leftOutChecks, markersBySwitch, SONG_PAGES, songPagesCheck, switchChecks, } from './assert-bundle.mjs'
import { ALL_CLOUD_WORDS, bundleLiterals, CLOUD_WORDS, CLOUD_WORDS_ALLOWED, CLOUD_WORDS_BY_LANGUAGE, } from './cloud-words.mjs'

const SCRIPT = fileURLToPath(new URL('./assert-bundle.mjs', import.meta.url))
const NAMES = SWITCHES.map(({ name }) => name)

const COMMUNITY = [
  'shell-community',
  'shell-shared-result',
  'Sign in to see your runs, your best and your streak here.',
  'mp:community-card',
  'What other singers shared',
  'M17.6 13.7a6.5 6.5 0 0 1 3.4 5.8',
]

/** Each switch's value in one column of the table. */
const column = (shape) =>
  Object.fromEntries(SWITCHES.map((row) => [row.name, row[shape]]))

/**
 * Every switch on but Community. The cases that hold the checks' words, not
 * the table, name their switches with this, so turning a row off in the
 * table (Cloud's fallback) changes none of them.
 */
const ALL_BUT_COMMUNITY = Object.fromEntries(
  NAMES.map((name) => [name, name !== 'NATIVE_COMMUNITY']),
)

/** A bundle that carries every piece but those `left` keeps out. */
const carrying =
  (left = () => false) =>
  (needle) =>
    left(needle) ? [] : ['assets/index-abcdefgh.js']

/**
 * Whether a build with `switches`, for no named platform or for Android,
 * carries a piece of `list` or of Play's review access.
 */
const onFor = (switches, list = KARAOKE_STAGE_2) => {
  const headings = new Map(
    markersBySwitch([...list, ...KARAOKE_STAGE_2_ANDROID]).map(
      ({ needle, carriedWith }) => [needle, carriedWith],
    ),
  )
  return (needle) => {
    const { all, any } = headings.get(needle)
    return all === undefined
      ? any.some((name) => switches[name] === true)
      : all.every((name) => switches[name] === true)
  }
}

/** A bundle that carries exactly what a build with `switches` should. */
const carryingFor = (switches, list) => {
  const on = onFor(switches, list)
  return carrying((needle) => !on(needle))
}

/**
 * The same for the checks on a build without Cloud: Cloud's own pieces as
 * `switches` has them, sign-in and account deletion always, and nothing
 * `left` keeps out.
 */
const cloudBundle = (switches, left = () => false) => {
  const on = onFor(switches, CLOUD_OFF_PIECES)
  const always = new Set(CLOUD_OFF_MUST_CARRY.map(([piece]) => piece))
  return carrying(
    (needle) => left(needle) || !(always.has(needle) || on(needle)),
  )
}

const isCommunity = (needle) => COMMUNITY.includes(needle)

/** A piece of Play's review access: the request, and the words around it. */
const isReview = (needle) =>
  needle === 'api/billing/review-access' ||
  needle === 'i18n:review-access-cloud'

const failed = (checks) => checks.filter((check) => !check.ok)

describe('the pieces each switch carries', () => {
  it('files every piece under switches the table has', () => {
    const markers = markersBySwitch(KARAOKE_STAGE_2)

    expect(markers.length).toBeGreaterThan(100)
    for (const { needle, carriedWith } of markers) {
      const names = carriedWith.all ?? carriedWith.any
      expect(names.length, String(needle)).toBeGreaterThan(0)
      for (const name of names) expect(NAMES, String(needle)).toContain(name)
    }
  })

  it("files Community's pieces, and only those, under its own switch", () => {
    const community = markersBySwitch(KARAOKE_STAGE_2).filter(
      ({ carriedWith }) =>
        (carriedWith.all ?? carriedWith.any).includes('NATIVE_COMMUNITY'),
    )

    expect(community.map(({ needle }) => needle)).toEqual(COMMUNITY)
  })

  it('carries a line added at the end of the list with the native Progress page', () => {
    const markers = markersBySwitch([
      ...KARAOKE_STAGE_2,
      [
        'native-constellation',
        "the native Progress page's Voice Constellation",
      ],
    ])

    expect(markers.at(-1)).toMatchObject({
      needle: 'native-constellation',
      carriedWith: { all: ['NATIVE_PROGRESS'] },
    })
  })

  it('refuses a piece before any heading, and a switch the table does not have', () => {
    expect(() => markersBySwitch([['orphan', 'a piece']])).toThrow(/heading/u)
    expect(() =>
      markersBySwitch([{ all: ['NATIVE_KARAOKE'] }, ['piece', 'a piece']]),
    ).toThrow(/NATIVE_KARAOKE/u)
  })
})

describe('the switch checks on a bundle', () => {
  const check = (shape, carriedIn, platform = '', switches = column(shape)) =>
    switchChecks({
      root: 'dist',
      contents: shape,
      switches,
      platform,
      carriedIn,
      synced: false,
    })

  it('pass a store build that carries every piece of a switch the table has on, and none of one it has off', () => {
    expect(
      failed(check('store', carryingFor(column('store')), 'android')),
    ).toEqual([])
  })

  it('say what each passing check found, in words a log reads', () => {
    // An iOS build folds Play's review access away; any other carries it.
    const passed = (platform) =>
      check(
        'store',
        carrying(
          (needle) =>
            isCommunity(needle) || (platform === 'ios' && isReview(needle)),
        ),
        platform,
        ALL_BUT_COMMUNITY,
      ).map(({ label }) => label)

    expect(passed('android')).toContain(
      "dist: the store build carries Play's review access (2 pieces, KARAOKE_IMPORT=on for android)",
    )
    expect(passed('ios')).toContain(
      "dist: the store build carries no Play's review access, as KARAOKE_IMPORT=on for ios says",
    )
    expect(passed('')).toContain(
      "dist: the store build carries Play's review access (2 pieces, KARAOKE_IMPORT=on for no named platform)",
    )
    expect(passed('')).toContain(
      'dist: the store build carries the native onboarding with the Karaoke import and Mercury Pitch Cloud (3 pieces, NATIVE_ONBOARDING=on and KARAOKE_IMPORT=on)',
    )
  })

  it('fail a store build that carries Community, and say so', () => {
    const failures = failed(check('store', carrying(), '', ALL_BUT_COMMUNITY))

    expect(failures.map(({ label }) => label)).toEqual([
      'dist: the store build carries Community, which NATIVE_COMMUNITY=off holds back',
    ])
    for (const marker of COMMUNITY) {
      expect(failures[0].fix).toContain(marker)
    }
  })

  it('pass a build with all the contents that carries every piece', () => {
    expect(failed(check('all', carrying()))).toEqual([])
  })

  it('fail a build with all the contents that is missing Community', () => {
    const failures = failed(check('all', carrying(isCommunity)))

    expect(failures.map(({ label }) => label)).toEqual([
      'dist: this build is missing pieces of Community, which NATIVE_COMMUNITY=on compiles in',
    ])
    expect(failures[0].fix).toContain('shell-community')
  })

  it('fail a store build missing a piece of the native Progress page, naming it', () => {
    const failures = failed(
      check(
        'store',
        carrying(
          (needle) => isCommunity(needle) || needle === 'shell-progress',
        ),
        '',
        ALL_BUT_COMMUNITY,
      ),
    )

    expect(failures.map(({ label }) => label)).toEqual([
      'dist: the store build is missing pieces of the native Progress page, which NATIVE_PROGRESS=on compiles in',
    ])
    expect(failures[0].fix).toMatch(/^Missing: shell-progress \(/u)
  })

  // The web app's tours point at the rooms by test id, from a store every
  // build carries, so a mark they name is in a build without the page too.
  it('find the Piano and Guitar pages by marks no tour names', () => {
    const tours = readFileSync(
      new URL('../../../src/stores/app-store.ts', import.meta.url),
      'utf8',
    )
    const marks = markersBySwitch(KARAOKE_STAGE_2)
      .filter(({ carriedWith }) => carriedWith.all?.includes('PIANO_GUITAR'))
      .map(({ needle }) => needle)

    expect(marks).toHaveLength(4)
    expect(marks.filter((mark) => tours.includes(mark))).toEqual([])
  })

  it('hold a build without Piano and Guitar to neither page, and any other to both', () => {
    // Both by name, whichever of the two the store column is today.
    const held = (PIANO_GUITAR) => ({ ...column('store'), PIANO_GUITAR })
    const checked = (PIANO_GUITAR, carriedIn) =>
      failed(
        switchChecks({
          root: 'dist',
          contents: 'store',
          switches: held(PIANO_GUITAR),
          platform: '',
          carriedIn,
          synced: false,
        }),
      )

    expect(checked(false, carryingFor(held(false)))).toEqual([])
    expect(checked(true, carryingFor(held(true)))).toEqual([])
    // The two pages, by a piece of each.
    const left = checked(false, carryingFor(held(true)))
    expect(left.map(({ label }) => label)).toEqual([
      'dist: the store build carries the Piano and Guitar rooms, which PIANO_GUITAR=off holds back',
    ])
    expect(left[0].fix).toContain('piano-octave-down')
    expect(left[0].fix).toContain('guitar-neck')
    expect(
      checked(true, carryingFor(held(false))).map(({ label }) => label),
    ).toEqual([
      'dist: the store build is missing pieces of the Piano and Guitar rooms, which PIANO_GUITAR=on compiles in',
    ])
  })

  it('hold a build without the party to none of its five pieces, and any other to each', () => {
    const pieces = markersBySwitch(KARAOKE_STAGE_2)
      .filter(({ carriedWith }) => carriedWith.all?.includes('PARTY_HOST'))
      .map(({ needle }) => needle)
    const held = (PARTY_HOST) => ({ ...column('store'), PARTY_HOST })
    const checked = (PARTY_HOST, carriedIn) =>
      failed(
        switchChecks({
          root: 'dist',
          contents: 'store',
          switches: held(PARTY_HOST),
          platform: '',
          carriedIn,
          synced: false,
        }),
      )

    expect(pieces).toHaveLength(5)
    // A piece inside another is found wherever that one is.
    expect(
      pieces.filter((piece) =>
        pieces.some((other) => other !== piece && other.includes(piece)),
      ),
    ).toEqual([])
    expect(checked(false, carryingFor(held(false)))).toEqual([])
    expect(checked(true, carryingFor(held(true)))).toEqual([])
    expect(
      checked(false, carryingFor(held(true))).map(({ label }) => label),
    ).toEqual([
      'dist: the store build carries the party on a TV, which PARTY_HOST=off holds back',
    ])
    expect(
      checked(true, carryingFor(held(false))).map(({ label }) => label),
    ).toEqual([
      'dist: the store build is missing pieces of the party on a TV, which PARTY_HOST=on compiles in',
    ])
  })

  it("hold an iOS build to none of Play's review access, and any other to all of it", () => {
    expect(
      failed(check('store', carrying(isCommunity), 'ios', ALL_BUT_COMMUNITY)),
    ).toEqual([
      expect.objectContaining({
        label: expect.stringContaining("Play's review access"),
      }),
    ])
    expect(
      failed(
        check(
          'store',
          carrying((needle) => isCommunity(needle) || isReview(needle)),
          'ios',
          ALL_BUT_COMMUNITY,
        ),
      ),
    ).toEqual([])
    expect(
      failed(
        check(
          'store',
          carrying((needle) => isCommunity(needle) || isReview(needle)),
          'android',
          ALL_BUT_COMMUNITY,
        ),
      ),
    ).toEqual([
      expect.objectContaining({
        label: expect.stringContaining("Play's review access"),
      }),
    ])
    // Its words count by themselves, without its request.
    expect(
      failed(
        check(
          'store',
          carrying(
            (needle) =>
              isCommunity(needle) || needle === 'api/billing/review-access',
          ),
          'ios',
          ALL_BUT_COMMUNITY,
        ),
      ),
    ).toEqual([
      expect.objectContaining({
        fix: expect.stringMatching(/^Found i18n:review-access-cloud \(/u),
      }),
    ])
  })

  it('call a build with a row turned off "this build", as any shape but the store column', () => {
    const switches = { ...column('store'), KARAOKE_IMPORT: false }
    const labels = switchChecks({
      root: 'dist',
      contents: 'store less KARAOKE_IMPORT',
      switches,
      platform: 'android',
      carriedIn: carryingFor(switches),
      synced: false,
    }).map(({ ok, label }) => `${ok ? 'ok' : 'FAIL'} ${label}`)

    expect(labels).toContain(
      'ok dist: this build carries no the Karaoke import and Mercury Pitch Cloud, as KARAOKE_IMPORT=off says',
    )
    expect(labels.filter((label) => label.includes('the store build'))).toEqual(
      [],
    )
  })
})

// ============================================================
// A build without Cloud: none of its state or words
// ============================================================
//
// Cloud's fallback is the store contents with KARAOKE_IMPORT off, so
// PR Gate builds that shape on every pull request and holds it to more than
// the table's pieces: Cloud's state and words that rode in on modules the
// rest of the app reaches (the offer's Not now, the plan's songs a month,
// the free taste's counts, First note's way to the import), a scan of every
// string the bundle carries for Cloud's words, and the two things turning a
// row off must never take with it: sign-in and account deletion.
describe('the checks on a build without Cloud', () => {
  const OFF = { ...ALL_BUT_COMMUNITY, KARAOKE_IMPORT: false }
  const run = ({
    switches = OFF,
    contents = 'store less KARAOKE_IMPORT',
    carriedIn = cloudBundle(switches),
    literals = () => [],
  } = {}) =>
    cloudOffChecks({ root: 'dist', contents, switches, carriedIn, literals })

  it('file each of its pieces under switches the table has, each one on in the store build today', () => {
    const pieces = markersBySwitch(CLOUD_OFF_PIECES)

    expect(pieces.map(({ needle }) => needle)).toEqual(
      expect.arrayContaining([
        'mp:cloud-offer-not-now',
        'songsPerMonth',
        'Our servers take the voice out',
        'Free runs used',
        'Your free warm-up',
        'Warm up with Premium',
        'No songs of your own yet',
        'Split a song in the Karaoke room first',
      ]),
    )
    for (const { needle, carriedWith } of pieces) {
      expect(carriedWith.all, String(needle)).toContain('KARAOKE_IMPORT')
    }
  })

  it('pass a build without Cloud that carries none of them', () => {
    expect(failed(run())).toEqual([])
  })

  it("fail a build without Cloud that carries the offer's state, naming the piece and the build", () => {
    const failures = failed(
      run({
        carriedIn: (needle) =>
          needle === 'mp:cloud-offer-not-now' || needle === 'Free runs used'
            ? ['assets/index-abcdefgh.js']
            : cloudBundle(OFF)(needle),
      }),
    )

    expect(failures.map(({ label }) => label)).toEqual([
      'dist: this build carries state or words of the Karaoke import and Mercury Pitch Cloud, which KARAOKE_IMPORT=off holds back',
      'dist: this build carries state or words of the Sing exercises and the Warm-up with the Karaoke import and Mercury Pitch Cloud, which PREMIUM_EXERCISES=on and KARAOKE_IMPORT=off holds back',
    ])
    expect(failures[0].fix).toContain('mp:cloud-offer-not-now (the Cloud offer')
    expect(failures[0].fix).toContain('in assets/index-abcdefgh.js')
    expect(failures[1].fix).toContain('Free runs used')
  })

  it('hold a build with Cloud to all of them', () => {
    const on = { ...OFF, KARAOKE_IMPORT: true }

    expect(failed(run({ switches: on, contents: 'store' }))).toEqual([])
    expect(
      failed(
        run({
          switches: on,
          contents: 'store',
          carriedIn: cloudBundle(on, (needle) => needle === 'songsPerMonth'),
        }),
      ).map(({ label }) => label),
    ).toEqual([
      'dist: the store build is missing state or words of the Karaoke import and Mercury Pitch Cloud, which KARAOKE_IMPORT=on compiles in',
    ])
  })

  it('fail any build missing account deletion, whatever it turned off', () => {
    const missing = (left) =>
      failed(run({ carriedIn: cloudBundle(OFF, (needle) => needle === left) }))

    expect(missing('Delete account').map(({ label }) => label)).toEqual([
      'dist: this build is missing sign-in or account deletion, which every build carries',
    ])
    expect(missing('Delete account')[0].fix).toMatch(
      /^Missing: Delete account \(/u,
    )
    expect(missing('Continue with Google')[0].fix).toMatch(
      /^Missing: Continue with Google \(/u,
    )
  })
})

describe("the scan for Cloud's words", () => {
  const OFF = { ...ALL_BUT_COMMUNITY, KARAOKE_IMPORT: false }
  const scan = (literals) =>
    cloudOffChecks({
      root: 'dist',
      contents: 'store less KARAOKE_IMPORT',
      switches: OFF,
      carriedIn: cloudBundle(OFF),
      literals: () => literals,
    })

  it('fails a string with a word of Cloud in a chunk, naming the chunk, the string and both ways out', () => {
    const failures = failed(
      scan([
        { file: 'assets/new-room-abcdefgh.js', literal: 'Join Cloud today' },
        { file: 'assets/index-abcdefgh.js', literal: 'Sing it again' },
      ]),
    )

    expect(failures.map(({ label }) => label)).toEqual([
      "dist: this build says Cloud's words, which KARAOKE_IMPORT=off holds back",
    ])
    expect(failures[0].fix).toContain(
      'assets/new-room-abcdefgh.js: "Join Cloud today"',
    )
    expect(failures[0].fix).not.toContain('Sing it again')
    expect(failures[0].fix).toContain('KARAOKE_IMPORT')
    expect(failures[0].fix).toContain('CLOUD_WORDS_ALLOWED')
  })

  it('catches the words that point at the import, not only the ones that name Cloud', () => {
    const said = (literal) =>
      failed(scan([{ file: 'assets/a-abcdefgh.js', literal }])).length

    for (const literal of [
      'Split a song in the Karaoke room first',
      'No songs of your own yet',
      'Sing your own songs',
      'Pick a song from Files',
      'Separating it again uses a song.',
      // The import queue's row for a song the server no longer has, and the
      // room's line for one it still has (KaraokeLibraryImports.tsx,
      // missing-song.ts): Cloud's, which a build without it keeps out.
      '<button type=button>Separate again',
      'The server still has it, and downloading it again uses no song.',
      'Sent to the separation server',
      'Nothing to match against yet. Separate a song in the Karaoke tab',
      'No songs yet. Import one in the Karaoke room.',
      'Songs you import appear here.',
      'Warm up with Premium',
      'Free runs used',
      '3 songs left this month',
      'Restore purchase',
      'Subscribe',
      'Your subscription',
      '€4.99 a month',
      // The Field Book's station line and the Ear path's Field Book orb,
      // as the web and a build with Cloud say them: a build without Cloud
      // cannot import a song of one's own, so it says the examples.
      'Your own songs, read for the notes your voice lands on.',
      'A drill on one of your own songs.',
      // The colour station's line as the web and a build with Cloud say it:
      // in a build without Cloud the Desk takes one of the examples.
      'Stack is one chord, Cadence a few in a row. The Desk wants a song of yours.',
      'Two songs of yours are ready.',
      // The onboarding's last door as a build with Cloud says it: without
      // Cloud the room has its examples (onboarding.messages.ts).
      'Songs you own, the voice taken out, with the words and your pitch on screen.',
      // The Guide's first two steps as the web and a build with Cloud say
      // them, and its Mercury Sing step: a build without Cloud has no way
      // to add a song and no server to separate one, so it names the
      // examples (UvrGuide.tsx).
      '<span>Bring your own MP3, WAV or FLAC</span>',
      'separation happens on your own device unless you choose the studio GPU.',
      '<h4>Upload tab</h4>',
      '<strong>Open Upload</strong>',
      '<strong>Drop files, or click the upload box</strong>',
      '<span>Bring your own MP3, M4A, WAV or FLAC</span>',
      '<h4>Import a song</h4>',
      '<strong>Tap Import a song</strong>',
      '<strong>Pick songs from Files</strong>',
      'It knows each song you separate in the studio, unless you turn that off in Settings.',
      // A song or its audio uploaded, in any of its forms, and the server's
      // GPU without Cloud's capital.
      'Upload a song from your phone.',
      'Songs yet to come: upload one to get started.',
      'aria-label="Upload audio instead"',
      'Uploading your songs now',
      'Delete this card or upload the song again.',
      'Your song is separated on a cloud GPU.',
      // A song uploaded by any of its names, with a word or two between,
      // and a song already separated, with either apostrophe.
      'Upload your own song',
      'Upload another song',
      'Upload an MP3',
      'Upload some new music',
      'Karaoke uploads the track for you',
      'songs you separated',
      "songs you've separated",
      'songs you\u2019ve separated',
      'Each song you have separated is listed here.',
      // The Clear All Data confirm, as it read in every build.
      'generated stems, and uploaded mp3 files from your local database.',
      // A sentence that only starts as an allowed string does, and the
      // Studio tab's label on anything but its own input.
      'Upload an audio file from your phone',
      'Uploading audio to the server',
      'Uploaded audio is kept on this device',
      '<button type=button aria-label="Upload audio">',
    ]) {
      expect(said(literal), literal).toBe(1)
    }
  })

  it('passes the strings a reviewed diff allowed, and only those parts of them', () => {
    const passes = (literal) =>
      failed(scan([{ file: 'assets/a-abcdefgh.js', literal }])).length === 0

    expect(passes('Processing: Cloud GPU, studio quality (BS-RoFormer)')).toBe(
      true,
    )
    // The processing page's mode and button and the results page's band
    // split: no native build carries either page now (SONG PAGES), so the
    // scan catches them again, as it would anything else that says them.
    expect(passes('Cloud GPU')).toBe(false)
    expect(passes('Separate again')).toBe(false)
    expect(
      passes(
        '<p class=rv-parts-hint>Break the instrumental into <!> stems on the separation server',
      ),
    ).toBe(false)
    expect(
      passes(
        '<span class=rv-parts-title>Instrument parts<span class=rv-parts-cloud-note>cloud GPU',
      ),
    ).toBe(false)
    expect(passes('. Runs on the cloud GPU')).toBe(false)
    // The same words where a singer reads them: the studio's song rows and
    // its Guide show in every native build.
    expect(passes('Cloud Server')).toBe(false)
    expect(passes('<strong>Cloud GPU</strong><span>Uses credits')).toBe(false)
    expect(passes('Processing: Cloud GPU, studio quality. Join Cloud')).toBe(
      false,
    )
    expect(passes('Continue with Cloudflare Access')).toBe(true)
    expect(passes('iCloud')).toBe(true)
    // Importing a MIDI or Guitar Pro file is not Cloud's import.
    expect(passes('Import a MIDI file (or drop one on the canvas)')).toBe(true)
    expect(passes('Pick or import a MIDI song from here')).toBe(true)
    // The Field Book's lines as a build without Cloud says them.
    expect(
      passes('The example songs, read for the notes your voice lands on.'),
    ).toBe(true)
    expect(passes('A drill on one of the example songs.')).toBe(true)
    // The colour station's line as a build without Cloud says it.
    expect(
      passes(
        'Stack is one chord, Cadence a few in a row. The Desk uses one of the example songs.',
      ),
    ).toBe(true)
    // The Guide's first two steps and its Mercury Sing step as a build
    // without Cloud says them, its Sing it step as every native build says
    // it, and a stopped song's card there.
    for (const literal of [
      '<div><p>It plays <strong>the example songs</strong> as karaoke tracks: each one has its vocals and its backing as separate stems, so you can mute the original singer',
      '<span>Example songs, part of the app</span>',
      '<strong>Nothing is streamed or downloaded.</strong> The example songs play offline.',
      '<h4>In the Karaoke room</h4>',
      '<strong>Tap the song\u2019s title</strong><p>The Songs list opens. The examples are under Examples.',
      '<strong>Pick an example</strong><p>It is ready to sing, with its lyrics.',
      '<strong>Or choose one in the studio</strong><p>It goes back to the Karaoke room to be sung.',
      'It learns each song with notes while Mercury Sing is open in the Karaoke room.',
      '<div><strong>Mute the vocal</strong><p>Tap the stage mic on the right to mute the vocal and sing it yourself. Drag it to keep the vocal low as a guide while you learn it.',
      '<p>The room finds synced lyrics where they exist. For a song without them, it offers to search LRCLIB, or to add your own.',
      'Delete this card.',
    ]) {
      expect(passes(literal), literal).toBe(true)
    }
    // The web's strings that hold a word and never show in a native build,
    // each exactly as a build without Cloud carries it: the walkthrough's
    // page (its start) and step, the Studio tab's input, the admin
    // console's three and the Analysis tab's tour.
    for (const literal of [
      '\n## Separate a song\n\nUpload an audio file and the vocal separator splits it into **vocal** and **instrumental** stems (it runs in your browser). Processed songs are saved so you can reopen them any time.\n\n## The mixer\n',
      'Upload an audio file to separate it into vocal + instrumental stems.',
      '<div tabindex=-1 data-tour=studio.workspace><input hidden type=file aria-label="Upload audio"><p role=status></p><div><div>',
      'Uploading audio',
      'Uploaded audio',
      'Add the example transcript before uploading audio.',
      'Everything analysable in one place \u2014 your mic right now, songs you separated in Karaoke, and past practice sessions. Each card says what depth of analysis its data supports.',
    ]) {
      expect(passes(literal), literal).toBe(true)
    }
    // The Clear All Data confirm as every build says it now.
    expect(
      passes(
        '<h4>Clear All Data</h4><p>This will permanently remove all <!> session<!>, generated stems, and original audio files from your local database. This action cannot be undone.</p>',
      ),
    ).toBe(true)
    // Not every upload is a song's: a lyrics file, an admin's picture and a
    // voiceprint are uploaded too. And a class name, a test id or a path is
    // not a word the app says.
    for (const literal of [
      'Upload LRC / TXT file',
      'Search, upload, or paste lyrics, then sync their timing.',
      '[voiceprints] upload failed; kept on this device',
      'Discard selected upload files?',
      '<div data-testid=uvr-upload-queue>',
      'uvr-upload-control ',
      '/uvr/upload',
      'Bring the vocals back',
      'GPU (WebGPU)',
    ]) {
      expect(passes(literal), literal).toBe(true)
    }
    // The web's own uploads and the server's GPU, each allowed only where
    // the web says it: a new sentence beside an allowed part still fails.
    expect(passes('<div class=section-header><h4>Upload Audio')).toBe(true)
    expect(passes('Sign in to use cloud GPU processing.')).toBe(true)
    expect(
      passes(
        'Sign in to use cloud GPU processing. Open Settings, under Account.',
      ),
    ).toBe(true)
    expect(
      passes('Sign in to use cloud GPU processing, or upload a song here.'),
    ).toBe(false)
    expect(passes('Upload a song')).toBe(true)
    expect(passes('Upload a song from your phone')).toBe(false)
    expect(passes('bring your own e-kit, start from a groove')).toBe(true)
    expect(passes('or bring your own e-kit. Upload a song to play along')).toBe(
      false,
    )
  })

  it('runs only on a build without Cloud', () => {
    const on = { ...OFF, KARAOKE_IMPORT: true }
    let read = false
    const checks = cloudOffChecks({
      root: 'dist',
      contents: 'store',
      switches: on,
      carriedIn: cloudBundle(on),
      literals: () => {
        read = true
        return [{ file: 'assets/index-abcdefgh.js', literal: 'Join Cloud' }]
      },
    })

    expect(read).toBe(false)
    expect(failed(checks)).toEqual([])
    expect(checks.map(({ label }) => label)).toContain(
      "dist: the store build is not held to Cloud's words, as KARAOKE_IMPORT=on says",
    )
  })

  it('catches a Cloud sentence in each language a catalog is written in, as a translator might put one in a shared catalog', () => {
    const said = (literal) =>
      failed(scan([{ file: 'assets/i18n-es-abcdefgh.js', literal }])).map(
        ({ fix }) => fix,
      )

    for (const literal of [
      'Tu suscripción se renueva cada mes',
      'Restaurar compras',
      'Importa tu canción y cántala',
      'Elimina esta tarjeta o vuelve a importar la canción.',
      '{n} canciones al mes',
      'Quedan {n} de {total} canciones',
      'Queda {n} canción',
      'Queda {n} gratis',
      '1 canción de karaoke gratis al mes',
      'Ya has usado tu calentamiento gratis.',
      'Regalo de lanzamiento para cuentas nuevas',
      'Primero separa una canción en la sala Karaoke',
      'Toca una canción que has separado en su voz y su banda',
      'Aún no tienes canciones propias',
      'Cantar tus propias canciones',
      'Tus canciones sin la voz original, con la letra y tu tono en pantalla.',
      'Elige una canción de Archivos',
      'Nuestro servidor separa la voz',
      'Nuestros servidores separan la voz',
      '¿Separar esta canción?',
      'Separar otra vez',
      'Separarla otra vez usa una canción.',
      'Libera algo de espacio y vuelve a intentarlo. No se ha usado ninguna canción.',
      'No te quedan canciones este mes',
      'Has usado las canciones de este mes',
      'Las canciones que has importado se quedan en este teléfono',
      'En espera: suscríbete para seguir',
      'Dein Abo verlängert sich jeden Monat',
      'Songs importieren',
      'Abonnieren',
      'Käufe wiederherstellen',
      'Hier erscheinen die Songs, die du importierst.',
      'Deine importierten Songs bleiben auf diesem Handy und laufen weiterhin.',
      '{n} Songs im Monat',
      'Songs diesen Monat',
      'Noch {n} von {total} Songs',
      'Dafür ist kein Song mehr übrig',
      'Es wurde kein Song verbraucht.',
      'Verbraucht {n} von deinen Songs.',
      'Jeden Monat 1 kostenloser Karaoke-Song',
      'Noch {n} Gratisrunden',
      'Geschenk zum Start für neue Konten',
      '{n} Songs trennen?',
      'Noch mal trennen',
      'Noch keine eigenen Songs',
      'Deine Songs ohne Originalgesang, mit Text und deiner Tonhöhe im Bild.',
      'Wähle einen Song aus „Dateien“',
      'Unser Server nimmt den Gesang heraus',
      'Ton abonnement se renouvelle',
      'S’abonner',
      'Restaurer les achats',
      'Importer une chanson',
      'Importer plutôt une chanson',
      'Supprime cette carte ou importe à nouveau la chanson.',
      'Importes-en une dans la salle Karaoke.',
      'Les chansons que tu importes apparaissent ici.',
      'Les chansons que tu as importées restent sur ce téléphone',
      '{n} chansons par mois',
      'Tu as utilisé toutes tes chansons du mois.',
      'Il reste {n} chansons sur {total}',
      'Il ne te reste aucune chanson',
      'Aucune chanson n’a été décomptée.',
      '1 chanson de karaoké gratuite chaque mois',
      '{n} séances gratuites',
      'Tu as utilisé ton échauffement gratuit.',
      'Cadeau de lancement pour les nouveaux comptes',
      'Sépare d’abord une chanson dans la salle Karaoke',
      'Séparer {n} chansons ?',
      'Séparer à nouveau',
      'Une chanson dont tu as séparé la voix et la musique',
      'Un exercice sur une de tes propres chansons.',
      'Tes chansons sans la voix d’origine, avec les paroles',
      'Choisis une chanson dans « Fichiers »',
      'Notre serveur sépare la voix',
      'Il tuo abbonamento si rinnova',
      'Abbonati',
      'Ripristina acquisti',
      'Importane una nella stanza Karaoke e la sua pagina apparirà qui.',
      'Elimina questa scheda o importa di nuovo la canzone.',
      'Le canzoni che importi compaiono qui.',
      'Le canzoni che hai importato restano su questo telefono',
      '{n} canzoni al mese',
      'Hai usato tutte le canzoni del mese.',
      'Restano {n} canzoni su {total}',
      'Non ti restano abbastanza canzoni',
      'Userai 1 delle tue canzoni.',
      'Nessuna canzone usata.',
      '1 canzone karaoke gratuita ogni mese',
      '{n} sessioni gratuite',
      'Hai usato il tuo riscaldamento gratuito.',
      'Regalo di lancio per i nuovi account',
      'Prima separa una canzone in voce e base nella stanza Karaoke',
      'Separare {n} canzoni?',
      'Separa di nuovo',
      'suona una canzone che hai separato in voce e base',
      'Una prova su una delle tue canzoni.',
      'Le tue canzoni senza la voce originale, con il testo',
      'Scegli una canzone da “File”',
      'Il nostro server separa la voce dalla base',
      'Importa una canzone',
      'Tvoja pretplata se obnavlja',
      'Uvezi pjesmu',
    ]) {
      expect(said(literal), literal).toEqual([
        expect.stringContaining(
          `assets/i18n-es-abcdefgh.js: ${JSON.stringify(literal)}`,
        ),
      ])
    }
    // Words of a shared surface in the same languages pass.
    for (const literal of [
      'Escucha tu canción',
      'Los ejemplos y tus canciones, juntos',
      '{n} canciones en tus otros dispositivos',
      'Primera nota toca una canción y para donde entra la voz',
      'Am Abend singen',
      'Importierte Songs löschen',
      '{n} Songs. Die Originale liegen noch in „Dateien“.',
      '{n} Songs auf deinen anderen Geräten',
      'Trenne deinen ersten Song in Spuren',
      'Noch mal · {n} übrig',
      'Une chanson pour toi',
      'Sépare 5 chansons en pistes',
      'La voix d’origine en guide',
      'Mercury Pitch ne répond pas. Réessaie.',
      'Separa 5 canzoni in voce e base',
      'Accendi o spegni la voce originale come guida',
      'Gli originali sono ancora in “File”.',
      'Mercury Pitch non risponde. Riprova.',
      'Canta una canzone',
      'Otpjevaj pjesmu',
    ]) {
      expect(said(literal), literal).toEqual([])
    }
    // A translation holds words together with no-break spaces and lets one
    // part with marks that take no room: read as they stand on the screen.
    for (const literal of [
      'Il reste {n}\u00a0chansons sur\u00a0{total}',
      'Choisis une chanson dans «\u00a0Fichiers\u00a0»',
      'Séparer à\u00a0nouveau',
      'En attente\u00a0: abonne-\u2060toi pour continuer',
      'Quedan {n}\u00a0canciones',
      'Scegli le canzoni da\u00a0“File”',
      'Es wurde kein Song ver\u00adbraucht.',
    ]) {
      expect(said(literal), literal).toHaveLength(1)
    }
    expect(Object.keys(CLOUD_WORDS_BY_LANGUAGE)).toEqual([
      'es',
      'de',
      'fr',
      'it',
      'hr',
    ])
    expect(ALL_CLOUD_WORDS).toEqual([
      ...CLOUD_WORDS,
      ...Object.values(CLOUD_WORDS_BY_LANGUAGE).flat(),
    ])
  })

  it('keeps its words and its allowed strings in reviewed lists, each allowed string with its reason', () => {
    expect(CLOUD_WORDS.length).toBeGreaterThan(10)
    for (const word of CLOUD_WORDS) expect(word).toBeInstanceOf(RegExp)
    for (const [allowed, reason] of CLOUD_WORDS_ALLOWED) {
      const text =
        typeof allowed === 'string'
          ? allowed
          : allowed.source.replace(/^\^|\$$/gu, '')
      expect(reason.length, text).toBeGreaterThan(20)
      // An allowed string no word would catch allows nothing.
      expect(
        CLOUD_WORDS.some((word) => word.test(text)),
        text,
      ).toBe(true)
    }
  })

  it('reads every string and template part of a chunk, and nothing else', () => {
    expect(
      bundleLiterals(
        'const a = "Join Cloud"; const b = `Hi ${name}, Cloud`; const Cloud = 1; /* Cloud */ x(/Cloud/u)',
      ),
    ).toEqual(['Join Cloud', 'Hi ', ', Cloud'])
  })
})

// The web's processing and results pages show the server's GPU, signing in,
// a share link and downloads. A native studio card opened them, so SONG PAGES
// holds every native bundle to carrying neither.
describe("the check on the web's song pages", () => {
  const REPO = fileURLToPath(new URL('../../../', import.meta.url))
  const PAGES = [
    'src/components/UvrPanel.tsx',
    'src/components/UvrProcessControl.tsx',
    'src/components/UvrResultViewer.tsx',
  ]

  /** What a build could carry: the app's sources, not a test, spec or fixture. */
  const sources = () =>
    ['src', 'apps/mercurypitch/src'].flatMap((root) =>
      readdirSync(join(REPO, root), { recursive: true, encoding: 'utf8' })
        .map((name) => `${root}/${name.replace(/\\/gu, '/')}`)
        .filter(
          (file) =>
            /\.(tsx?|css|json|md|vtt|svg|html)$/u.test(file) &&
            !/\.(test|spec|fixture)\./u.test(file) &&
            !file.startsWith('src/e2e/') &&
            statSync(join(REPO, file)).isFile(),
        ),
    )

  it('passes a bundle that holds neither page, and fails one that holds either, naming what it found', () => {
    const chunk = (text) => (needle) =>
      text.includes(needle) ? ['dist/assets/index-abcdefgh.js'] : []

    expect(
      songPagesCheck({
        root: 'dist',
        synced: false,
        carriedIn: chunk('<button>Sing in the Karaoke room</button>'),
      }),
    ).toMatchObject({
      ok: true,
      label: "dist: the web's song pages are not in the bundle",
    })

    const results = songPagesCheck({
      root: 'android assets',
      synced: true,
      carriedIn: chunk('<button title="Replace this stem with a new file">'),
    })
    expect(results.ok).toBe(false)
    expect(results.label).toBe(
      "android assets: the web's song pages are not in the bundle",
    )
    expect(results.fix).toMatch(
      /^Found Replace this stem with a new file \(the results page's stems, src\/components\/UvrResultViewer\.tsx\) in dist\/assets\/index-abcdefgh\.js\. /u,
    )
    expect(results.fix).toContain('stale bundle cap sync did not overwrite')

    const progress = songPagesCheck({
      root: 'dist',
      synced: false,
      carriedIn: chunk('<h4>Processing Audio</h4>'),
    })
    expect(progress.ok).toBe(false)
    expect(progress.fix).toContain(
      "Processing Audio (the processing view's heading, src/components/UvrPanel.tsx)",
    )
    expect(progress.fix).not.toContain('stale bundle')
  })

  it('holds both pages and both of the views that draw them', () => {
    expect(
      [...new Set(SONG_PAGES.map(([, , source]) => source))].sort(),
    ).toEqual(PAGES)
  })

  it('names strings each in its own page, so the list cannot guard a string renamed away', () => {
    const missing = SONG_PAGES.filter(
      ([needle, , source]) =>
        !readFileSync(join(REPO, source), 'utf8').includes(needle),
    )

    expect(missing).toEqual([])
  })

  it('names strings in nothing else a build carries, so a bundle that holds one holds the page', () => {
    const files = sources()
    const elsewhere = files.flatMap((file) => {
      const text = readFileSync(join(REPO, file), 'utf8')
      return SONG_PAGES.filter(
        ([needle, , source]) => source !== file && text.includes(needle),
      ).map(([needle]) => `${needle} in ${file}`)
    })

    expect(files).toEqual(expect.arrayContaining(PAGES))
    expect(elsewhere).toEqual([])
  })
})

describe('the files of a switch that is off', () => {
  const root = mkdtempSync(join(tmpdir(), 'left-out-'))
  afterAll(() => rmSync(root, { recursive: true, force: true }))
  const on = { ...ALL_BUT_COMMUNITY, LEGEND_PORTRAITS: true }
  const off = { ...on, LEGEND_PORTRAITS: false }

  it('are held to be gone, one check for each size of the portraits', () => {
    const checks = leftOutChecks({ root, synced: false, switches: off })

    expect(checks.map(({ ok, label }) => [ok, label])).toEqual([
      [true, 'no file of legends/*.webp, as LEGEND_PORTRAITS=off says'],
      [true, 'no file of legends/thumbs/*.webp, as LEGEND_PORTRAITS=off says'],
      [true, 'no file of legends/mid/*.webp, as LEGEND_PORTRAITS=off says'],
    ])
  })

  it('fail the check when one is still there, and are named', () => {
    mkdirSync(join(root, 'legends', 'mid'), { recursive: true })
    writeFileSync(join(root, 'legends', 'mid', 'somebody.webp'), '')

    const failed = leftOutChecks({ root, synced: true, switches: off }).filter(
      ({ ok }) => !ok,
    )

    expect(failed).toHaveLength(1)
    expect(failed[0].label).toContain('legends/mid/*.webp')
    expect(failed[0].fix).toContain('legends/mid/somebody.webp')
    expect(failed[0].fix).toContain('cap sync')
  })

  it('are not asked about while the switch is on', () => {
    expect(leftOutChecks({ root, synced: false, switches: on })).toEqual([])
  })
})

describe('the line that names the build', () => {
  const scratch = mkdtempSync(join(tmpdir(), 'assert-bundle-'))
  afterAll(() => rmSync(scratch, { recursive: true, force: true }))

  /** The script on an empty bundle, with only `env` asked of the build. */
  const run = (env, args = []) => {
    const clean = { ...process.env }
    for (const key of [
      'MERCURYPITCH_API_TARGET',
      'MERCURYPITCH_CONTENTS',
      'MERCURYPITCH_OFF',
      'GITHUB_STEP_SUMMARY',
      'VITE_MERCURYPITCH_NATIVE_PLATFORM',
    ]) {
      delete clean[key]
    }
    return spawnSync(process.execPath, [SCRIPT, scratch, ...args], {
      env: { ...clean, ...env },
      encoding: 'utf8',
      timeout: 60000,
    })
  }

  it('is printed, and added to the summary it is given', () => {
    const summary = join(scratch, 'summary.md')
    const result = run({ MERCURYPITCH_API_TARGET: 'dev' }, [
      '--summary',
      summary,
    ])
    // Each switch as the store column of the table has it.
    const rows = SWITCHES.map(
      ({ name, store }) => `${name}=${store ? 'on' : 'off'}`,
    ).join(' ')
    const line = `[mercurypitch] shape: store contents, worker https://api-dev.mercurypitch.com [dev]: ${rows}`

    expect(result.stdout.split('\n')).toContain(line)
    expect(readFileSync(summary, 'utf8')).toBe(
      `- \`${line}\`, checked in ${scratch}\n`,
    )
    // The bundle is empty, so its other checks fail.
    expect(result.status).toBe(1)
  })

  it('names a build with a row turned off, and calls it "this build" in every check', () => {
    const result = run({
      MERCURYPITCH_API_TARGET: 'dev',
      MERCURYPITCH_OFF: 'KARAOKE_IMPORT',
    })

    expect(result.stdout).toContain(
      '[mercurypitch] shape: store contents less KARAOKE_IMPORT, worker https://api-dev.mercurypitch.com [dev]: KARAOKE_IMPORT=off ',
    )
    expect(result.stdout).toMatch(
      /^ok {4}dist: this build carries no the Karaoke import and Mercury Pitch Cloud, as KARAOKE_IMPORT=off says$/mu,
    )
    expect(result.stdout).toMatch(
      /^FAIL {2}dist: this build is missing sign-in or account deletion, which every build carries$/mu,
    )
    expect(result.stdout).not.toContain('the store build')
    expect(result.status).toBe(1)
  })

  it('is not printed, and the check fails, for all on the production worker', () => {
    const result = run({
      MERCURYPITCH_API_TARGET: 'production',
      MERCURYPITCH_CONTENTS: 'all',
    })

    expect(result.stdout).not.toContain('[mercurypitch] shape:')
    expect(result.stdout).toContain('FAIL  the requested contents resolve')
    expect(result.stderr).toContain('store-contents.mjs')
    expect(result.status).toBe(1)
  })
})

describe('the script, by whatever path node is given', () => {
  // With no bundle named, the script says how to call it and fails: proof
  // that its checks ran. Where they do not run, it exits 0 having printed
  // and checked nothing.
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'assert-bundle-')))
  afterAll(() => rmSync(root, { recursive: true, force: true }))

  const USAGE = 'usage: node scripts/assert-bundle.mjs <distDir>'

  /** Node, on the script at `path`, with nothing asked of it. */
  const runAt = (path) =>
    spawnSync(process.execPath, [path], { encoding: 'utf8', timeout: 60000 })

  it('runs the checks through a symlinked folder', () => {
    const linked = join(root, 'linked')
    symlinkSync(dirname(SCRIPT), linked, 'dir')

    const result = runAt(join(linked, 'assert-bundle.mjs'))

    expect(result.stderr).toContain(USAGE)
    expect(result.status).toBe(1)
  })

  it('runs the checks from a folder whose name has a space', () => {
    // A real folder, as a link would resolve to the checkout's own path,
    // which has none. The script is copied in, and the modules beside it and
    // one folder up are linked, so they load from the checkout with their
    // own imports, as is the app's node_modules, where the script finds the
    // parser it reads a chunk's strings with (vite).
    const app = join(root, 'mercury pitch')
    const scripts = join(app, 'scripts')
    mkdirSync(scripts, { recursive: true })
    copyFileSync(SCRIPT, join(scripts, 'assert-bundle.mjs'))
    symlinkSync(
      join(dirname(SCRIPT), '..', 'node_modules'),
      join(app, 'node_modules'),
      'dir',
    )
    for (const [from, to] of [
      [join(dirname(SCRIPT), '..'), app],
      [dirname(SCRIPT), scripts],
    ]) {
      for (const name of readdirSync(from)) {
        if (name.endsWith('.mjs') && name !== 'assert-bundle.mjs')
          symlinkSync(join(from, name), join(to, name))
      }
    }

    const result = runAt(join(scripts, 'assert-bundle.mjs'))

    expect(result.stderr).toContain(USAGE)
    expect(result.status).toBe(1)
  })

  it('does not run the checks when imported, with no script given to node', () => {
    const result = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '--eval',
        `await import(${JSON.stringify(pathToFileURL(SCRIPT).href)})`,
      ],
      { encoding: 'utf8', timeout: 60000 },
    )

    expect(result.stdout).toBe('')
    expect(result.status).toBe(0)
  })
})
