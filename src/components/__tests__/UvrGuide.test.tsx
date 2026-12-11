// ============================================================
// The studio's Guide, step by step
// ============================================================
//
// Where songs can be separated on the studio GPU, one step says where the
// work happens: on this device, or the Cloud GPU for credits. A native
// build without Cloud has no Cloud GPU, so it has no such step.
import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { UvrGuide } from '../UvrGuide'

/** The build: the web's, until a case makes it a native one without Cloud. */
const build = vi.hoisted(() => ({ native: false, cloud: false }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))

/** Every step's title, and everything the steps say, by their dots. */
function walk(): { titles: string[]; said: string } {
  const titles: string[] = []
  let said = ''
  for (const dot of screen.getAllByRole('button', { name: /^Go to step / })) {
    fireEvent.click(dot)
    titles.push(screen.getByRole('heading', { level: 3 }).textContent ?? '')
    said += document.body.textContent ?? ''
  }
  return { titles, said }
}

afterEach(() => {
  cleanup()
  build.native = false
  build.cloud = false
})

describe('the Guide', () => {
  it('says where the work happens, the Cloud GPU among it, where songs can be separated there', () => {
    render(() => <UvrGuide />)

    const { titles, said } = walk()
    expect(titles).toEqual([
      'What the Karaoke tab does',
      'Add a song',
      'On-device or studio',
      'Sing it',
      'Set lists and the stage',
      'Shazam & Sing',
    ])
    expect(said).toContain('Cloud GPU')
  })

  it('has no Cloud GPU step in a native build without Cloud', () => {
    build.native = true
    render(() => <UvrGuide />)

    const { titles, said } = walk()
    expect(titles).toEqual([
      'What the Karaoke tab does',
      'Add a song',
      'Sing it',
      'Set lists and the stage',
      'Shazam & Sing',
    ])
    expect(said).not.toMatch(/Cloud|credits/u)
  })
})
