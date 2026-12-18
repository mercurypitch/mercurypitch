// ============================================================
// The demo's words: the same in every room
// ============================================================
//
// What the demo kit says around Merc's takes (its pill, its live region,
// its play card and its end card), word for word in Echo, Long note and
// the glide rooms. A room's tooltips are its own (each room's
// demo-cues.ts), and so is anything a room says differently: Long note's
// fast-forward pill, and its mic hint.
//
// The words are messages (demo-words.messages.ts), read each time a word
// is: every key is a getter, so a room that hands this object on reads
// each word in the app's language where it draws it. The end card's title
// is the room kit's "Your turn", the chip a room shows on the singer's
// turn.

import { ROOM_KIT } from '@/components/room-kit/room-kit.messages'
import { DEMO } from './demo-words.messages'

/** The demo's words, each read where it is drawn. */
export const DEMO_WORDS = {
  get watch(): string {
    return DEMO.watch
  },
  get off(): string {
    return DEMO.off
  },
  get on(): string {
    return DEMO.on
  },
  get skip(): string {
    return DEMO.skip
  },
  get ask(): string {
    return DEMO.ask
  },
  get cardTitle(): string {
    return DEMO.cardTitle
  },
  get cardLine(): string {
    return DEMO.cardLine
  },
  get watchButton(): string {
    return DEMO.watchButton
  },
  get notNow(): string {
    return DEMO.notNow
  },
  get endTitle(): string {
    return ROOM_KIT.yourTurn
  },
  get tryIt(): string {
    return DEMO.tryIt
  },
  get again(): string {
    return DEMO.again
  },
  get micHint(): string {
    return DEMO.micHint
  },
}
