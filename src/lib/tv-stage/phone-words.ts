// ============================================================
// TV stage words, the phone's side: what it sends the page
// ============================================================
//
// The page on the TV writes six lines by itself, and does not know what
// language the phone speaks, nor whether it is a phone. So the phone sends
// them (tv-stage.messages.ts) with a song and with idle, and again when the
// app turns to another language, and with them the sign that language puts
// after the score's percentage. One that speaks the page's own English
// (stage-words.ts) sends none, and its messages are what they were before
// there were words. An iPad or a tablet sends them in English too: the page's
// own say "your phone".
//
// Two send them: the Karaoke room while it is open (useKaraokeTvStage.ts),
// and the native app while no room is (its bridge to the stage,
// apps/mercurypitch/src/infrastructure/native-tv-stage.ts). The page itself
// must not import this file: it loads nothing of the language layer.
//
// Tests: src/features/karaoke-room/tv-stage-words.test.ts, and the bridge's.

import type { Accessor } from 'solid-js'
import { createMemo } from 'solid-js'
import { deviceNoun } from '@/lib/device-noun'
import { percentSign } from '@/lib/i18n/format'
import type { TvStageIdle, TvStageSong } from './protocol'
import type { TvStageWords } from './stage-words'
import { STAGE_ENGLISH } from './stage-words'
import { TV_STAGE } from './tv-stage.messages'

const sameWords = (a?: TvStageWords, b?: TvStageWords): boolean =>
  JSON.stringify(a) === JSON.stringify(b)

/** What the stage writes by itself, or nothing where its English will do. */
function wordsNow(): TvStageWords | undefined {
  const { paused, ready, next, sing, noVocals } = TV_STAGE
  const device = deviceNoun()
  const press = TV_STAGE.press(device)
  const choose = TV_STAGE.choose(device)
  const percent = percentSign()
  const words = {
    paused,
    ready,
    next,
    press,
    choose,
    sing,
    noVocals,
    percent,
  }
  return sameWords(words, STAGE_ENGLISH) ? undefined : words
}

/**
 * The words as they stand, under the caller's owner. Compared by what they
 * say: a language arrives in many parts, each of them has every message read
 * again, and a whole song goes with these.
 */
export function createPhoneWords(): Accessor<TvStageWords | undefined> {
  const words = createMemo(wordsNow, undefined, { equals: sameWords })
  return words
}

/** A song or idle with the words it brings, or as it is without any. */
export function withWords<Message extends TvStageSong | TvStageIdle>(
  message: Message,
  words: TvStageWords | undefined,
): Message {
  return words === undefined ? message : { ...message, words }
}
