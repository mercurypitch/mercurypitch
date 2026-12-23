// ============================================================
// The TV stage, as the bridge hands it to the Karaoke room
// ============================================================
//
// iOS: a TV connected to the phone that draws the room's stage once the
// singer picks the stage for it (the TV chooser, src/shell/tv/), or a test
// build's "Stage on a connected TV" is on (ios/App/App/LyricsWindow/
// TVStage.swift). The room hears whether the TV shows it and sends what to
// draw (src/features/karaoke-room/useKaraokeTvStage.ts); none of it exists
// on Android or the web, where no TV takes the stage.
//
// A TV the singer gave the stage before shows it as soon as it connects, on
// whatever screen the phone is: its idle screen, in the page's own English.
// So while no room is open the app says idle itself, with the words of its
// language, as it starts and as the language turns. The plugin keeps the
// newest message for a stage that comes up later (TVStage.swift). A phone
// whose words are the page's own has nothing to say.

import { onTvStage, pictureInPictureNeedsLyrics, readTvStage, sendTvStage, } from '@irchiinnuss/mobile-runtime/platform'
import { createEffect, createRoot, on } from 'solid-js'
import { createPhoneWords, withWords } from '@/lib/tv-stage/phone-words'
import { TV_STAGE_IDLE } from '@/lib/tv-stage/protocol'
import type { NativeTvStage } from '@/stores/native-shell-store'

/**
 * Whether the TV shows the stage, as it stands and then on every change.
 * The first read is dropped if a change was heard before it came back, or
 * once the room has stopped listening.
 */
function watchTvStage(handler: (showing: boolean) => void): () => void {
  let heard = false
  let listening = true
  const stop = onTvStage((state) => {
    heard = true
    handler(state.showing)
  })
  void readTvStage().then((state) => {
    if (listening && !heard && state !== null) handler(state.showing)
  })
  return () => {
    listening = false
    stop()
  }
}

/**
 * Idle in the phone's language, whenever it changes and no room is there to
 * say it: for as long as the app runs.
 */
function sayIdleBetweenRooms(
  send: NativeTvStage['send'],
  roomOpen: () => boolean,
): void {
  createRoot(() => {
    createEffect(
      on(createPhoneWords(), (words, before) => {
        if (words === before || roomOpen()) return
        send(withWords(TV_STAGE_IDLE, words))
      }),
    )
  })
}

/** The stage on a connected TV, or null on a phone that cannot give one. */
export function createTvStage(): NativeTvStage | null {
  // The phone whose app draws on a TV itself is the one whose lyrics window
  // draws itself: iOS.
  if (!pictureInPictureNeedsLyrics()) return null
  const send: NativeTvStage['send'] = (message) => {
    // A build without the stage shows nothing; a frame is not worth an
    // unhandled rejection.
    void sendTvStage(message).catch(() => undefined)
  }
  let rooms = 0
  sayIdleBetweenRooms(send, () => rooms > 0)
  return {
    watch: (handler) => {
      rooms += 1
      const stop = watchTvStage(handler)
      return () => {
        rooms -= 1
        stop()
      }
    },
    send,
  }
}
