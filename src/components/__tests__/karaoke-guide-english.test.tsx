// ============================================================
// The karaoke studio's guide in English, word for word
// ============================================================
//
// The guide the phone's studio opens, a step at a time: its heading and how
// far along it is, the buttons and the dots that move through it, and what
// each step says. A phone with Mercury Pitch Cloud is told how to add a song
// of its own; a phone without is shown the example songs. Every line is held
// whole, where it stands, with what a screen reader hears of it. The
// website's guide has steps of its own (UvrGuide.test.tsx).
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

const build = vi.hoisted(() => ({ cloud: true }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))

import { saidIn } from '@/tests/helpers/said-in'
import { UvrGuide } from '../UvrGuide'

afterEach(cleanup)

/** Every step of the guide, whole, with Cloud or without. */
function guide(cloud: boolean): string[][] {
  build.cloud = cloud
  const { container } = render(() => <UvrGuide />)
  return screen.getAllByRole('button', { name: /^Go to step / }).map((dot) => {
    fireEvent.click(dot)
    return saidIn(container)
  })
}

/** A step as the guide draws it: its heading, the ways through, its words. */
const step = (
  title: string,
  at: number,
  words: readonly string[],
): string[] => [
  'name: Previous step',
  title,
  `${at} / 4`,
  'name: Next step',
  'name: Go to step 1',
  'name: Go to step 2',
  'name: Go to step 3',
  'name: Go to step 4',
  ...words,
  at === 4 ? 'Close' : 'Next ',
]

const SING_IT = step('Sing it', 3, [
  'In the Karaoke room',
  'Mute the vocal',
  'Tap the stage mic on the right to mute the vocal and sing it yourself. Drag it to keep the vocal low as a guide while you learn it.',
  'Turn the mic on',
  'Your pitch is drawn against the extracted melody as you sing, and scored per note when the take ends.',
  'Add lyrics',
  'The room finds synced lyrics where they exist. For a song without them, it offers to search LRCLIB, or to add your own.',
])

/** The last step under its first line, which each build has its own of. */
const FIND_IT = [
  '1',
  'Tap the microphone',
  'Sing or hum a few seconds of the melody.',
  '2',
  'Pick the match',
  'Candidates are ranked by how closely the melody lines up.',
  '3',
  'Back to the room',
  'The Karaoke room plays the match, ready to sing.',
  'Getting songs ready is a setting. More → Settings → Karaoke → Mercury Sing decides whether new songs are made ready to find.',
]

describe("the phone's guide", () => {
  it('says how a song is added, with Mercury Pitch Cloud', () => {
    expect(guide(true)).toEqual([
      step('What the Karaoke tab does', 1, [
        'It turns a song file you own into a karaoke track: the vocals and the backing are split into separate stems, so you can mute the original singer, keep the band, and have the app score your pitch against the real melody.',
        'Bring your own MP3, M4A, WAV or FLAC',
        'Vocals and backing split apart',
        'Lyrics, pitch trail and a score',
        'Nothing is streamed or downloaded for you. You supply the audio, and our server separates it.',
      ]),
      step('Add a song', 2, [
        'Import a song',
        '1',
        'Tap Import a song',
        'Above the songs here, and in the Karaoke room’s Songs list.',
        '2',
        'Pick songs from Files',
        'MP3, M4A, WAV or FLAC, up to 12 minutes each. A sheet says what they use, and nothing is sent until you tap Separate.',
        '3',
        'Tap Separate',
        'Our server splits each one into voice and music. Its row under Your songs, in the Karaoke room, shows how far it has got.',
      ]),
      SING_IT,
      step('Mercury Sing', 4, [
        'Mercury Sing finds one of your songs when you sing or hum it. In the studio it’s called Sing, under View in the gear. It knows each song you separate in the studio, unless you turn that off in Settings. It also learns each song with notes while Mercury Sing is open in the Karaoke room.',
        ...FIND_IT,
      ]),
    ])
  })

  it('says where the example songs are, without it', () => {
    expect(guide(false)).toEqual([
      step('What the Karaoke tab does', 1, [
        'It plays the example songs as karaoke tracks: each one has its vocals and its backing as separate stems, so you can mute the original singer, keep the band, and have the app score your pitch against the real melody.',
        'Example songs, part of the app',
        'Vocals and backing split apart',
        'Lyrics, pitch trail and a score',
        'Nothing is streamed or downloaded. The example songs play offline.',
      ]),
      step('The example songs', 2, [
        'In the Karaoke room',
        '1',
        'Tap the song’s title',
        'The Songs list opens. The examples are under Examples.',
        '2',
        'Pick an example',
        'It is ready to sing, with its lyrics.',
        '3',
        'Or choose one in the studio',
        'It goes back to the Karaoke room to be sung.',
      ]),
      SING_IT,
      step('Mercury Sing', 4, [
        'Mercury Sing finds a song when you sing or hum it. In the studio it’s called Sing, under View in the gear. It learns each song with notes while Mercury Sing is open in the Karaoke room.',
        ...FIND_IT,
      ]),
    ])
  })

  it('marks in bold what each sentence is about', () => {
    build.cloud = true
    render(() => <UvrGuide />)
    const bold = (): (string | null)[] =>
      [...document.querySelectorAll('p strong')].map((mark) => mark.textContent)
    expect(bold()).toEqual([
      'a song file you own',
      'Nothing is streamed or downloaded for you.',
    ])
    fireEvent.click(screen.getByRole('button', { name: 'Go to step 4' }))
    expect(bold()).toEqual([
      'Mercury Sing',
      'Sing',
      'Getting songs ready is a setting.',
    ])
    cleanup()

    build.cloud = false
    render(() => <UvrGuide />)
    expect(bold()).toEqual([
      'the example songs',
      'Nothing is streamed or downloaded.',
    ])
    fireEvent.click(screen.getByRole('button', { name: 'Go to step 4' }))
    expect(bold()).toEqual([
      'Mercury Sing',
      'Sing',
      'Getting songs ready is a setting.',
    ])
  })
})
