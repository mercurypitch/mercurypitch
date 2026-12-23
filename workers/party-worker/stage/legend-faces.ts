// ============================================================
// Party legend faces — whose portraits light up with a voice
// ============================================================
//
// The singer's own comes first, where the app has given them one
// (own-voiceprint.ts). The app's Voice Mirror sorts its legends into six broad
// voice bands: the ones in the band a song was sung in are next, in a new order
// every time, then those of the bands beside it. Nothing on the screen says so:
// a band is a hint from one song, and no verdict on a voice.

import type { VoiceLegend, VoiceTypeBandId } from '@/lib/mirror/legend-catalog'
import { VOICE_LEGENDS, VOICE_TYPE_BANDS, voiceTypeBand, voiceTypeHint, } from '@/lib/mirror/legend-catalog'

/** More than a show has room for. */
const FACES = 8
/** The lowest and the highest twentieth of what was heard is a crack, a breath
 * or the detector an octave off. */
const STRAY = 0.05

/** The band that `sung`, MIDI numbers in the singer's own octave, lies in. */
function bandOf(sung: readonly number[]): VoiceTypeBandId | null {
  if (sung.length === 0) return null
  const inOrder = sung.slice().sort((a, b) => a - b)
  const low = inOrder[Math.floor(inOrder.length * STRAY)]
  const high = inOrder[Math.ceil(inOrder.length * (1 - STRAY)) - 1]
  return voiceTypeBand(voiceTypeHint(low, high))
}

/** A portrait's name: its file in public/legends, without the ending. */
export function faceOf({ imageSrc }: VoiceLegend): string {
  return imageSrc.replace(/^.*\/|\.\w+$/g, '')
}

/** The names of the portraits that go with a voice, the first ones first. A
 * name of `own` that no portrait has changes nothing. */
export function legendFaces(
  sung: readonly number[],
  own: string | null = null,
): string[] {
  const sungIn = bandOf(sung)
  const home = VOICE_TYPE_BANDS.findIndex(({ id }) => id === sungIn)
  const away = (band: VoiceTypeBandId): number =>
    home < 0
      ? 0
      : Math.abs(VOICE_TYPE_BANDS.findIndex(({ id }) => id === band) - home)
  return VOICE_LEGENDS.map((legend) => ({
    name: faceOf(legend),
    place: faceOf(legend) === own ? -1 : away(legend.band) + Math.random(),
  }))
    .sort((a, b) => a.place - b.place)
    .slice(0, FACES)
    .map(({ name }) => name)
}
