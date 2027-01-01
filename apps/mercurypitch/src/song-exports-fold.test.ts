// ============================================================
// The website's exports of songs, out of the app: a source guard
// ============================================================
//
// On the website a singer can put a song, a playlist or the whole library into
// a ZIP file. The app exports nothing. But the studio and its playlists are in
// both, so the windows of an export, what starts one and all that the service
// does for one fold to nothing in a native build, their words with them
// (song-exports.native.test.tsx, beside the windows). What reads an archive
// back stays: the studio's box for files asks it in both.
//
// That is right for as long as nothing in the app asks for an export: it would
// get no answer, or an empty window. So this file asks the sources on every
// run:
//
//   - A window, and what starts a playlist's export, is the website's or
//     nothing, by a ternary, never by a <Show>, which keeps its children.
//   - Each function of the service that a screen calls reads an archive back,
//     or turns a native build away before it does anything else.
//   - Who asks for an export is a list, each with why the app does not come
//     to it. A new one fails it: before adding it, ask whether the app can.

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ROOT = fileURLToPath(new URL('../../../', import.meta.url))
const read = (path: string): string => readFileSync(join(ROOT, path), 'utf8')

/** Every source file under a folder of the repository, by its path in it. */
function sources(folder: string): string[] {
  return readdirSync(join(ROOT, folder)).flatMap((name) => {
    const path = join(folder, name)
    if (statSync(join(ROOT, path)).isDirectory()) return sources(path)
    return /\.tsx?$/u.test(name) && !/\.(?:test|spec|fixture)\./u.test(name)
      ? [relative('', path)]
      : []
  })
}

const WEB = sources('src')
const SERVICE = 'src/db/services/session-export-service.ts'

/** What of the service reads an archive back, and is in the app too. */
const READS_BACK = ['importSessionsFromZip', 'inspectSessionZip', 'isZipFile']

/** The names a file takes from the service, its types aside. */
function takenFromTheService(path: string): string[] {
  const from =
    /import \{([^}]*)\} from '(?:@\/db\/services|\.)\/session-export-service'/gu
  return [...read(path).matchAll(from)].flatMap(([, names]) =>
    names
      .split(',')
      .map((name) => name.trim())
      .filter((name) => name !== ''),
  )
}

/** The functions of the service that start an export, and who calls each. */
function exportsAskedFor(): Record<string, string[]> {
  const askedFor: Record<string, string[]> = {}
  for (const path of WEB) {
    for (const name of takenFromTheService(path)) {
      if (READS_BACK.includes(name)) continue
      askedFor[name] = [...(askedFor[name] ?? []), path]
    }
  }
  return askedFor
}

/** Who asks for an export, and why the app does not come to it. */
const CALLERS: Record<string, string> = {
  'src/components/UvrSessionActions.tsx':
    'has the row for it in its menu on the website alone (canExportArchive)',
  'src/components/UvrPanel.tsx':
    'draws the two buttons for it on the website alone',
  'src/components/playlist-export-controller.ts':
    "is the website's or nothing itself",
}

/** Who draws a window of an export, and why it stays shut in the app. */
const WINDOWS: Record<string, readonly string[]> = {
  // Opened by the first two of the callers above, and by nothing else.
  SessionExportDialog: [
    'src/components/UvrPanel.tsx',
    'src/components/UvrSessionActions.tsx',
  ],
  // Folds with the gallery's other windows, as the third caller does.
  PlaylistExportDialog: ['src/components/KaraokePlaylistGallery.tsx'],
}

describe("the website's exports of songs, and the app", () => {
  it('leaves their windows, and what starts one, out by a ternary', () => {
    expect(read('src/components/SessionExportDialog.tsx')).toMatch(
      /export const SessionExportDialog: Component<SessionExportDialogProps> =\s*IS_NATIVE_BUILD\s*\?\s*\(\) => null\s*:\s*WebSessionExportDialog\n/u,
    )
    expect(read('src/components/KaraokePlaylistGallery.tsx')).toMatch(
      /\{IS_NATIVE_BUILD \? null : \(\s*<>\s*<PlaylistExportDialog\s/u,
    )
    expect(read('src/components/playlist-export-controller.ts')).toMatch(
      /export const createPlaylistExportController: typeof createWebController =\s*IS_NATIVE_BUILD\s*\?[^:]*(?::[^:]*){3}:\s*createWebController\n/u,
    )
  })

  it('turns the app away before an export does anything', () => {
    const service = read(SERVICE)
    const names = Object.keys(exportsAskedFor()).sort()
    expect(names).toEqual([
      'exportAllSessions',
      'exportGroup',
      'exportKaraokePlaylists',
      'exportSession',
      'inspectSessionLibraryExport',
      'listSessionExportStems',
    ])
    const open = names.filter(
      (name) =>
        !new RegExp(
          `export (?:async )?function ${name}\\([^{]*\\{\\n  if \\(IS_NATIVE_BUILD\\) return noExportInTheApp\\(\\)\\n`,
          'u',
        ).test(service),
    )
    expect(open).toEqual([])
  })

  it('is asked for an export where the app does not go', () => {
    const callers = new Set(Object.values(exportsAskedFor()).flat())
    expect([...callers].sort()).toEqual(Object.keys(CALLERS).sort())
  })

  it.each(Object.entries(WINDOWS))('draws %s there alone', (name, drawnBy) => {
    const tag = new RegExp(`<${name}\\b`, 'u')
    expect(WEB.filter((path) => tag.test(read(path))).sort()).toEqual(drawnBy)
  })

  it('has nothing in the app itself that asks for one', () => {
    const asks = sources('apps/mercurypitch/src').filter((path) =>
      /session-export-service|playlist-export-controller|(?:Session|Playlist)ExportDialog/u.test(
        read(path),
      ),
    )
    expect(asks).toEqual([])
  })
})
