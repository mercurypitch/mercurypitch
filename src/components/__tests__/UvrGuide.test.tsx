// ============================================================
// The studio's Guide, step by step
// ============================================================
//
// Where songs can be added, the Guide says how one comes in and is
// separated, and one step says where the work happens: on this device, or
// the Cloud GPU for credits. A native build without Cloud has no way to add
// a song and no Cloud GPU, so its Guide names the example songs instead,
// and says none of the words that point a singer at adding one.
import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { UvrGuide } from '../UvrGuide'

/** The build: the web's, until a case makes it a native one. */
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

/** What the step's content says, with a bar wherever the markup breaks. */
function contentText(): string {
  const content = document.querySelector('[class*="guideContent"]')
  const words: string[] = []
  const walker = document.createTreeWalker(
    content ?? document.body,
    NodeFilter.SHOW_TEXT,
  )
  while (walker.nextNode() !== null) {
    const text = (walker.currentNode.textContent ?? '')
      .replace(/\s+/gu, ' ')
      .trim()
    if (text !== '') words.push(text)
  }
  return words.join(' | ')
}

interface Walked {
  titles: string[]
  /** Everything the steps say, with the header and the buttons. */
  said: string
  /** Each step's content, by its title. */
  steps: Record<string, string>
}

/** Every step's title, and everything the steps say, by their dots. */
function walk(): Walked {
  const titles: string[] = []
  const steps: Record<string, string> = {}
  let said = ''
  for (const dot of screen.getAllByRole('button', { name: /^Go to step / })) {
    fireEvent.click(dot)
    const title = screen.getByRole('heading', { level: 3 }).textContent ?? ''
    titles.push(title)
    steps[title] = contentText()
    said += document.body.textContent ?? ''
  }
  return { titles, said, steps }
}

/** The Guide of one build, walked. */
function guide(native: boolean, cloud: boolean): Walked {
  build.native = native
  build.cloud = cloud
  render(() => <UvrGuide />)
  return walk()
}

/** The first two steps where a song can be added: the web's words. */
const WHAT_IT_DOES =
  'It turns | a song file you own | into a karaoke track: the vocals and the backing are split into separate stems, so you can mute the original singer, keep the band, and have the app score your pitch against the real melody. | Bring your own MP3, WAV or FLAC | Vocals and backing split apart | Lyrics, pitch trail and a score | Nothing is streamed or downloaded for you. | You supply the audio; separation happens on your own device unless you choose the studio GPU.'
const ADD_A_SONG =
  "Upload tab | 1 | Open Upload | The second tab in this panel's header, beside | Sing | . | 2 | Drop files, or click the upload box | MP3, WAV or FLAC, up to 15 at a time. Everything you drop is queued and prepared in order. | 3 | Wait for separation | A progress row appears per song. A four to five minute track takes a couple of minutes on a typical laptop. | On a TV or a tablet with no file manager, | the file picker may not open at all: the browser has nothing to open. Add the song on a phone or computer while signed in, then open it here from your library."

/** The words that point a singer at adding a song, or at the Cloud GPU. */
const ADDS_A_SONG =
  /Cloud|credits|upload|bring your own|you supply|song file you own|studio GPU|MP3|WAV|FLAC|file picker|Add a song|Add the song|separation|you separate/iu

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
      'Mercury Sing',
    ])
    expect(said).toContain('Cloud GPU')
  })

  it('says how a song comes in and is separated, on the web and in a native build with Cloud alike', () => {
    const web = guide(false, false)
    cleanup()
    const native = guide(true, true)

    for (const { titles, steps } of [web, native]) {
      expect(titles.slice(0, 3)).toEqual([
        'What the Karaoke tab does',
        'Add a song',
        'On-device or studio',
      ])
      expect(steps['What the Karaoke tab does']).toBe(WHAT_IT_DOES)
      expect(steps['Add a song']).toBe(ADD_A_SONG)
    }
    expect(native.steps['On-device or studio']).toBe(
      web.steps['On-device or studio'],
    )
    expect(native.steps['Sing it']).toBe(web.steps['Sing it'])
    expect(native.steps['Set lists and the stage']).toBe(
      web.steps['Set lists and the stage'],
    )
  })

  it('has no Cloud GPU step and no step that adds a song in a native build without Cloud', () => {
    const { titles, said } = guide(true, false)

    expect(titles).toEqual([
      'What the Karaoke tab does',
      'The example songs',
      'Sing it',
      'Set lists and the stage',
      'Mercury Sing',
    ])
    expect(said).not.toMatch(ADDS_A_SONG)
  })

  it('names the example songs in a native build without Cloud, and where to find them', () => {
    const { steps } = guide(true, false)

    expect(steps['What the Karaoke tab does']).toBe(
      'It plays | the example songs | as karaoke tracks: each one has its vocals and its backing as separate stems, so you can mute the original singer, keep the band, and have the app score your pitch against the real melody. | Example songs, part of the app | Vocals and backing split apart | Lyrics, pitch trail and a score | Nothing is streamed or downloaded. | The example songs play offline.',
    )
    expect(steps['The example songs']).toBe(
      'In the Karaoke room | 1 | Tap the song\u2019s title | The Songs list opens. The examples are under Examples. | 2 | Pick an example | It is ready to sing, with its lyrics. | 3 | Or choose one in the studio | It goes back to the Karaoke room to be sung.',
    )
  })

  it('says Mercury Sing learns the songs with notes in a native build without Cloud, and nothing of separating one', () => {
    const without = guide(true, false).steps['Mercury Sing']
    cleanup()
    const withCloud = guide(true, true).steps['Mercury Sing']

    expect(withCloud).toContain(
      'It knows each song you separate in the studio, unless you turn that off in Settings. It also learns each song with notes while Mercury Sing is open in the Karaoke room.',
    )
    expect(without).toContain(
      'It learns each song with notes while Mercury Sing is open in the Karaoke room.',
    )
    expect(without).not.toMatch(/separate/iu)
    // The rest of the step is the phone's, the same in both.
    expect(without.slice(without.indexOf(' | 1 | '))).toBe(
      withCloud.slice(withCloud.indexOf(' | 1 | ')),
    )
  })

  it('says nothing with an em dash, in any build', () => {
    for (const [native, cloud] of [
      [false, false],
      [true, true],
      [true, false],
    ] as const) {
      expect(guide(native, cloud).said).not.toContain('—')
      cleanup()
    }
  })

  it('names a capable machine without a dash where the work can happen on the device', () => {
    const { steps } = guide(false, false)

    expect(steps['On-device or studio']).toContain(
      'Needs a reasonably capable machine, not a television.',
    )
    expect(steps['Set lists and the stage']).toContain(
      "The full-screen theatre stage. Same songs, no app chrome. The link is in this panel's header.",
    )
  })
})
