// ============================================================
// Guided tours and What's New name Mercury Sing, never Shazam
// ============================================================
//
// The find-by-singing feature is Mercury Sing wherever a person reads about
// it. The tours' steps and the release page are plain data, so every word
// of them is checked here; the components that draw the feature have their
// own tests (ShazamListen.speech, UvrGuide.mercury-sing,
// UvrSessionResult.mercury-sing, SettingsMercurySing).

import { describe, expect, it } from 'vitest'
import { RELEASE_0_9 } from '@/features/whats-new/whats-new-content'
import * as appStore from '@/stores/app-store'

/** Every exported tour: each array of steps with a title and a description. */
function everyTourStep(): { title: string; description: string }[] {
  const steps: { title: string; description: string }[] = []
  const add = (value: unknown) => {
    if (!Array.isArray(value)) return
    for (const step of value) {
      if (
        typeof step === 'object' &&
        step !== null &&
        typeof (step as { title?: unknown }).title === 'string' &&
        typeof (step as { description?: unknown }).description === 'string'
      ) {
        steps.push(step as { title: string; description: string })
      }
    }
  }
  for (const value of Object.values(appStore)) {
    add(value)
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      for (const inner of Object.values(value)) add(inner)
    }
  }
  return steps
}

describe('copy about finding a song by singing', () => {
  it('the tours say Mercury Sing, and no step says Shazam', () => {
    const steps = everyTourStep()
    expect(steps.length).toBeGreaterThan(50)

    const karaoke = steps.find((step) => step.title === 'Karaoke preferences')
    expect(karaoke?.description).toContain('Mercury Sing')
    for (const step of steps) {
      expect(`${step.title} ${step.description}`).not.toMatch(/shazam/i)
    }
  })

  it("What's New tells the web to say Mercury sing, not Shazam sing", () => {
    const highlight = RELEASE_0_9.highlights.find(
      (item) => item.id === 'mercury-sing',
    )
    expect(highlight?.body).toContain('"Mercury sing"')
    for (const item of RELEASE_0_9.highlights) {
      expect(`${item.title} ${item.body} ${item.tryIt}`).not.toMatch(/shazam/i)
    }
    expect(RELEASE_0_9.alsoIn.join(' ')).not.toMatch(/shazam/i)
  })
})
