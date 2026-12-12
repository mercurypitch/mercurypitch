// ============================================================
// The Ear Lab with Merc, one row of the table from leaving: a source guard
// ============================================================
//
// The room is on in both columns of apps/mercurypitch/store-contents.mjs,
// so every bundle PR Gate builds carries it, and assert-bundle.mjs
// (KARAOKE_STAGE_2) can only find it there. A fold that stopped working
// would show only in a build with the row turned off; this file asks the
// sources on every run.
//
//   - The switch is its own constant, compiled in from its row of the table
//     on a phone, and on through WEB_ROOMS on the web.
//   - Nothing outside this folder imports it statically: a static import
//     runs its module, fonts and all, even under a branch that folds away.
//   - The stage and the page reach it only through a lazy import behind
//     the constant, the stage's in a module of its own (stage-switch.tsx)
//     so the parts the room borrows from EarStage.tsx do not import it
//     back.
//   - The views hand the room its data only behind the constant, so the
//     older stage builds none of it.
//   - Its font is imported by its entry alone.
//   - The page opens the web's exercise rooms from the bench's Ear rooms
//     row. It is in the native bundle too, so it reaches the web's frame
//     and the row only through lazy imports behind constants that fold to
//     false in every native build, as the Exercises page does
//     (src/features/exercises/rooms/web-rooms-fold.test.ts).

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, posix } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (path: string): string => readFileSync(path, 'utf8')

/** Every source file under a folder, tests left out. */
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sources(path)
    return /\.tsx?$/u.test(name) && !name.includes('.test.') ? [path] : []
  })
}

const CHUNK = 'src/features/ear-lab/merc'

/** The files a source imports statically, as repo paths: the alias and
 *  relative specifiers resolved, packages left out. A dynamic
 *  `import()` is not one of them. */
function staticImports(path: string): string[] {
  const specs = [
    ...read(path).matchAll(/(?:\bfrom|^import)\s+['"]([^'"]+)['"]/gmu),
  ].map((match) => match[1])
  return specs.flatMap((spec) => {
    if (spec.startsWith('@/')) return [`src/${spec.slice(2)}`]
    if (spec.startsWith('.')) return [posix.join(posix.dirname(path), spec)]
    return []
  })
}

const inChunk = (path: string): boolean =>
  path === CHUNK || path.startsWith(`${CHUNK}/`)

describe('the Ear Lab with Merc, in the sources', () => {
  it('has a switch of its own, compiled in from its row of the table, and is on on the web', () => {
    expect(read('src/lib/native-build.ts')).toMatch(
      /export const EAR_LAB_WITH_MERC: boolean =\s+\(IS_NATIVE_BUILD &&\s+typeof __EAR_LAB_WITH_MERC__ !== 'undefined' &&\s+__EAR_LAB_WITH_MERC__\) \|\|\s+WEB_ROOMS\n/u,
    )
  })

  it('is never imported statically from outside its folder', () => {
    const offenders = [
      ...sources('src').filter((path) => !inChunk(path)),
      ...sources('apps/mercurypitch/src'),
    ].filter((path) => staticImports(path).some(inChunk))
    expect(offenders).toEqual([])
  })

  it('reaches the stage and the page through lazy imports behind the switch', () => {
    const stage = read('src/features/ear-lab/stage-switch.tsx')
    expect(stage).toMatch(
      /const MercStage: Component<EarStageProps> = EAR_LAB_WITH_MERC\s*\?\s*lazy\(async \(\) =>\s*import\('\.\/merc\/entry'\)/u,
    )
    expect(stage).toMatch(
      /export const EarStage: Component<EarStageProps> = EAR_LAB_WITH_MERC\s*\?\s*MercStage\s*:\s*BenchStage/u,
    )
    const page = read('src/pages/EarLabPage.tsx')
    expect(page).toMatch(
      /const MercBench: Component<MercBenchProps> = EAR_LAB_WITH_MERC\s*\?\s*lazy\(async \(\) =>\s*import\('@\/features\/ear-lab\/merc\/entry'\)/u,
    )
    expect(page).toMatch(/\{EAR_LAB_WITH_MERC \? \(\s*<MercBench/u)
  })

  it("builds the room's data in the views only behind the switch", () => {
    for (const view of [
      'ThresholdDrillView',
      'IdentificationDrillView',
      'HomeDrill',
      'PulseDrill',
      'ChartDrill',
    ]) {
      const text = read(`src/features/ear-lab/${view}.tsx`)
      expect(text, view).toMatch(
        /StageRoom \| undefined = EAR_LAB_WITH_MERC\s*\?|= EAR_LAB_WITH_MERC \? roomFor\(\) : undefined/u,
      )
    }
  })

  it('hands the phone its reminders, and hears their taps, only behind the switch', () => {
    expect(
      read('apps/mercurypitch/src/infrastructure/native-device.ts'),
    ).toMatch(
      /\.\.\.\(EAR_LAB_WITH_MERC \? \{ reminders: createNativeReminders\(\) \} : \{\}\)/u,
    )
    expect(read('apps/mercurypitch/src/main.tsx')).toMatch(
      /\nif \(EAR_LAB_WITH_MERC\) \{\n {2}openTabFromReminders\(\{\n/u,
    )
    // Nothing else reaches the plugin's reminder wrappers.
    const callers = sources('apps/mercurypitch/src')
      .filter((path) =>
        /\b(?:askForReminders|scheduleReminders|onReminderTap)\b/u.test(
          read(path),
        ),
      )
      .map((path) => path.replace(/\\/gu, '/'))
    expect(callers).toEqual([
      'apps/mercurypitch/src/infrastructure/native-reminders.ts',
    ])
  })

  it("opens the web's rooms from the page only behind constants that fold", () => {
    const page = read('src/pages/EarLabPage.tsx')
    // Statically, nothing of the rooms but their ids.
    expect([
      ...new Set(
        staticImports('src/pages/EarLabPage.tsx').filter((path) =>
          /\/rooms\/|premium-exercises|room-kit/u.test(path),
        ),
      ),
    ]).toEqual(['src/features/exercises/rooms/web-room-ids'])
    expect(page).toMatch(
      /const WebRoomHost = WEB_ROOMS\s*\?\s*lazy\(\(\) => import\('@\/features\/exercises\/rooms\/WebRoomHost'\)\)\s*:\s*null/u,
    )
    expect(page).toMatch(
      /const EarRoomsRow: Component<EarRoomsRowProps> =\s*PREMIUM_EXERCISES \|\| WEB_ROOMS\s*\?\s*lazy\(async \(\) =>\s*import\('@\/features\/premium-exercises\/ear-entry'\)/u,
    )
    // And no other dynamic import of either.
    expect(
      page.match(
        /import\('@\/features\/(?:exercises\/rooms|premium-exercises)\//gu,
      ),
    ).toHaveLength(3)
  })

  it('imports its serif in its entry and nowhere else', () => {
    const importers = [...sources('src'), ...sources('apps/mercurypitch/src')]
      .filter((path) => read(path).includes('@fontsource-variable/crimson-pro'))
      .map((path) => path.replace(/\\/gu, '/'))
    expect(importers).toEqual([`${CHUNK}/entry.ts`])
  })
})
