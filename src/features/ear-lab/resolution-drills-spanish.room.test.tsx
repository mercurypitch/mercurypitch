// ============================================================
// The Resolution station's two drills in Spanish
// ============================================================
//
// English writes cents close to their figure ("50.0¢"). Every other language
// sets them apart ("50,0 ¢"), with a space that does not break: in the level
// of the run line, in the verdict, in the line for where the staircase goes
// next, and in the unit the plate writes. The English of both drills is held in
// ./resolution-drills-english.room.test.tsx.

import type { JSX } from 'solid-js'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as NativeBuild from '@/lib/native-build'
import { BeatHuntDrill } from './BeatHuntDrill'
import type { EarStageProps } from './EarStage'
import { HairlineDrill } from './HairlineDrill'
import { ask, open, plateNow, press, room, setUp, stage, StandInStage, tearDown, } from './merc/time-drills.fixture'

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
vi.mock('./stage-switch', () => ({
  EarStage: (props: EarStageProps) => <StandInStage stage={props} />,
}))

/** One question answered right, and the plate: each place a level is said. */
async function levelsSaid(
  drill: () => JSX.Element,
): Promise<(string | undefined)[]> {
  // Under a half, the first tone or pair is the one asked for.
  vi.spyOn(Math, 'random').mockReturnValue(0.25)
  open(drill)
  await ask()
  const { level } = room().line() as { level: string }
  press('1')
  const { status, lastCall } = stage()
  const said = [level, status, lastCall?.()?.consequence]
  const plate = (await plateNow()) as { unitShort: string }
  return [...said, plate.unitShort]
}

beforeEach(setUp)
afterEach(() => {
  tearDown()
  vi.restoreAllMocks()
})

it('sets the cents apart from their figure, on one line with it', async () => {
  await loadLocale('es')
  setAppLocale('es')

  expect(
    await levelsSaid(() => <HairlineDrill onBack={() => undefined} />),
  ).toEqual([
    'Diferencia 50,0\u00a0¢',
    'Sí. El primero era 50,0\u00a0¢ más agudo.',
    'Diferencia: sigue en 50,0\u00a0¢',
    '\u00a0¢',
  ])
  tearDown()
  setUp()
  expect(
    await levelsSaid(() => <BeatHuntDrill onBack={() => undefined} />),
  ).toEqual([
    'Desafinación 40,0\u00a0¢',
    'Sí. Era el primer par: 3,3 batimientos por segundo con 40,0\u00a0¢ de diferencia.',
    'Desafinación: sigue en 40,0\u00a0¢',
    '\u00a0¢',
  ])
})
