// ============================================================
// The website's feedback survey, out of the app: a source guard
// ============================================================
//
// The survey is compiled into the app with the rest of App.tsx and folds to
// nothing there (UserSurveyModal.native.test.tsx), its words with it. That is
// right for as long as nothing in the app opens it: a way in would end on
// nothing at all. It has two doors, and this file asks the sources about both
// on every run:
//
//   - The survey is the website's or nothing, by a ternary, never a <Show>.
//   - The button that opens it stands in the website's Settings, which a
//     native build folds. Who names its opener is a list. A new name fails it:
//     before adding one, ask whether the app can draw it.
//   - The prompt that comes by itself stays away from localhost, and that is
//     the host of the app's web view: the Capacitor config names no other.

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import config from '../capacitor.config'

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

/** What opens the survey, where it is named. */
const OPENS_THE_SURVEY = /\b(?:openFeedbackSurvey|setFeedbackSurveyOpen)\b/u

/** Who names it, and why the app does not draw it. */
const OPENERS: Record<string, string> = {
  'src/stores/ui-store.ts': 'says what it does',
  'src/components/account/AccountSection.tsx':
    "is drawn by the website's Settings alone",
}

describe("the website's feedback survey, and the app", () => {
  it('is left out of a native build by a ternary', () => {
    expect(read('src/components/UserSurveyModal.tsx')).toMatch(
      /const UserSurveyModal: Component<Props> = IS_NATIVE_BUILD\s*\?\s*\(\) => null\s*:\s*WebUserSurveyModal\n/u,
    )
  })

  it('is opened by one button, in the Settings a native build folds', () => {
    const openers = [...sources('src'), ...sources('apps/mercurypitch/src')]
      .filter((path) => OPENS_THE_SURVEY.test(read(path)))
      .sort()
    expect(openers).toEqual(Object.keys(OPENERS).sort())

    const drawnBy = (tag: string): string[] =>
      [...sources('src'), ...sources('apps/mercurypitch/src')].filter((path) =>
        read(path).includes(`<${tag} `),
      )
    expect(drawnBy('AccountSection')).toEqual([
      'src/components/SettingsPanel.tsx',
    ])
    expect(drawnBy('SettingsPanel')).toEqual(['src/pages/SettingsPage.tsx'])
    expect(drawnBy('SettingsPage')).toEqual(['src/App.tsx'])
    expect(read('src/App.tsx')).toContain(
      '{IS_NATIVE_BUILD ? null : <SettingsPage />}',
    )
  })

  it("never comes by itself on the host of the app's web view", () => {
    expect(read('src/App.tsx')).toMatch(
      /const host = window\.location\.hostname\s+return host !== 'localhost' &&/u,
    )
    expect(config.server?.hostname).toBeUndefined()
    expect(config.server?.url).toBeUndefined()
  })
})
