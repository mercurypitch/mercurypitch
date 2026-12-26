// ============================================================
// The crash screen's clock follows the app's language
// ============================================================
//
// The words on the screen were the app's and the time was the phone's: in
// French, on a phone set to English, it said "HEURE 2:03:27 PM".

import { cleanup } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import '../crash.messages.de'
import '../crash.messages.es'
import '../crash.messages.fr'
import { withLocale } from '@/lib/i18n/testing'
import { setAppError } from '@/stores/app-store'
import { crashed, openCrash, OWN, words } from './crash.fixture'

afterEach(() => {
  cleanup()
  setAppError(null)
})

describe("the crash screen's clock", () => {
  it('writes the time as the language does, beside its word for it', () => {
    crashed()
    openCrash()
    const clock = (): string[] => {
      const said = words()
      return said.slice(said.indexOf(OWN.version) + 1).slice(0, 2)
    }
    expect([
      clock(),
      withLocale('es', clock),
      withLocale('de', clock),
      withLocale('fr', clock),
    ]).toEqual([
      ['Time', OWN.time],
      ['Hora', '14:03:27'],
      ['Zeit', '14:03:27'],
      ['Heure', '14:03:27'],
    ])
  })
})
