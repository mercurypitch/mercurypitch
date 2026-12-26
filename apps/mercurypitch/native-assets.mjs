// ============================================================
// Native asset manifest — which public/ files ship inside the binary
// ============================================================
//
// The native bundle is deliberately NOT the web app's public/ tree. That tree
// is 37 MB of room photography, night-app packs, drum kits and legend masters,
// and a store binary carrying all of it would pay for eleven rooms V1-1 never
// opens. So `dist` was index.html + assets/ + models/ + ort/ and nothing else.
//
// Which is why the first TestFlight build (mp-v0.1.0, 11 Sep 2026) came up
// with no twin portrait, no character art and no room covers: every one of
// those is an ABSOLUTE URL into public/ — `/legends/mid/adele.webp`,
// `characters/aria_idle.svg`, `url('/jam/room-stage.webp')` — written by code
// the native shell shares with the web app through the `@` alias, and there
// was nothing behind any of them. Nothing failed loudly; images just did not
// arrive.
//
// This file is the middle answer between "ship nothing" and "ship 37 MB": a
// named list of what the V1-1 surfaces actually reference, each with the
// reason beside it so the next person can tell a needed file from an inherited
// one. `scripts/sync-native-assets.mjs` stages the matches into the build's
// publicDir before Vite copies it; `scripts/assert-bundle.mjs` re-resolves the
// same list against `dist` and fails when an entry matched nothing.
//
// Adding an entry:
//   - It must be reachable from a V1-1 surface. "A later phase will want it"
//     is what turns a manifest back into a copy of public/.
//   - Write the narrowest glob that covers the surface. `legends/*.webp` does
//     not reach into `legends/mid/`; a single `*` never crosses a `/`.
//   - Say WHY in one line, and name the module that reads it. A manifest whose
//     entries cannot be traced back to a caller cannot be pruned later.
//   - Add the source prefix to `changed-paths-regex` in
//     `.github/workflows/mercurypitch-mobile.yml`, or a change to the art
//     will not re-run the build that asserts the art is there.
//
// NOT here, on purpose: a fetched tier. Everything below is bundled, which is
// what makes a cold offline first run show the same pictures as a warm one.
// Fetching the rest from the web origin is a separate decision because it
// needs the native Content-Security-Policy to allow `img-src` for that origin
// (task A6), and A6 has not settled which origin is compiled in.
//
// TWO ROOTS. Almost every entry names a file of the web app's public/ tree,
// because the code that asks for it is shared with the web app. A few files
// belong to this app alone: the Karaoke room's example songs (25 MiB the web
// app streams from R2 instead, and must not start deploying). Those entries
// say `root: 'native'` and resolve against `native-only/`, which is served at
// the same `/` — a bundle has one origin root, whichever tree a file came
// from, and one path may come from only one of them.

import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

/**
 * One manifest entry.
 *
 * @typedef {object} NativeAssetEntry
 * @property {string} glob Path glob relative to the entry's root: the
 *   repository's `public/`, or this app's `native-only/` for `root: 'native'`.
 * @property {string} reason One line: which surface needs it, and where.
 * @property {'native'} [root] Staged from `native-only/`, not `public/`: a
 *   file only the native app serves.
 * @property {string} [row] The row of store-contents.mjs these files belong
 *   to: a build with that row off leaves them out. Without one, every build
 *   has them.
 */

/**
 * Where the two tiers are staged from.
 *
 * @typedef {object} NativeAssetRoots
 * @property {string} public The web app's public/ tree.
 * @property {string} native This app's native-only/ tree.
 */

/** @type {readonly NativeAssetEntry[]} */
export const NATIVE_ASSETS = [
  // ── Boot ─────────────────────────────────────────────────────
  //
  // The app has no opening curtain and no First Light (S4): it launches on
  // its own ground with the mark, and the alley is the welcome. The curtain's
  // first-light plates and First Light's sky are therefore not listed.
  {
    glob: 'brand-mark.svg',
    reason:
      'The Meniscus mark in the boot lockup (src/App.tsx) and the alley top (apps/mercurypitch/src/alley/RoomsAlley.tsx); the shipped master, never an inlined copy.',
  },

  // ── The twin, and the voiceprint art that carries it ─────────
  {
    glob: 'legends/*.webp',
    row: 'LEGEND_PORTRAITS',
    reason:
      'Twin portraits at 928px: the reveal card (src/features/mirror/RevealCard.tsx) and the voiceprint image the share sheet and BeatPrints draw (src/features/mirror/voiceprint-share.ts).',
  },
  {
    glob: 'legends/thumbs/*.webp',
    row: 'LEGEND_PORTRAITS',
    reason:
      'The same portraits at 120px: the voiceprint rows in Settings -> Your voice (src/components/account/VoiceSection.tsx), which is where a twin is looked at again.',
  },
  {
    glob: 'favicon.svg',
    reason:
      'The mark in the Voice Constellation topbar (src/features/voice-constellation/VoiceConstellationSurface.tsx) — a different file from brand-mark.svg, and the only place the app asks for it.',
  },
  {
    glob: 'legends/mid/*.webp',
    row: 'LEGEND_PORTRAITS',
    reason:
      'The same portraits at 360px: the onboarding twin and keep beats (src/features/onboarding/beats/BeatTwin.tsx, BeatKeep.tsx), the progress card and the profile row.',
  },

  // ── Character art ────────────────────────────────────────────
  {
    glob: 'characters/*.svg',
    reason:
      'The nine practice guides: the picker (src/components/CharacterIcons.tsx), the practice header avatar (src/App.tsx) and the Jam chat widget.',
  },

  // ── The guided exercise loop ─────────────────────────────────
  {
    glob: 'exercises/examples/*.mp3',
    reason:
      "The coach's spoken example a guided exercise offers: the catalogue names it by absolute URL (src/features/zen/exercise-catalog.ts) and the example button plays it and draws its waveform (src/features/zen/ZenPitchStage.tsx).",
  },

  // ── Home rail and the onboarding Map ─────────────────────────
  //
  // Only the covers drawn from a photograph are listed. Practice, Exercises,
  // Analysis and the Ascent draw their own vector art inside the bundle, so
  // they need no cover here.
  {
    glob: 'karaoke-night-stage.webp',
    reason:
      'Home rail and the onboarding Map: the Karaoke cover (src/features/home/DestinationGallery.module.css).',
  },
  {
    glob: 'jam/room-stage.webp',
    reason:
      'Home rail and the onboarding Map: the Jam cover (src/features/home/DestinationGallery.module.css).',
  },
  {
    glob: 'piano-night/afterglow-studio-landscape.webp',
    reason:
      'Home rail: the Piano Night room photo (src/features/home/DestinationGallery.tsx).',
  },
  {
    glob: 'ear-lab/regulator-room-landscape.webp',
    reason:
      'Home rail: the Ear Lab room photo (src/features/home/DestinationGallery.tsx).',
  },
  {
    glob: 'guitar-night/velvet-rehearsal.webp',
    reason:
      'Home rail: the Guitar Night room photo (src/features/home/DestinationGallery.tsx).',
  },
  {
    glob: 'drum-night/pocket-console-landscape.webp',
    reason:
      'Home rail: the Drum Night room photo (src/features/home/DestinationGallery.tsx).',
  },

  // ── The Sing room's covers ───────────────────────────────────
  //
  // Three free covers, each in all four variants: the Retro Analog Studio the
  // owner chose (S4, 23 Sep 2026) and two more beside it in the room's picker.
  // The whole folder ships because nothing else lives there: supporter covers
  // come from the server and never sit under public/.
  {
    glob: 'sing/*.webp',
    reason:
      "The Sing room's three free covers in all four variants — the room IS the chosen photograph, and the trace is drawn on a transparent canvas over it (src/features/sing-room/SingRoomStage.tsx via the 'sing' surface in src/lib/backgrounds/background-catalog.ts), picked in the room's picker. Portrait and landscape both ship: a phone held sideways picks the other one.",
  },

  // ── The Ear Lab's own room ───────────────────────────────────
  //
  // The landscape file above ships for the Home rail. This is the room
  // itself held upright: without it the Ear Lab drew no photograph on a
  // phone in portrait, and a door's open had no picture to end on (device
  // round 4).
  {
    glob: 'ear-lab/regulator-room-portrait.webp',
    reason:
      "The Regulator Room in portrait, the Ear Lab's default room: the room draws it on its [data-room-background] (src/features/ear-lab/EarRoomShell.tsx via the 'ear' surface in src/lib/backgrounds/background-catalog.ts), and the Ear Lab door's open ends on it (apps/mercurypitch/src/alley/alley-entry.ts).",
  },

  // ── The Ear Lab's other free room ────────────────────────────
  //
  // A free room is the player's to pick, and the Ear Lab has two. The
  // Glasshouse Bench was never listed, so picked in the app it drew no
  // photograph, and the door's open, which ends on the room's own picture,
  // fell back to the plate's grow (device round 4). Both orientations: a
  // phone held sideways picks the other one.
  {
    glob: 'ear-lab/glasshouse-bench-landscape.webp',
    reason:
      "The Glasshouse Bench on its side, the Ear Lab's second free room: the room draws the one picked on its [data-room-background] (src/features/ear-lab/EarRoomShell.tsx via the 'ear' surface in src/lib/backgrounds/background-catalog.ts), and the Ear Lab door's open ends on it (apps/mercurypitch/src/alley/alley-entry.ts).",
  },
  {
    glob: 'ear-lab/glasshouse-bench-portrait.webp',
    reason:
      'The Glasshouse Bench held upright: the same room, drawn and opened onto the same way as its landscape file above.',
  },

  // ── The Piano and Guitar rooms' pictures ─────────────────────
  //
  // Each room is drawn before a picture the player picks, and its sheet
  // offers every free one of its surface. The two listed above for the Home
  // rail are the default rooms on their side; these are the Piano's held
  // upright and the other nine rooms, both ways where a room has both. A row
  // of their own: a build without the two rooms has nothing that draws them.
  {
    glob: 'piano-night/afterglow-studio-portrait.webp',
    row: 'PIANO_GUITAR',
    reason:
      "The Afterglow Studio held upright, the Piano room's default picture: the room draws it on its ground (src/features/instrument-rooms/ui/InstrumentRoomFrame.tsx via the 'piano' surface in src/lib/backgrounds/background-catalog.ts).",
  },
  {
    glob: 'piano-night/morning-conservatory-*.webp',
    row: 'PIANO_GUITAR',
    reason:
      "The Morning Conservatory in both orientations: a free room of the 'piano' surface, picked in the room's picture sheet (src/features/backgrounds/RoomPictureSheet.tsx).",
  },
  {
    glob: 'piano-night/nocturne-studio-*.webp',
    row: 'PIANO_GUITAR',
    reason:
      "The Nocturne Studio in both orientations: a free room of the 'piano' surface, picked in the room's picture sheet.",
  },
  {
    glob: 'piano-night/brick-practice-loft-*.webp',
    row: 'PIANO_GUITAR',
    reason:
      "The Brick Practice Loft in both orientations: a free room of the 'piano' surface, picked in the room's picture sheet.",
  },
  {
    glob: 'piano-night/quiet-music-library-*.webp',
    row: 'PIANO_GUITAR',
    reason:
      "The Quiet Music Library in both orientations: a free room of the 'piano' surface, picked in the room's picture sheet.",
  },
  {
    glob: 'piano-night/ambient-led-studio-*.webp',
    row: 'PIANO_GUITAR',
    reason:
      "The Ambient LED Studio in both orientations: a free room of the 'piano' surface, picked in the room's picture sheet.",
  },
  {
    glob: 'guitar-night/valve-corner.webp',
    row: 'PIANO_GUITAR',
    reason:
      "The Valve Corner, one file for both orientations: a free room of the 'guitar' surface, picked in the room's picture sheet (src/features/backgrounds/RoomPictureSheet.tsx).",
  },
  {
    glob: 'guitar-night/blue-hour-roof.webp',
    row: 'PIANO_GUITAR',
    reason:
      "The Blue-hour Roof, one file for both orientations: a free room of the 'guitar' surface, picked in the room's picture sheet.",
  },
  {
    glob: 'guitar-night/daylight-loft.webp',
    row: 'PIANO_GUITAR',
    reason:
      "The Daylight Loft, one file for both orientations: a free room of the 'guitar' surface, picked in the room's picture sheet.",
  },
  {
    glob: 'guitar-night/midnight-canyon-*.webp',
    row: 'PIANO_GUITAR',
    reason:
      "The Midnight Canyon in both orientations: a free room of the 'guitar' surface, picked in the room's picture sheet.",
  },

  // ── The alley: the Rooms tab and the welcome (S4) ───────────
  //
  // Bundled at full quality on purpose (owner, 23 Sep 2026): the alley is the
  // first thing a fresh install draws, so it cannot wait on a network.
  {
    glob: 'rooms/alley/night-rooms-hero*.webp',
    reason:
      'The night alley plate at 1x and 2x, upright and on its side — the Rooms tab and the first-run welcome ARE these pictures, one for each way the phone is held, and every door quad is measured on them (apps/mercurypitch/src/alley/alley-plate.ts).',
  },
  {
    glob: 'rooms/alley/retro-analog-studio-portrait-loop.mp4',
    reason:
      'The tape-reel loop the Sing door plays inside its doorway when it is selected, and carries into the room on Enter (apps/mercurypitch/src/alley/RoomsAlley.tsx).',
  },
  {
    glob: 'rooms/alley/*-ambient-take2-loop.m4a',
    reason:
      'The two room ambients a selected Sing or Ear Lab door fades in, decoded into a looping buffer (apps/mercurypitch/src/alley/alley-audio.ts).',
  },

  // ── The Karaoke room's example songs (native-only/) ─────────
  //
  // Three songs by Josh Woodward, CC BY 4.0, so a first launch with no
  // network has something to sing (plan S8 §8, D13 A). The stems are fetched
  // from R2 and pinned by sha256 (scripts/fetch-karaoke-examples.mjs), never
  // committed; the manifest beside them is committed.
  {
    glob: 'karaoke/examples/manifest.json',
    root: 'native',
    reason:
      "The examples' titles, credits, durations and lyrics: the room seeds its library from it before it ever asks the server (src/features/karaoke-night/bundled-examples.ts).",
  },
  {
    glob: 'karaoke/examples/*/notes.json',
    root: 'native',
    reason:
      "Each example's notes, generated on a desktop by the mixer's own analysis (scripts/generate-karaoke-example-notes.mjs): a phone cannot analyse a streamed vocal (audit K1), and the seed stores them where the mixer's loadCachedAnalysis looks (src/features/karaoke-night/bundled-notes.ts).",
  },
  {
    glob: 'karaoke/examples/*/*.m4a',
    root: 'native',
    reason:
      'The six example stems the manifest names, played from the bundle by the Karaoke room (src/features/karaoke-room) through the streamed mixer.',
  },

  // ── The Karaoke stage's sing pill ────────────────────────────
  //
  // The zen stage's guide-vocal control is a lit stage microphone, drawn as a
  // picture in two states and asked for by absolute path. Without these the
  // pill drew a broken-image glyph in every frame (review V1).
  {
    glob: 'mic/guide-vocal-*.webp',
    reason:
      "The sing pill's microphone, on and muted: GuideVocalMic (src/components/mobile/GuideVocalMic.tsx) draws it on the zen stage the Karaoke room hosts (src/components/KaraokeMobileStage.tsx).",
  },

  // ── The Karaoke room's pictures ──────────────────────────────
  //
  // The Broadway Theater is the room's own picture in the app (plan S8, D7
  // A): free here, while the web keeps it a supporter room delivered from
  // the server, so its files live in native-only/ and never reach the web's
  // public/. Cut from the 4K masters by the premium pipeline's recipe
  // (landscape-2k 2048 x 1152 and portrait-2k 1440 x 2560, WebP q90).
  {
    glob: 'karaoke/broadway-theater-*.webp',
    root: 'native',
    reason:
      "The Broadway Theater in both orientations, the Karaoke room's default picture: the room draws it on its [data-room-background] (src/features/karaoke-room/KaraokeRoomStage.tsx via the 'karaoke' surface in src/lib/backgrounds/background-catalog.ts), and the Karaoke door's open ends on it (apps/mercurypitch/src/alley/alley-entry.ts).",
  },
  {
    glob: 'karaoke-night/tokyo-cyber-*.webp',
    reason:
      "Tokyo Cyber in both orientations, the Karaoke room's other free picture: the chip's picker offers every free room of the 'karaoke' surface (src/lib/backgrounds/background-catalog.ts), and a picked room the bundle did not carry would draw nothing offline.",
  },

  // ── Progress ─────────────────────────────────────────────────
  //
  // TestFlight build 451 (owner, 2 Oct 2026): the medallions, the league
  // trophy, the Atlas and the share card's plate all drew nothing, because
  // none of them was listed. Progress names every one by absolute URL, most
  // of them built at runtime from a row the worker sends, so no bundler saw
  // them. probe-progress.mjs opens the page with a record on it and fails on
  // any picture it names that the bundle does not serve.
  {
    glob: 'badges/*.webp',
    reason:
      "Every badge and achievement medallion, 192px: built from the row's icon (badgeArtSrc in src/lib/badge-art.ts) for the milestone strip (src/features/progress/progress-view-model.ts) and the cabinet (src/features/progress/cabinet-view.ts). The seed's definitions name all 46, earned or not.",
  },
  ...[1, 2, 3, 4, 5, 6].map((rank) => ({
    glob: `leagues/l${rank}.webp`,
    reason: `The rung ${rank} trophy: the worker's leagues row names it as trophyAsset (workers/db-worker/migrations/0005_leagues.sql), and both the Progress league card (buildLeague in src/features/progress/progress-view-model.ts) and the Leaderboard's ladder (src/components/CommunityLeaderboard.tsx) draw it as-is. The -badge pins are drawn nowhere.`,
  })),
  {
    glob: 'progress/resonance-atlas.webp',
    reason:
      "The Resonance Atlas plate behind the page's opening chapter: a CSS background (src/features/progress/ProgressPage.module.css).",
  },
  {
    glob: 'progress/mercury-pressing.webp',
    reason:
      'The Pressing plate the share studio draws its card on, loaded into a canvas with new Image() (MERCURY_PRESSING_PLATE_URL in src/features/progress/share-card.ts).',
  },

  // ── The Leaderboard ──────────────────────────────────────────
  //
  // Same round, same cause: the Progress league card's "Open Leaderboard"
  // leads here, and its ladder and podium drew nothing. The medallions its
  // Legends view draws for past weeks' places are the badges/*.webp above.
  {
    glob: 'leagues/l7.webp',
    reason:
      "The mystery rung's trophy: the Leaderboard's ladder always draws it, a mystery rung counting as revealed (rungRevealed in src/components/CommunityLeaderboard.tsx). Progress never does: nobody stands in l7.",
  },
  {
    glob: 'leagues/locked.webp',
    reason:
      "The veiled trophy the Leaderboard's ladder draws for every rung above the singer's own (LOCKED_TROPHY in src/components/CommunityLeaderboard.tsx).",
  },
  {
    glob: 'leaderboard/place-*.webp',
    reason:
      "The podium's three places, 384px, full-bleed behind the top three of the Global and Friends boards (PODIUM_MEDALS in src/components/CommunityLeaderboard.tsx).",
  },

  // ── The system's media controls ──────────────────────────────
  //
  // The picture Android's media player draws behind a playing song (the
  // notification and the shade, centre-cropped under a dark scrim) and the
  // iOS lock screen shows beside it. One for every song until songs carry
  // their own. 768 x 768 WebP q90: Android scales session artwork down to
  // 320dp a side anyway, 640 px on a 2x tablet.
  {
    glob: 'now-playing.webp',
    root: 'native',
    reason:
      "The system media controls' picture for every song: the device names it with each song it reports (NOW_PLAYING_ARTWORK in apps/mercurypitch/src/infrastructure/native-device.ts), and setNowPlaying reads it into the media session as data (packages/mobile-runtime/src/artwork-data.ts).",
  },
]

/** Characters a glob segment may contain that a RegExp would read as syntax. */
const REGEXP_SPECIAL = /[.+?^${}()|[\]\\]/gu

/**
 * A glob as a RegExp over slash-separated relative paths.
 *
 * `*` matches within one segment, `**` across segments. That distinction is
 * the whole reason this is hand-written rather than `fs.globSync`: the
 * manifest leans on `legends/*.webp` meaning the 31 masters and NOT the 31
 * more inside `legends/mid/`, and a matcher that let `*` cross a `/` would
 * quietly double the tier.
 */
export function globToRegExp(glob) {
  let source = ''
  let index = 0

  while (index < glob.length) {
    if (glob.startsWith('**/', index)) {
      source += '(?:[^/]+/)*'
      index += 3
      continue
    }
    if (glob.startsWith('**', index)) {
      source += '.*'
      index += 2
      continue
    }
    if (glob[index] === '*') {
      source += '[^/]*'
      index += 1
      continue
    }
    source += glob[index].replace(REGEXP_SPECIAL, '\\$&')
    index += 1
  }

  return new RegExp(`^${source}$`, 'u')
}

/**
 * Every file under `root`, as paths relative to it, with `/` separators.
 *
 * Missing directory means no files, so a caller can ask about a bundle root
 * that a build never produced and get an empty answer rather than a throw.
 *
 * @param {string} root
 * @returns {string[]}
 */
export function listFiles(root) {
  /**
   * @param {string} dir
   * @param {string} prefix
   * @returns {string[]}
   */
  const walk = (dir, prefix) => {
    /** @type {string[]} */
    const out = []
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const rel = prefix === '' ? entry.name : `${prefix}/${entry.name}`
      if (entry.isDirectory()) out.push(...walk(join(dir, entry.name), rel))
      else out.push(rel)
    }
    return out
  }

  if (!existsSync(root)) return []
  return walk(root, '').sort()
}

/**
 * Resolve the whole manifest against ONE directory: a bundle root, where both
 * tiers have landed side by side, or a `manifest` narrowed to one tier and
 * that tier's tree. The sources side runs the same globs over the same
 * matcher (`resolveNativeAssetSources`), which is the point: an entry that
 * resolved to four files on the way in has to resolve to four on the way out.
 *
 * @param {string} root
 * @param {readonly NativeAssetEntry[]} [manifest]
 * @returns {{ entries: Array<NativeAssetEntry & { files: string[] }>, files: string[] }}
 */
export function resolveNativeAssets(root, manifest = NATIVE_ASSETS) {
  const all = listFiles(root)
  const entries = manifest.map((entry) => {
    const pattern = globToRegExp(entry.glob)
    return { ...entry, files: all.filter((file) => pattern.test(file)) }
  })

  const seen = new Set()
  for (const entry of entries) for (const file of entry.files) seen.add(file)

  return { entries, files: [...seen].sort() }
}

/**
 * The entries a build stages: all of them, less those whose row it has off.
 *
 * @param {Record<string, boolean>} [switches] The build's switches
 *   (resolveContents in store-contents.mjs). Left out, every entry.
 * @returns {readonly NativeAssetEntry[]}
 */
export function nativeAssetsFor(switches = {}) {
  return NATIVE_ASSETS.filter(
    ({ row }) => row === undefined || switches[row] !== false,
  )
}

/**
 * Resolve the manifest against the trees it is staged FROM: each entry
 * against its own root. What `resolveNativeAssets` is to a bundle, this is to
 * the sources: sync-native-assets.mjs copies from here, and assert-bundle.mjs
 * checks that every file named here arrived.
 *
 * One bundle path, one source: a path both trees would provide is refused,
 * because which copy won would depend on the order of a loop.
 *
 * @param {NativeAssetRoots} roots
 * @param {readonly NativeAssetEntry[]} [manifest]
 * @returns {{ entries: Array<NativeAssetEntry & { files: string[] }>, files: Array<{ path: string, from: string }> }}
 */
export function resolveNativeAssetSources(roots, manifest = NATIVE_ASSETS) {
  const listed = {
    public: listFiles(roots.public),
    native: listFiles(roots.native),
  }
  const entries = manifest.map((entry) => {
    const pattern = globToRegExp(entry.glob)
    const tier = entry.root === 'native' ? 'native' : 'public'
    return {
      ...entry,
      files: listed[tier].filter((file) => pattern.test(file)),
    }
  })

  /** @type {Map<string, string>} */
  const from = new Map()
  for (const entry of entries) {
    const dir = entry.root === 'native' ? roots.native : roots.public
    for (const file of entry.files) {
      const already = from.get(file)
      if (already !== undefined && already !== dir) {
        throw new Error(
          `[native-assets] ${file} is named from both ${already} and ${dir}. A bundle has one origin root: give the file one source.`,
        )
      }
      from.set(file, dir)
    }
  }

  return {
    entries,
    files: [...from.keys()]
      .sort()
      .map((path) => ({ path, from: /** @type {string} */ (from.get(path)) })),
  }
}

/**
 * Total size in bytes of `files`, read relative to `root`.
 *
 * @param {string} root
 * @param {readonly string[]} files
 */
export function totalBytes(root, files) {
  let bytes = 0
  for (const file of files) bytes += statSync(join(root, file)).size
  return bytes
}
