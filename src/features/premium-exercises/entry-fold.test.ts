// ============================================================
// The way in to the exercises, one row of the table from leaving: a source
// guard
// ============================================================
//
// The exercises are on in both columns of apps/mercurypitch/
// store-contents.mjs, so every bundle PR Gate builds carries them, and
// assert-bundle.mjs (KARAOKE_STAGE_2) can only find them there. A fold that
// stopped working would show only in a build with the row turned off. This
// file asks the sources on every run: three shapes that fold, and one that
// would not.
//
//   - No static import of this folder from the Sing room or NativeShell. A
//     static import runs its module even under a branch that folds away
//     (MISTAKES.md), and would bring Long note's stored signals with it.
//   - Every `lazy(` in the Sing room sits behind `PREMIUM_EXERCISES ?`, so
//     the dynamic import inside it goes with the branch, and the options'
//     opener is handed over behind the constant too.
//   - The options' section is a ternary on the constant. `<Show
//     when={PREMIUM_EXERCISES}>` keeps its children, words and all.

import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/** Repo-relative: vitest runs from the workspace root in either project. */
const ROOM = 'src/features/sing-room'
const NATIVE_SHELL = 'apps/mercurypitch/src/shell/NativeShell.tsx'

const read = (path: string): string => readFileSync(path, 'utf8')

/** The Sing room's own sources, without its tests. */
function roomSources(): Array<[string, string]> {
  return readdirSync(ROOM)
    .filter((name) => /\.tsx?$/u.test(name) && !name.includes('.test.'))
    .map((name) => [`${ROOM}/${name}`, read(`${ROOM}/${name}`)])
}

/** `from '...premium-exercises'` or a bare `import '...premium-exercises'`:
 *  a static import or re-export. `import('...')` is the dynamic one. */
const STATIC_IMPORT =
  /(?:\bfrom|\bimport)\s+['"](?:@\/features|\.\.)\/premium-exercises\b/u

describe('the way in to the exercises, in the sources', () => {
  it('is never imported statically by the Sing room or NativeShell', () => {
    const offenders = [
      ...roomSources(),
      [NATIVE_SHELL, read(NATIVE_SHELL)] as [string, string],
    ]
      .filter(([, text]) => STATIC_IMPORT.test(text))
      .map(([path]) => path)

    expect(offenders).toEqual([])
  })

  it('loads the row and the picker only behind PREMIUM_EXERCISES', () => {
    const stage = read(`${ROOM}/SingRoomStage.tsx`)
    const lazies = stage.match(/\blazy\(/gu) ?? []
    const folded = stage.match(/PREMIUM_EXERCISES\s*\?\s*lazy\(/gu) ?? []
    const imports =
      stage.match(/\bimport\(\s*'@\/features\/premium-exercises\//gu) ?? []

    expect([lazies.length, folded.length, imports.length]).toEqual([2, 2, 2])
  })

  it('hands the options their row only behind PREMIUM_EXERCISES', () => {
    // The constant leads, so the predicate and the opener fold away with
    // the row: without it both stayed in a build without them, unreachable.
    const stage = read(`${ROOM}/SingRoomStage.tsx`)

    expect(stage).toMatch(
      /onOpenExercises=\{[^}]*?PREMIUM_EXERCISES && exercisesOffered\(\)/u,
    )
  })

  it("folds the options' section with a ternary, never a Show", () => {
    const options = read(`${ROOM}/SingRoomOptions.tsx`)
    const shown = roomSources()
      .filter(([, text]) => /<Show\s+when=\{PREMIUM_EXERCISES\}/u.test(text))
      .map(([path]) => path)

    expect(options).toMatch(
      /\{PREMIUM_EXERCISES \? \(\s*<Show when=\{props\.onOpenExercises\}>/u,
    )
    expect(shown).toEqual([])
  })
})

// The Warm-up is the fifth way in: its path is a screen of the shell's
// (WarmUpScreen.tsx), and the Sing room reaches it only through
// `openExercise`. A build without them carries none of it as long as nothing
// in the Sing room or NativeShell imports its folder statically, and the
// shell loads its screen only behind the constant.
describe("the Warm-up's way in, in the sources", () => {
  const WARM_UP = /(?:\bfrom|\bimport)\s+['"](?:@\/features|\.\.)\/warm-up\b/u

  it('is never imported statically by the Sing room or NativeShell', () => {
    const offenders = [
      ...roomSources(),
      [NATIVE_SHELL, read(NATIVE_SHELL)] as [string, string],
    ]
      .filter(([, text]) => WARM_UP.test(text))
      .map(([path]) => path)

    expect(offenders).toEqual([])
  })

  it('loads its screen only behind PREMIUM_EXERCISES', () => {
    const shell = read(NATIVE_SHELL)

    expect(shell).toMatch(
      /const WarmUpScreen: Component = PREMIUM_EXERCISES\s*\?\s*lazy\(async \(\) =>\s*import\('\.\/WarmUpScreen'\)/u,
    )
    expect(shell).toMatch(
      /warmUp=\{PREMIUM_EXERCISES \? WarmUpScreen : undefined\}/u,
    )
  })
})
