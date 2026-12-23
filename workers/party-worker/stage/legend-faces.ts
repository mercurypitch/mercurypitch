// ============================================================
// Party legend faces — whose portraits light up with a voice
// ============================================================
//
// The singer's own comes first, where the app has given them one
// (own-voiceprint.ts). The app's Voice Mirror sorts its legends into six broad
// voice bands: the ones in the band a song was sung in are next, in a new order
// every time, then those of the bands beside it. Of each pair the first one
// smiles, as long as the band has anybody who does. Nothing on the screen says
// so: a band is a hint from one song, and no verdict on a voice.

import type { VoiceLegend, VoiceTypeBandId } from '@/lib/mirror/legend-catalog'
import { VOICE_LEGENDS, VOICE_TYPE_BANDS, voiceTypeBand, voiceTypeHint, } from '@/lib/mirror/legend-catalog'
import { smilesFirst } from '../client/score-show'

/** More than a show has room for. */
const FACES = 8
/** The lowest and the highest twentieth of what was heard is a crack, a breath
 * or the detector an octave off. */
const STRAY = 0.05

/** They scowl or shout into the room, and somebody has just sung there. As a
 * singer's own portrait they are as good as any. */
const GRIM = ['bruce-dickinson', 'johnny-cash']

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

/** How many bands lie between each one and the one that was sung in. */
function awayFrom(sung: readonly number[]): (band: VoiceTypeBandId) => number {
  const placeOf = (band: VoiceTypeBandId | null): number =>
    VOICE_TYPE_BANDS.findIndex(({ id }) => id === band)
  const home = placeOf(bandOf(sung))
  return (band) => (home < 0 ? 0 : Math.abs(placeOf(band) - home))
}

/** The names of the portraits that go with a voice, the first ones first. A
 * name of `own` that no portrait has changes nothing. */
export function legendFaces(
  sung: readonly number[],
  own: string | null = null,
): string[] {
  const away = awayFrom(sung)
  const mine = VOICE_LEGENDS.map(faceOf).filter((name) => name === own)
  const others = VOICE_LEGENDS.map((legend) => ({
    name: faceOf(legend),
    away: away(legend.band),
    place: Math.random(),
  }))
    .filter(({ name }) => name !== own && GRIM.indexOf(name) < 0)
    .sort((a, b) => a.away - b.away || a.place - b.place)
  return VOICE_TYPE_BANDS.reduce<string[]>((faces, _, far) => {
    const band = others.filter((one) => one.away === far)
    return faces.concat(
      smilesFirst(
        band.map(({ name }) => name),
        faces.length,
      ),
    )
  }, mine).slice(0, FACES)
}
