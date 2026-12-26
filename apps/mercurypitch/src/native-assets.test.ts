// ============================================================
// The asset manifest still describes the tree it names
// ============================================================
//
// A manifest of globs has one quiet failure: an asset is renamed or deleted,
// the glob matches nothing, and the binary ships without a picture nobody
// thought to look for. `sync-native-assets.mjs` refuses to build on that and
// `assert-bundle.mjs` refuses to pass it — but both of those run only when
// somebody builds the NATIVE app, while the files these globs point at belong
// to the WEB app and move far more often than this shell does.
//
// So the same check runs here, in the suite `pnpm mercurypitch:test` runs and
// the PR gate runs for every change under `src/` — the change that is
// actually likely to move a picture.
//
// Two roots since the Karaoke room: an entry with `root: 'native'` names a
// file of this app's own native-only/ tree, not the web app's public/. Part
// of that tree is fetched at build time and never committed (the example
// stems, pinned by sha256), so it is checked as what the build will stage:
// the committed files plus the pinned ones.

import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it, vi } from 'vitest'
import { MERCURY_PRESSING_PLATE_URLS } from '@/features/progress/share-card'
import type { BackgroundDefinition, PublicBackgroundSource, } from '@/lib/backgrounds/background-catalog'
import { defaultBackground, listBackgrounds, } from '@/lib/backgrounds/background-catalog'
import { badgeArtIcons, badgeArtSrc } from '@/lib/badge-art'
// @ts-expect-error -- a plain .mjs manifest with no types, on purpose: the
// same file is read by a Vite config, by a bare-node build script that runs
// before any install, and by this test.
import { globToRegExp, listFiles, NATIVE_ASSETS, nativeAssetsFor, resolveNativeAssets, resolveNativeAssetSources, } from '../native-assets.mjs'
// @ts-expect-error -- as above.
import { KARAOKE_EXAMPLE_PINS } from '../scripts/fetch-karaoke-examples.mjs'
// @ts-expect-error -- as above.
import { SWITCHES } from '../store-contents.mjs'
import { DOORS } from './alley/alley-plate'

// The catalogue as the APP builds it: the Karaoke room's Broadway Theater is
// free and packaged there (D7 A), and a supporter room on the web.
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))

interface Entry {
  glob: string
  reason: string
  root?: 'native'
  row?: string
}

const entries = NATIVE_ASSETS as readonly Entry[]
const publicEntries = entries.filter((entry) => entry.root !== 'native')
const nativeEntries = entries.filter((entry) => entry.root === 'native')

const WEB_PUBLIC = fileURLToPath(new URL('../../../public', import.meta.url))
const NATIVE_ONLY = fileURLToPath(new URL('../native-only', import.meta.url))

/**
 * What the native-only tree holds when a build stages it: the committed
 * files, and the pinned ones the build fetches first. The test run in CI has
 * not fetched anything, so the pins stand in for the stems.
 */
const nativeOnlyFiles: readonly string[] = [
  ...new Set([
    ...(listFiles(NATIVE_ONLY) as string[]),
    ...(KARAOKE_EXAMPLE_PINS as ReadonlyArray<{ path: string }>).map(
      (pin) => pin.path,
    ),
  ]),
].sort()

/** Each native entry with the native-only files it stages. */
const nativeResolved = nativeEntries.map((entry) => {
  const glob = globToRegExp(entry.glob) as RegExp
  return { ...entry, files: nativeOnlyFiles.filter((file) => glob.test(file)) }
})

/** Every file a build stages from public/, as paths under public/. */
const publicFiles = (
  resolveNativeAssets(WEB_PUBLIC, publicEntries) as { files: string[] }
).files
/** Every file a build stages from native-only/. */
const nativeFiles = [
  ...new Set(nativeResolved.flatMap((entry) => entry.files)),
].sort()
const WORKFLOW = fileURLToPath(
  new URL(
    '../../../.github/workflows/mercurypitch-mobile.yml',
    import.meta.url,
  ),
)

describe('native asset manifest', () => {
  it('resolves every public entry against the web app public tree', () => {
    const resolved = resolveNativeAssets(WEB_PUBLIC, publicEntries) as {
      entries: Array<Entry & { files: string[] }>
      files: string[]
    }

    const empty = resolved.entries
      .filter((entry) => entry.files.length === 0)
      .map((entry) => entry.glob)

    expect(empty).toEqual([])
    // The tree really was walked. Without this the assertion above passes
    // just as happily against a public/ directory that is not there.
    expect(resolved.files.length).toBeGreaterThan(publicEntries.length)
  })

  it('resolves every native entry against what the build stages from native-only/', () => {
    expect(nativeEntries.length).toBeGreaterThan(0)
    expect(
      nativeResolved
        .filter((entry) => entry.files.length === 0)
        .map((entry) => entry.glob),
    ).toEqual([])
  })

  it('stages each entry from its own tree', () => {
    const pub = mkdtempSync(join(tmpdir(), 'mp-public-'))
    const native = mkdtempSync(join(tmpdir(), 'mp-native-'))
    writeFileSync(join(pub, 'picture.webp'), 'p')
    writeFileSync(join(native, 'song.json'), 'n')
    const sources = resolveNativeAssetSources({ public: pub, native }, [
      { glob: 'picture.webp', reason: 'a picture from public/' },
      { glob: 'song.json', root: 'native', reason: 'a file from native-only/' },
    ]) as { files: Array<{ path: string; from: string }> }
    expect(sources.files).toEqual([
      { path: 'picture.webp', from: pub },
      { path: 'song.json', from: native },
    ])
  })

  it('refuses a path both trees would provide', () => {
    const pub = mkdtempSync(join(tmpdir(), 'mp-public-'))
    const native = mkdtempSync(join(tmpdir(), 'mp-native-'))
    writeFileSync(join(pub, 'same.json'), 'p')
    writeFileSync(join(native, 'same.json'), 'n')
    expect(() =>
      resolveNativeAssetSources({ public: pub, native }, [
        { glob: 'same.json', reason: 'named from public/' },
        { glob: 'same.json', root: 'native', reason: 'and from native-only/' },
      ]),
    ).toThrow(/one source/u)
  })

  it('gives each bundle path one source', () => {
    // Both trees land at the same origin root. A path in both would ship
    // whichever copy the staging loop wrote last.
    const both = nativeFiles.filter((file) => publicFiles.includes(file))
    expect(both).toEqual([])
    expect(
      nativeFiles.filter((file) => existsSync(`${WEB_PUBLIC}/${file}`)),
    ).toEqual([])
  })

  it('gives every entry a reason, and names each glob once', () => {
    for (const entry of entries) {
      expect(entry.reason.length, entry.glob).toBeGreaterThan(20)
    }

    const globs = entries.map((entry) => entry.glob)
    expect(new Set(globs).size).toBe(globs.length)
  })

  it('keeps a single star inside one path segment', () => {
    // The manifest leans on exactly this: `legends/*.webp` is the 31 masters
    // and `legends/mid/*.webp` is the 31 downscales, as two entries with two
    // byte counts. A matcher that let `*` cross a `/` would silently fold the
    // second tier into the first.
    const masters = globToRegExp('legends/*.webp') as RegExp

    expect(masters.test('legends/adele.webp')).toBe(true)
    expect(masters.test('legends/mid/adele.webp')).toBe(false)
    expect(masters.test('legends/adele.png')).toBe(false)
    expect(masters.test('other/legends/adele.webp')).toBe(false)
  })

  it('crosses segments only for a double star', () => {
    const deep = globToRegExp('legends/**/*.webp') as RegExp

    expect(deep.test('legends/mid/adele.webp')).toBe(true)
    expect(deep.test('legends/adele.webp')).toBe(true)
  })

  it('reads a dot as a dot, not as any character', () => {
    const mark = globToRegExp('brand-mark.svg') as RegExp

    expect(mark.test('brand-mark.svg')).toBe(true)
    expect(mark.test('brand-markXsvg')).toBe(false)
  })
})

describe('the pictures an open door ends on', () => {
  // A door's open grows into its room's own picture (alley-entry.ts), and a
  // room whose picture is not in the binary draws none: the Ear Lab's
  // portrait file was never listed, so on a phone held upright the room had
  // no photograph and the open had nothing to end on (device round 4).
  // Every file of each open door's default room, in both orientations and
  // at every density the catalogue names, has to ship.
  const shipped = new Set([...publicFiles, ...nativeFiles])
  const rooms = DOORS.flatMap((door) =>
    door.roomBackground === null
      ? []
      : [[door.key, door.roomBackground.surface] as const],
  )

  it('has an open door to check', () => {
    expect(rooms.map(([key]) => key)).toEqual(['ear', 'karaoke', 'sing'])
  })

  /** Every file a public room names, as a path under public/. */
  const filesOf = (background: BackgroundDefinition): string[] => {
    expect(background.assetSource.kind, background.id).toBe('public')
    const source = background.assetSource as PublicBackgroundSource
    return [
      source.landscape,
      source.landscape2x,
      source.portrait,
      source.portrait2x,
    ].flatMap((file) => (file === undefined ? [] : [file.replace(/^\//u, '')]))
  }

  it.each(rooms)('%s: its default room ships whole', (_, surface) => {
    const files = filesOf(defaultBackground(surface))
    expect(files.length).toBeGreaterThan(1)
    expect(files.filter((file) => !shipped.has(file))).toEqual([])
  })

  // The room is the player's to choose, not only its default: any free room
  // of the surface can be picked in the app, and the open ends on whichever
  // is chosen. The Glasshouse Bench was never listed, so choosing it left the
  // Ear Lab door opening onto no picture, back to the plate's grow (device
  // round 4). Supporter rooms come from the server and are never bundled.
  // The Piano and Guitar rooms offer theirs in a sheet as well, though their
  // doors end on the plate: nine of their eleven pictures were not listed,
  // nor the Piano's own held upright, so the sheet drew broken images and the
  // Piano room no picture at all.
  it.each([
    ...rooms,
    ['piano', 'piano'] as const,
    ['guitar', 'guitar'] as const,
  ])('%s: every free room it can be given ships whole', (_, surface) => {
    const free = listBackgrounds(surface).filter(
      (background) => background.access.kind === 'free',
    )
    expect(free.length).toBeGreaterThan(0)
    const missing = free.flatMap((background) =>
      filesOf(background)
        .filter((file) => !shipped.has(file))
        .map((file) => `${background.id}: ${file}`),
    )
    expect(missing).toEqual([])
  })
})

describe("the pictures the Karaoke room's stage draws", () => {
  // The stage's sing pill is a picture, not an icon: GuideVocalMic asks for
  // /mic/guide-vocal-on.webp and -off.webp by absolute path. The bundle did
  // not carry them, and a path the bundle lacks is answered with the app's
  // index.html, so the pill drew a broken-image glyph in every frame of both
  // builds and nothing failed (review V1). The probe now fails on it; this
  // is the same check before a build.
  const shipped = new Set([...publicFiles, ...nativeFiles])
  const source = readFileSync(
    fileURLToPath(
      new URL(
        '../../../src/components/mobile/GuideVocalMic.tsx',
        import.meta.url,
      ),
    ),
    'utf8',
  )
  const asked = [...source.matchAll(/'\/([^']+\.webp)'/gu)].map(
    (match) => match[1],
  )

  it('names both states of the pill', () => {
    expect(asked.sort()).toEqual([
      'mic/guide-vocal-off.webp',
      'mic/guide-vocal-on.webp',
    ])
  })

  it('ships every picture the pill asks for', () => {
    expect(asked.filter((file) => !shipped.has(file))).toEqual([])
  })
})

describe('the native build, when a shipped file changes', () => {
  // The manifest's header asks for every file it ships to be in the mobile
  // workflow's `changed-paths-regex`, or a change to the art never runs the
  // build that asserts the art is there. It lists the Ear Lab's pictures one
  // by one, so a new room there has to be added to it, and nothing checked
  // that it was. Pull requests no longer run that workflow (30 Oct 2026), so
  // its pull_request `paths:` filter, once checked here too, is gone.
  const workflow = readFileSync(WORKFLOW, 'utf8')
  const files = [
    ...publicFiles.map((file) => `public/${file}`),
    ...nativeFiles.map((file) => `apps/mercurypitch/native-only/${file}`),
  ]

  it('has files to check', () => {
    expect(files.length).toBeGreaterThan(entries.length)
    expect(files.some((file) => file.startsWith('apps/'))).toBe(true)
  })

  it('runs for every one of them, by changed-paths-regex', () => {
    const source = /changed-paths-regex: '([^']+)'/u.exec(workflow)?.[1]
    expect(source).toBeDefined()
    const changed = new RegExp(source!, 'u')
    expect(files.filter((file) => !changed.test(file))).toEqual([])
  })
})

describe('the pictures Progress draws', () => {
  // TestFlight build 451 (owner, 2 Oct 2026): Progress drew no medallions, no
  // league trophy, no Atlas and no share plate. Each is named by absolute URL
  // into public/, most of them built at runtime from a row the worker sends,
  // and none was in the manifest. The probe (probe-progress.mjs) catches it
  // in a built bundle; this catches it before one.
  const shipped = new Set(publicFiles)
  const read = (path: string): string =>
    readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8')
  const unshipped = (urls: readonly string[]): string[] =>
    urls.filter((url) => !shipped.has(url.replace(/^\//u, '')))

  it('ships every medallion a badge or achievement icon can name', () => {
    const urls = (badgeArtIcons() as string[]).map(
      (icon) => badgeArtSrc(icon) as string,
    )
    expect(urls.length).toBeGreaterThan(40)
    expect(unshipped(urls)).toEqual([])
  })

  it('ships the trophy of every rung', () => {
    // Progress draws the singer's own rung (1 to 6); the Leaderboard's
    // ladder draws all seven, the mystery rung included.
    const rungs = [
      ...read(
        '../../../workers/db-worker/migrations/0005_leagues.sql',
      ).matchAll(/'(\/leagues\/[^']+\.webp)', (?:'[^']*'|NULL), [01],/gu),
    ].map((match) => match[1])
    expect(rungs).toHaveLength(7)
    expect(unshipped(rungs)).toEqual([])
  })

  it('ships the Atlas plate and the share plate', () => {
    const css = read('../../../src/features/progress/ProgressPage.module.css')
    const plates = [
      ...[...css.matchAll(/url\('(\/[^']+)'\)/gu)].map((match) => match[1]),
      ...Object.values(MERCURY_PRESSING_PLATE_URLS),
    ]
    expect(plates).toContain('/progress/resonance-atlas.webp')
    expect(unshipped(plates)).toEqual([])
  })
})

describe('the pictures the Leaderboard draws', () => {
  // Reached from Progress's league card ("Open Leaderboard"), and as blank
  // on build 451: the veiled trophy for the rungs above the singer's, and
  // the podium's three places. Both are named in the component's source by
  // absolute path, so read them from there, as the sing pill's check does.
  const shipped = new Set(publicFiles)
  const source = readFileSync(
    fileURLToPath(
      new URL(
        '../../../src/components/CommunityLeaderboard.tsx',
        import.meta.url,
      ),
    ),
    'utf8',
  )
  const asked = [
    ...new Set(
      [...source.matchAll(/'\/([^']+\.webp)'/gu)].map((match) => match[1]),
    ),
  ].sort()

  it('names the veiled trophy and the three podium places', () => {
    expect(asked).toEqual([
      'leaderboard/place-1.webp',
      'leaderboard/place-2.webp',
      'leaderboard/place-3.webp',
      'leagues/locked.webp',
    ])
  })

  it('ships every picture it names', () => {
    expect(asked.filter((file) => !shipped.has(file))).toEqual([])
  })
})

// Some pictures belong to a row of store-contents.mjs, and leave the app with
// it. The build stages this list (sync-native-assets.mjs), and assert-bundle
// holds the bundle to it both ways.
describe('the pictures that belong to a switch', () => {
  const globs = (switches?: Record<string, boolean>): string[] =>
    (nativeAssetsFor(switches) as Entry[]).map((entry) => entry.glob)
  const portraits = [
    'legends/*.webp',
    'legends/thumbs/*.webp',
    'legends/mid/*.webp',
  ]
  const instrumentRooms = [
    'piano-night/afterglow-studio-portrait.webp',
    'piano-night/morning-conservatory-*.webp',
    'piano-night/nocturne-studio-*.webp',
    'piano-night/brick-practice-loft-*.webp',
    'piano-night/quiet-music-library-*.webp',
    'piano-night/ambient-led-studio-*.webp',
    'guitar-night/valve-corner.webp',
    'guitar-night/blue-hour-roof.webp',
    'guitar-night/daylight-loft.webp',
    'guitar-night/midnight-canyon-*.webp',
  ]

  it("are the portraits, in all three sizes, and the two rooms' pictures", () => {
    expect(
      entries
        .filter((entry) => entry.row !== undefined)
        .map(({ glob, row }) => [glob, row]),
    ).toEqual([
      ...portraits.map((glob) => [glob, 'LEGEND_PORTRAITS']),
      ...instrumentRooms.map((glob) => [glob, 'PIANO_GUITAR']),
    ])
  })

  it('name rows the table has', () => {
    const rows = (SWITCHES as ReadonlyArray<{ name: string }>).map(
      ({ name }) => name,
    )
    for (const { glob, row } of entries) {
      if (row !== undefined) expect(rows, glob).toContain(row)
    }
  })

  it('are all staged with the switch on, and when nobody says', () => {
    expect(globs({ LEGEND_PORTRAITS: true, PIANO_GUITAR: true })).toEqual(
      entries.map((entry) => entry.glob),
    )
    expect(globs()).toEqual(entries.map((entry) => entry.glob))
  })

  it('stay out with the switch off, and nothing else does', () => {
    expect(globs({ LEGEND_PORTRAITS: false })).toEqual(
      entries
        .map((entry) => entry.glob)
        .filter((glob) => !portraits.includes(glob)),
    )
    const { files } = resolveNativeAssets(
      WEB_PUBLIC,
      nativeAssetsFor({ LEGEND_PORTRAITS: false }),
    ) as { files: string[] }
    expect(files.filter((file) => file.startsWith('legends/'))).toEqual([])
    expect(files.length).toBeGreaterThan(20)
  })

  it("leave the Home rail's two pictures in a build without the rooms", () => {
    expect(globs({ PIANO_GUITAR: false })).toEqual(
      entries
        .map((entry) => entry.glob)
        .filter((glob) => !instrumentRooms.includes(glob)),
    )
    const { files } = resolveNativeAssets(
      WEB_PUBLIC,
      nativeAssetsFor({ PIANO_GUITAR: false }),
    ) as { files: string[] }
    expect(
      files.filter((file) => /^(?:piano|guitar)-night\//u.test(file)),
    ).toEqual([
      'guitar-night/velvet-rehearsal.webp',
      'piano-night/afterglow-studio-landscape.webp',
    ])
  })
})
