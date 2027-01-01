// ============================================================
// The website's Exercises page, out of the app: a source guard
// ============================================================
//
// The app's exercises are Merc's nine, on its Sing screen. The website's page
// of drills is compiled into the app with the rest of App.tsx and folds to
// nothing there (ExercisesPage.native.test.tsx), its words with it. That is
// right for as long as nothing in the app opens the page: a way in would end
// on an empty screen. So this file asks the sources on every run:
//
//   - The page is the website's or nothing, by a ternary, never a <Show>.
//   - The app names the seven tabs it opens and no other, and never calls
//     for a drill itself.
//   - Who calls for a drill on the website is a list, each with why the app
//     does not draw it. A new caller fails it: before adding it, ask whether
//     the app can draw that one.

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const at = (path: string): string =>
  fileURLToPath(new URL(path, import.meta.url))
const ROOT = at('../../../')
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

const APP = 'apps/mercurypitch/src'

/** The three functions that open a drill, where they are called. */
const CALLS_FOR_A_DRILL =
  /\b(?:startExercise|launchDrill|launchRoutineSegment)\(/u

/** Who calls them, and why the app does not draw it. */
const CALLERS: Record<string, string> = {
  'src/stores/ui-store.ts': 'says what two of them do',
  'src/features/routines/use-daily-routine.ts': 'says what the third does',
  'src/features/routines/RoutineRibbon.tsx':
    'is drawn by the frame around a drill, on the page itself',
  'src/features/routines/DailyRoutinePanel.tsx':
    'stands in the sidebar, which a native build folds',
  'src/features/plan/enter-stop.ts':
    "belongs to the plan, the website's first run",
  'src/features/onboarding/FirstLight.tsx':
    "belongs to First Light, the website's first run",
  'src/pages/HomePage.tsx': "is the website's Home, and the app has its own",
  'src/features/routing/shared-links.ts':
    'answers a shared link, and answers nothing in a native build',
  'src/components/VocalChallenges.tsx': 'is on a tab the app does not open',
  'src/features/path/PathWeekGuide.tsx': 'is on a tab the app does not open',
  'src/features/voice-history/GuidedVoiceCheck.tsx':
    'is on a tab the app does not open',
  'src/features/voice-history/VoiceHistoryPage.tsx':
    'is on a tab the app does not open',
}

describe("the website's Exercises page, and the app", () => {
  it('is left out of a native build by a ternary', () => {
    expect(read('src/pages/ExercisesPage.tsx')).toMatch(
      /export const ExercisesPage: Component<ExercisesPageProps> = IS_NATIVE_BUILD\s*\?\s*\(\) => null\s*:\s*WebExercisesPage\n/u,
    )
  })

  it('is not among the tabs the app opens', () => {
    const named = new Set(
      sources(APP).flatMap((path) => read(path).match(/\bTAB_[A-Z_]+\b/gu)),
    )
    named.delete(null)

    expect([...named].sort()).toEqual([
      'TAB_EAR_LAB',
      'TAB_GUITAR',
      'TAB_HOME',
      'TAB_KARAOKE',
      'TAB_PIANO',
      'TAB_PROGRESS',
      'TAB_SINGING',
    ])
  })

  it('is asked for by nothing in the app', () => {
    const asks = sources(APP).filter((path) =>
      CALLS_FOR_A_DRILL.test(read(path)),
    )
    expect(asks).toEqual([])
  })

  it('is asked for on the website where the app does not go', () => {
    const callers = sources('src').filter((path) =>
      CALLS_FOR_A_DRILL.test(read(path)),
    )
    expect(callers.sort()).toEqual(Object.keys(CALLERS).sort())
  })
})
