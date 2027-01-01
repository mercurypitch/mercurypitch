// ============================================================
// The website's microphone words, in the phone app: there are none
// ============================================================
//
// The app has a Microphone screen of its own. The website's check, its advice
// for a microphone that misbehaves and its tags for the kinds of input are
// compiled into the app with the files that draw them, and the app opens none
// of those, so each folds to nothing and its words stay out of the bundle.
// Why no screen of the app misses them is in
// apps/mercurypitch/src/mic-check-fold.test.ts.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))

import { MicTroubleshooting } from '@/components/MicTroubleshooting'
import { INPUT_KIND_LABEL } from '@/lib/audio-input/input-kinds'
import { MicCheckPanel } from './MicCheckPanel'

afterEach(cleanup)

describe("the website's microphone words, in the app", () => {
  it('has no check of the microphone', () => {
    expect(render(() => <MicCheckPanel />).container.innerHTML).toBe('')
  })

  it('has no advice for one that misbehaves', () => {
    expect(render(() => <MicTroubleshooting />).container.innerHTML).toBe('')
  })

  it('has no tag for any kind of input', () => {
    expect(new Set(Object.values(INPUT_KIND_LABEL))).toEqual(new Set(['']))
  })
})
