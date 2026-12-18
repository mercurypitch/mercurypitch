// ============================================================
// The voiceprint ask in the pseudo-language: nothing left in plain English
// ============================================================
//
// The sheet's title and its name, Not now, what is not on the account yet,
// Keep on this account and its Saving…, the Account screen's note with the
// same words, and the line once they are kept come through the language
// layer (voiceprint-ask.messages.ts, with Keep's Not now and the Account
// screen's Saving…), so a page in the pseudo-language shows none of them in
// plain English. What it still shows, named where it is asserted: the
// twin's name on the voiceprint card. The range is two note names, which
// the sweep reads as names.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthService from '@/db/services/auth-service'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests } from '@/lib/i18n/testing'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { VOICEPRINT_ASK, voiceprintAskBody, voiceprintAskTitle, voiceprintsKept, } from './account-copy'
import type { KeepableVoiceprint } from './keep-voiceprint'
import { VoiceprintAskNote, VoiceprintAskSheet } from './VoiceprintAsk'

const stand = vi.hoisted(() => ({
  count: 1,
  saving: false,
  print: null as unknown,
}))

vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthService>()),
  accountHeld: () => true,
}))
vi.mock('./voiceprint-ask', () => ({
  addableVoiceprints: () => stand.count,
  keepVoiceprints: vi.fn(async () => undefined),
  voiceprintAskAsking: () => false,
  voiceprintAskNotNow: vi.fn(),
  voiceprintAskOpen: () => true,
  voiceprintAskSaving: () => stand.saving,
  voiceprintAskUp: () => true,
}))
vi.mock('./keep-voiceprint', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  keepableVoiceprint: () => stand.print,
}))

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** The twin's name as the card holds it together. */
const TWIN = 'Nina\u00a0Simone'

/** E2 to G4, with a twin. */
const PRINT: KeepableVoiceprint = {
  lowMidi: 40,
  highMidi: 67,
  twin: 'Nina Simone',
}

let view: RenderedShell | null = null

function q(testId: string): HTMLElement {
  const found = document.querySelector<HTMLElement>(`[data-testid="${testId}"]`)
  if (found === null) throw new Error(`${testId}?`)
  return found
}

beforeEach(() => {
  stand.count = 1
  stand.saving = false
  stand.print = null
  setAppLocale('en-XA')
})

afterEach(() => {
  view?.unmount()
  view = null
  resetLocaleForTests()
})

describe('the voiceprint ask in the pseudo-language', () => {
  it("asks about one voiceprint in the layer's words, but the twin's name", () => {
    stand.print = PRINT

    view = renderShell(() => <VoiceprintAskSheet />)

    expect(plainEnglish(q('voiceprint-ask'), { names: [TWIN] })).toEqual([])
    expect(
      document
        .querySelector('[role="dialog"][aria-label]')
        ?.getAttribute('aria-label'),
    ).toMatch(PSEUDO)
  })

  it("asks about several, and says Saving…, in the layer's words", () => {
    stand.count = 3
    stand.saving = true

    view = renderShell(() => <VoiceprintAskSheet />)

    expect(plainEnglish(q('voiceprint-ask'))).toEqual([])
    expect(q('voiceprint-ask-keep').textContent).toMatch(PSEUDO)
  })

  it("says the Account screen's note in the layer's words", () => {
    stand.count = 2

    view = renderShell(() => <VoiceprintAskNote />)

    expect(plainEnglish(q('voiceprint-note'))).toEqual([])
  })
})

describe("the ask's lines in the pseudo-language", () => {
  it('says each through the layer, on a phone and on an iPad', () => {
    const lines = (): string[] => [
      VOICEPRINT_ASK.keep,
      VOICEPRINT_ASK.saving,
      VOICEPRINT_ASK.notNow,
      voiceprintAskTitle(1),
      voiceprintAskTitle(2),
      voiceprintAskBody(1),
      voiceprintAskBody(2),
      voiceprintAskBody(12),
      voiceprintsKept(1),
      voiceprintsKept(3),
    ]

    for (const line of lines()) expect(line).toMatch(PSEUDO)
    const restore = actAsIpad()
    try {
      for (const line of lines()) expect(line).toMatch(PSEUDO)
    } finally {
      restore()
    }
  })
})
