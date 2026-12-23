// ============================================================
// Party legend faces — whose portraits light up with a voice
// ============================================================
//
// The app's Voice Mirror sorts its legends into six broad voice bands. The
// ones in the band a song was sung in come first, in a new order every time,
// then those of the bands beside it. Nothing on the screen says so: a band is
// a hint from one song, and no verdict on a voice.

import type { VoiceTypeBandId } from '@/lib/mirror/legend-catalog'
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

/** The names of the portraits (public/legends, without the ending), the ones
 * that suit a voice first. */
export function legendFaces(
  sung: readonly number[],
  dice: () => number = Math.random,
): string[] {
  const own = bandOf(sung)
  const home = VOICE_TYPE_BANDS.findIndex((band) => band.id === own)
  const away = (band: VoiceTypeBandId): number =>
    home < 0
      ? 0
      : Math.abs(VOICE_TYPE_BANDS.findIndex(({ id }) => id === band) - home)
  return VOICE_LEGENDS.map(({ band, imageSrc }) => ({
    name: imageSrc.replace(/^.*\/|\.\w+$/g, ''),
    place: away(band) + dice(),
  }))
    .sort((a, b) => a.place - b.place)
    .slice(0, FACES)
    .map(({ name }) => name)
}
