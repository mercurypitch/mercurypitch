// ============================================================
// The constellation's curtain in the pseudo-language
// ============================================================
//
// The card while the constellation loads and the one when it cannot, each
// opened in English and turned with the card up: nothing stays plain, and
// every message is read.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('./constellation-curtain.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { CONSTELLATION_CURTAIN } = await importOriginal<{
    CONSTELLATION_CURTAIN: object
  }>()
  return {
    CONSTELLATION_CURTAIN: noteAsked(
      'i18n:constellation-curtain',
      CONSTELLATION_CURTAIN,
    ),
  }
})

import { turned } from '@/tests/helpers/language-turned'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { VoiceConstellationLoadingShell, VoiceConstellationRouteError, } from './ConstellationCurtain'

afterEach(cleanup)

describe('the curtain over the constellation, in the pseudo-language', () => {
  it.each([
    ['while it loads', VoiceConstellationLoadingShell],
    ['when it could not open', VoiceConstellationRouteError],
  ])('turns the card %s', (_when, Card) => {
    render(() => <Card onClose={() => {}} />)
    const card = document.body.querySelector('[role="dialog"]')!
    expect(turned(card)).toEqual([3, 3, []])
  })

  it('has no message that neither of them says', () => {
    expect(neverAsked('i18n:constellation-curtain')).toEqual([])
  })
})
