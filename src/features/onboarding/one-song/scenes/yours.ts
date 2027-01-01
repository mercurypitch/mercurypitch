// ============================================================
// One song: a song of their own, where the melody leaves the stage
// ============================================================
//
// What stands here are the parts of the song, in rows that can be pressed
// (OwnSong.tsx), so the canvas draws nothing: the notes of the last room fly
// up into the first row, which is the voice, and are gone.

import { TONES } from '../canvas-ink'
import { LOOP_SEC } from '../song'
import type { Scene } from './scene'

export const yours: Scene = {
  place(note, _at, layout, look) {
    look.x = layout.w * (0.1 + (0.8 * note.at) / LOOP_SEC)
    look.y = layout.h * 0.34
    look.w = 8
    look.h = 8
    look.radius = 4
    look.turn = 0
    look.tone = TONES.gold
    look.alpha = 0
    look.glow = 0
    look.textAlpha = 0
  },
}
