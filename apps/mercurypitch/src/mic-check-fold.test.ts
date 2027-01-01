// ============================================================
// The website's microphone check and its advice, out of the app: a source guard
// ============================================================
//
// The app has a Microphone screen of its own. Two parts of the website that
// speak of a microphone are compiled into it all the same, the check in
// SettingsPanel.tsx and the advice in ChallengeStage.tsx, and both fold to
// nothing there (src/features/mic-check/mic-check.native.test.tsx), their
// words with them. That is right for as long as nothing in the app draws
// either file: a way in would end on an empty place. So this file asks the
// sources on every run:
//
//   - Each is the website's or nothing, by a ternary, never a <Show>.
//   - The website's Settings are drawn by its own page alone.
//   - Who opens a challenge is a list, each with why the app does not draw it.
//     A new caller fails it: before adding it, ask whether the app can draw
//     that one.
//
// Find my key's question is the app's as well, and two of its lines are the
// website's: they speak of Voice Mirror, a page the app does not have. Each
// stands on the website's side of a ternary, so that the build drops it.

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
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
      ? [path]
      : []
  })
}

const naming = (what: RegExp): string[] =>
  [...sources('src'), ...sources('apps/mercurypitch/src')]
    .filter((path) => what.test(read(path)))
    .sort()

/** Who opens a challenge, and why the app does not draw it. */
const OPENERS: Record<string, string> = {
  'src/features/challenges/ChallengeResultCard.tsx':
    'is the card at the end of a challenge',
  'src/features/challenges/PastWeeklyChallenges.tsx':
    'is on the Challenges page, a tab the app does not open',
  'src/features/challenges/WeeklyLegendHero.tsx':
    "is on the website's Home and on that page, and the app has a Home of its own",
  'src/stores/ui-store.ts': 'says what opening one does',
}

describe("the website's words about a microphone, and the app", () => {
  it('are left out of a native build by a ternary', () => {
    for (const [path, name] of [
      ['src/features/mic-check/MicCheckPanel.tsx', 'MicCheckPanel'],
      ['src/components/MicTroubleshooting.tsx', 'MicTroubleshooting'],
    ]) {
      expect(read(path)).toMatch(
        new RegExp(
          `export const ${name}: Component = IS_NATIVE_BUILD\\s*\\?\\s*\\(\\) => null\\s*:\\s*Web${name}\\n`,
          'u',
        ),
      )
    }
  })

  it("leave the app the picker of a voice without Voice Mirror's lines", () => {
    const picker = read('src/components/key-shift/VoiceTypePicker.tsx')
    expect(picker.match(/\bVOICE_TYPE_PICKER\.\w+/gu)).toEqual([
      'VOICE_TYPE_PICKER.hint',
      'VOICE_TYPE_PICKER.measure',
    ])
    expect(picker).toMatch(
      /IS_NATIVE_BUILD\s*\?\s*KEY_SHIFT\.voiceHint\s*:\s*VOICE_TYPE_PICKER\.hint/u,
    )
    const [, link = ''] = picker.split('{IS_NATIVE_BUILD ? null : (')
    expect(link.slice(0, link.indexOf('</a>')).trim()).toMatch(
      /^<a\b.*\{VOICE_TYPE_PICKER\.measure\}$/su,
    )
  })

  it('stand in files that the app does not draw', () => {
    expect(naming(/<SettingsPanel\b/u)).toEqual(['src/pages/SettingsPage.tsx'])
    expect(naming(/<MicCheckPanel\b/u)).toEqual([
      'src/components/SettingsPanel.tsx',
    ])
    expect(naming(/<MicTroubleshooting\b/u)).toEqual([
      'src/features/challenges/ChallengeStage.tsx',
    ])
    expect(naming(/\bopenChallengeStage\(/u)).toEqual(
      Object.keys(OPENERS).sort(),
    )
  })
})
