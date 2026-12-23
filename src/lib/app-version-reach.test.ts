// ============================================================
// The web never carries the version floor: who may read app-version.ts
// ============================================================
//
// src/lib/app-version.ts names the header a native build sends, the route it
// asks and the answer that refuses it. The db-worker compiles it in, and the
// native app's own source (apps/mercurypitch/src) reads it. Nothing under the
// root src/ may import it: every module there can end up in the website's
// bundle, and the website sends no version. api-fetch.ts, which every request
// of both apps goes through, is handed the header's name by the native app
// and names none of the floor's words itself.
//
// Read off the source, so an import added anywhere under src/ fails here
// before a build has to find the header in the website's bundle.

import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = resolve(__dirname, '../..')
const LEAF = 'src/lib/app-version.ts'

/** Every module under src/ that ships: no test, fixture or declaration. */
function modules(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return modules(path)
    const shipped =
      /\.(ts|tsx|js|mjs)$/u.test(entry.name) &&
      !/\.(test|spec|fixture)\.|\.d\.ts$/u.test(entry.name)
    return shipped ? [relative(ROOT, path).replaceAll('\\', '/')] : []
  })
}

/** What an import of the leaf looks like, by alias or by a relative path. */
const IMPORTS_THE_LEAF =
  /from\s+['"](?:@\/lib\/|(?:\.\.?\/)+(?:lib\/)?)app-version['"]/u

describe('app-version.ts', () => {
  it('is read by no module under the root src/ but itself', () => {
    const readers = modules(join(ROOT, 'src')).filter(
      (file) =>
        file !== LEAF &&
        IMPORTS_THE_LEAF.test(readFileSync(join(ROOT, file), 'utf8')),
    )

    expect(readers).toEqual([])
  })

  it('is found by the scan when a module does import it', () => {
    expect(
      [
        "import { APP_VERSION_HEADER } from '@/lib/app-version'",
        "import { APP_FLOOR_PATH } from './app-version'",
        "import type { AppPlatform } from '../lib/app-version'",
      ].filter((line) => IMPORTS_THE_LEAF.test(line)),
    ).toHaveLength(3)
  })
})

describe('api-fetch.ts', () => {
  it('names neither the header, nor the status, nor the route of the floor', () => {
    const source = readFileSync(join(ROOT, 'src/db/api-fetch.ts'), 'utf8')

    expect({
      header: /x-app-version/iu.test(source),
      status: /\b426\b/u.test(source),
      route: source.includes('/api/app/floor'),
      leaf: source.includes('app-version'),
    }).toEqual({ header: false, status: false, route: false, leaf: false })
  })
})
