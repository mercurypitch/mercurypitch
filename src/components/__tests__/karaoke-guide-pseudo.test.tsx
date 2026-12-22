// ============================================================
// The karaoke studio's guide in the pseudo-language
// ============================================================
//
// Every step of the phone's guide, with Mercury Pitch Cloud and without: a
// step is opened in English and then turned to the pseudo-language, and each
// of its words comes through the language layer. The website's own steps stay
// in English for now (UvrGuide.test.tsx).
//
// The walk is held to every message of karaoke-guide.messages.ts. Cloud's
// lines of the guide have theirs (karaoke-room-cloud-pseudo.test.tsx).

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

const build = vi.hoisted(() => ({ cloud: true }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))
vi.mock('../karaoke-guide.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { KARAOKE_GUIDE } = await importOriginal<{ KARAOKE_GUIDE: object }>()
  return { KARAOKE_GUIDE: noteAsked('i18n:karaoke-guide', KARAOKE_GUIDE) }
})

import { setAppLocale } from '@/lib/i18n/locale'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { plainIn } from '@/tests/helpers/plain-letters'
import { UvrGuide } from '../UvrGuide'

const plain = (): string[] => plainIn(document.body)

/** The guide at a step, from 1. */
function openGuide(cloud: boolean, step: number): void {
  build.cloud = cloud
  render(() => <UvrGuide />)
  const buttons = [...document.querySelectorAll('button')]
  // The arrows and the button at the foot stand around the dots.
  const dots = buttons.slice(2, -1)
  expect(dots).toHaveLength(4)
  const dot = dots[step - 1]
  if (dot === undefined) throw new Error(`the guide has no step ${step}`)
  fireEvent.click(dot)
}

const STEPS = [true, false].flatMap((cloud) =>
  [1, 2, 3, 4].map((step) => ({ cloud, step })),
)

afterEach(cleanup)

describe("the phone's guide in the pseudo-language", () => {
  it.each(STEPS)(
    'leaves nothing in plain English of step $step, with Cloud: $cloud',
    ({ cloud, step }) => {
      openGuide(cloud, step)
      // The sweep reads the same step in English, so it sees its words.
      expect(plain().length).toBeGreaterThan(10)
      setAppLocale('en-XA')
      expect(plain()).toEqual([])
    },
  )

  it('has come to every message', () => {
    forgetAsked()
    for (const { cloud, step } of STEPS) {
      openGuide(cloud, step)
      cleanup()
    }
    expect(neverAsked('i18n:karaoke-guide')).toEqual([])
  })
})
