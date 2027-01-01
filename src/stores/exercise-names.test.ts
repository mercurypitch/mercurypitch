// ============================================================
// Merc's nine exercises by name: the shell's titles, or the web's own words
// ============================================================

import { afterEach, describe, expect, it } from 'vitest'
import type { PremiumExerciseId } from '@/lib/domain/exercise-contracts'
import { loadLocale } from '@/lib/i18n/copy'
import { withLocale } from '@/lib/i18n/testing'
import { exerciseName } from './exercise-names'
import { registerShellApi } from './native-shell-store'

const IDS: readonly PremiumExerciseId[] = [
  'long-note-lantern',
  'echo-stars',
  'warm-up-path',
  'lip-roll-bay',
  'ng-slides-bridge',
  'home-note-lighthouse',
  'first-note-stage',
  'leap-cliffs',
  'harmony-lake',
]

let unregister: (() => void) | undefined

afterEach(() => {
  unregister?.()
  unregister = undefined
})

describe('exerciseName', () => {
  it("names each room in the web's English where no shell names it", () => {
    expect(IDS.map(exerciseName)).toEqual([
      'Long note',
      'Echo',
      'Warm-up',
      'Lip roll',
      'Ng slides',
      'Home note',
      'First note',
      'Leap',
      'Harmony',
    ])
  })

  it('names it in the language the page is in, each time it is asked', async () => {
    await loadLocale('es')

    expect(exerciseName('long-note-lantern')).toBe('Long note')
    expect(withLocale('es', () => exerciseName('long-note-lantern'))).toBe(
      'Nota larga',
    )
    expect(exerciseName('long-note-lantern')).toBe('Long note')
  })

  it("reads the shell's title for the room, each time it is asked", () => {
    let title = 'Nota larga'
    unregister = registerShellApi({
      pushSettings: () => undefined,
      exerciseName: (id) => `${title} (${id})`,
    })

    expect(exerciseName('long-note-lantern')).toBe(
      'Nota larga (long-note-lantern)',
    )
    title = 'Long note'
    expect(exerciseName('long-note-lantern')).toBe(
      'Long note (long-note-lantern)',
    )
  })

  it('goes back to English when the shell names no rooms, or leaves', () => {
    unregister = registerShellApi({ pushSettings: () => undefined })
    expect(exerciseName('harmony-lake')).toBe('Harmony')

    unregister()
    unregister = registerShellApi({
      pushSettings: () => undefined,
      exerciseName: () => 'Armonía',
    })
    expect(exerciseName('harmony-lake')).toBe('Armonía')
    unregister()
    unregister = undefined
    expect(exerciseName('harmony-lake')).toBe('Harmony')
  })
})
