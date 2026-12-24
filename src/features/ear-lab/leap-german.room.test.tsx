// ============================================================
// Leap's verdicts in German
// ============================================================
//
// German writes an interval on its pad without a capital ("gr. Terz"), and
// in a sentence with its article ("eine große Terz"). The verdict on a right
// answer gives the name alone, as a sentence of its own, so it takes one.

import { fireEvent, screen, within } from '@solidjs/testing-library'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type * as Banks from '@/lib/ear/banks'
import type { EarBankItem } from '@/lib/ear/banks'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as NativeBuild from '@/lib/native-build'
import type { EarStageProps } from './EarStage'
import { LeapDrill } from './LeapDrill'
import { ask, asked, askNext, captions, open, setUp, stage, StandInStage, tearDown, } from './merc/time-drills.fixture'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  EAR_LAB_WITH_MERC: true,
}))
vi.mock('@/features/exercises/feedback', () => ({ playTierSfx: vi.fn() }))
vi.mock('@/lib/audio-unlock', () => ({
  unlockAudio: vi.fn(async () => undefined),
  installAudioUnlock: vi.fn(),
  activateAudioPlayback: vi.fn(async () => undefined),
}))
vi.mock('./arming-cue', () => ({ useArmingCue: () => undefined }))
vi.mock('@/lib/ear/banks', async (importOriginal) => ({
  ...(await importOriginal<typeof Banks>()),
  pickBankItem: (bank: readonly EarBankItem[]) =>
    bank.find((item) => item.itemId === asked.item) ?? bank[0],
}))
vi.mock('./stage-switch', () => ({
  EarStage: (props: EarStageProps) => <StandInStage stage={props} />,
}))

const pick = (pad: string): boolean =>
  fireEvent.click(
    within(screen.getByTestId('ear-stage-pads')).getByRole('button', {
      name: pad,
    }),
  )

beforeEach(setUp)
afterEach(() => {
  tearDown()
  vi.restoreAllMocks()
})

it('begins a verdict that is a name alone with a capital', async () => {
  await loadLocale('de')
  setAppLocale('de')
  asked.item = 'leap:M3'
  open(() => <LeapDrill onBack={() => undefined} />)

  await ask()
  pick('gr. Terz')
  expect(stage().status).toBe('Ja. Gr. Terz.')
  expect(captions()).toContain('Gr. Terz')

  asked.item = 'leap:P5'
  await askNext()
  pick('Quarte')
  expect(stage().status).toBe('Das war eine Quinte. Hör noch mal zu.')
})
