// ============================================================
// The constellation's curtain in English, word for word
// ============================================================
//
// What App.tsx draws over the page while the constellation loads, and what
// it draws when it cannot. Each is a dialog with one button, whose name only
// a screen reader says. Written before the words moved into messages, and
// left as it was by the move.

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { saidIn } from '@/tests/helpers/said-in'
import { VoiceConstellationLoadingShell, VoiceConstellationRouteError, } from './ConstellationCurtain'

afterEach(cleanup)

const dialog = (): HTMLElement => {
  const element = document.body.querySelector<HTMLElement>('[role="dialog"]')
  if (element === null) throw new Error('No dialog is open')
  return element
}

describe('the curtain over the constellation', () => {
  it('says what it is opening while it loads', () => {
    render(() => <VoiceConstellationLoadingShell onClose={() => {}} />)
    expect(saidIn(dialog())).toEqual([
      'Opening your voice constellation',
      'Restoring your saved Voice Mirror history…',
      'name: Cancel opening voice constellation',
    ])
    expect(
      dialog().ownerDocument.getElementById(
        dialog().getAttribute('aria-labelledby')!,
      )?.textContent,
    ).toBe('Opening your voice constellation')
  })

  it('says it could not open', () => {
    render(() => <VoiceConstellationRouteError onClose={() => {}} />)
    expect(saidIn(dialog())).toEqual([
      'The constellation could not open',
      'Close this view and try again.',
      'name: Close voice constellation',
    ])
    expect(
      dialog().ownerDocument.getElementById(
        dialog().getAttribute('aria-labelledby')!,
      )?.textContent,
    ).toBe('The constellation could not open')
  })

  it.each([
    ['while it loads', VoiceConstellationLoadingShell],
    ['when it could not open', VoiceConstellationRouteError],
  ])('closes at its one button %s', (_when, Card) => {
    const onClose = vi.fn()
    render(() => <Card onClose={onClose} />)
    fireEvent.click(dialog().querySelector('button')!)
    expect(onClose).toHaveBeenCalledOnce()
  })
})
