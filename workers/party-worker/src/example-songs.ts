// ============================================================
// Party example songs — the songs every party can sing without YouTube
// ============================================================
//
// The app's three examples (apps/mercurypitch/native-only/karaoke/examples).
// The build writes each one's lyrics and notes to /build/songs/<id>.json, and
// the TV plays the backing track from the bucket the app itself uses. The
// licence asks for the artist's name, the licence and a link, so every place
// that offers or announces one shows them.

export interface ExampleSong {
  /** Also the song's folder in the app's examples and in the bucket. */
  id: string
  title: string
  artist: string
  /** Seconds. */
  duration: number
  license: string
  /** The artist's page for the song. */
  url: string
}

const LICENSE = 'CC BY 4.0'

export const EXAMPLE_SONGS: readonly ExampleSong[] = [
  {
    id: 'goodbye-to-spring',
    title: 'Goodbye to Spring',
    artist: 'Josh Woodward',
    duration: 246,
    license: LICENSE,
    url: 'https://www.joshwoodward.com/song/GoodbyeToSpring',
  },
  {
    id: 'josephine',
    title: 'I’ll Be Right Behind You, Josephine',
    artist: 'Josh Woodward',
    duration: 258,
    license: LICENSE,
    url: 'https://www.joshwoodward.com/song/IllBeRightBehindYouJosephine',
  },
  {
    id: 'nothing-in-the-dark',
    title: 'Nothing in the Dark',
    artist: 'Josh Woodward',
    duration: 285,
    license: LICENSE,
    url: 'https://www.joshwoodward.com/song/NothingInTheDark',
  },
]

export function exampleSong(id: string): ExampleSong | null {
  return EXAMPLE_SONGS.filter((song) => song.id === id)[0] ?? null
}

/** The app's public bucket (STEM_CDN in src/lib/defaults.ts). */
const BUCKET = 'https://pub-2aafe9bb91454abb998beb378a16d44a.r2.dev/demo'

export function exampleAudioUrl(id: string): string {
  return `${BUCKET}/${id}/instrumental.m4a`
}

/** The artist's voice alone, as long as the backing track. */
export function exampleVoiceUrl(id: string): string {
  return `${BUCKET}/${id}/vocal.m4a`
}
