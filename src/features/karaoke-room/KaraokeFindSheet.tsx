// ============================================================
// Find by singing: the room listens, and the song joins you
// ============================================================
//
// Opened from the Songs sheet. The singer sings a bit of a song, any part,
// in any octave, and the room's library is matched as they sing: the web's
// Mercury Sing engine (mercury-sing-engine.ts) with the room's own host
// (karaoke-room-find.ts). The closest songs come up as rows. When one is
// clearly it, the room cues it where the singer has got to and this sheet
// goes; a tap on a row does that at once. Until something matches, the
// songs listened for are the rows, and a tap opens one from the top.
//
// The engine lives only while the sheet is open, and is loaded when it
// first opens (KaraokeFindListening.tsx): the mic is opened as the sheet
// comes up and let go as it goes. The room stops its own song before
// opening this, or its sound would be matched.

import type { JSX } from 'solid-js'
import { createSignal, lazy, Show, Suspense } from 'solid-js'
import { Sheet } from '@/components/mobile/Sheet'
import roomSheet from '@/components/room-stage/room-sheet.module.css'
import { RoomSheetHead } from '@/components/room-stage/RoomSheet'
import { KARAOKE_SONG_CARD } from '@/lib/karaoke-song-card.messages'
import styles from './karaoke-room.module.css'
import type { FingerprintMiss, MercurySingHost } from './karaoke-room-find'
import { FIND_STATUS } from './karaoke-room-find'
import { SingFindGlyph } from './karaoke-room-glyphs'

/** The listening itself, loaded when the sheet first opens. */
const Listening = lazy(() =>
  import('./KaraokeFindListening').then((m) => ({
    default: m.KaraokeFindListening,
  })),
)

export interface KaraokeFindSheetProps {
  isOpen: boolean
  close: () => void
  host: MercurySingHost
  /**
   * Told whether the listening holds the mic: the room reads no songs'
   * notes while it does (useKaraokeNotesReading.ts).
   */
  onMic?: (held: boolean) => void
  /** What the latest listening found of a song it could not fingerprint. */
  missOf?: (sessionId: string) => FingerprintMiss | null
}

export function KaraokeFindSheet(props: KaraokeFindSheetProps): JSX.Element {
  // Each listening is its own mount: Listen again counts on, and a new
  // engine opens the mic afresh.
  const [round, setRound] = createSignal(1)
  return (
    <Sheet
      isOpen={props.isOpen}
      close={() => props.close()}
      ariaLabel={KARAOKE_SONG_CARD.mercurySing}
      // Its rows come and go as the singer is heard: one height, or the
      // sheet's top jumps with each of them.
      snap="tall"
    >
      <div class={roomSheet.sheet} data-testid="karaoke-find">
        <RoomSheetHead
          title={
            <>
              <span class={styles.findTitleGlyph} aria-hidden="true">
                <SingFindGlyph />
              </span>
              {KARAOKE_SONG_CARD.mercurySing}
            </>
          }
          onClose={() => props.close()}
          closeTestId="karaoke-find-close"
        />
        <Show when={props.isOpen && round()} keyed>
          {(listening) => (
            <Suspense
              fallback={<p class={styles.findStatus}>{FIND_STATUS.starting}</p>}
            >
              <Listening
                host={props.host}
                again={() => setRound(listening + 1)}
                onMic={(held) => props.onMic?.(held)}
                missOf={(sessionId) => props.missOf?.(sessionId) ?? null}
              />
            </Suspense>
          )}
        </Show>
      </div>
    </Sheet>
  )
}
