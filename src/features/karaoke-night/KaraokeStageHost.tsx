// The staged half of Karaoke Night: renders the StemMixer performance stage
// for the active song. The playlist runner lives in KaraokeNightRuntime
// (always mounted), so playlists work whether or not a song is staged yet.
// This module owns the heavy imports (the mixer + its styles) — the page
// shell lazy-loads it only when a song goes on stage.
//
// It is mounted once per staged song (KaraokeNightApp keys it by the song),
// whichever way the song got there: the hero's demo, a song link, the rail,
// the zen sheet. So its mount is where a waiting Merc tour hears that a song
// is on stage (src/lib/coach-events.ts), along with the first sung note, the
// score card closing, however it closed, a song stopping with no card to
// close, and Back, told before the stage goes.
//
// An example song tapped on this page opens with Merc's microphone question
// over it (MicAsk.tsx). The song loads and waits; the answer says how it
// starts: counted in just before its first line with the microphone on, or
// from its start.
//
// Sung with the microphone on, it stops after its first verse for a score
// (FirstVerse.tsx). That is a visitor's first score as much as the one at the
// end of the song is, and counts as one. The page keeps it for the next visit
// (verse-best.ts).
import type { JSX } from 'solid-js'
import { batch, createEffect, createSignal, onMount, Show, untrack, } from 'solid-js'
import { LyricsUploaderStyles } from '@/components/LyricsUploader'
import { StemMixer, StemMixerStyles } from '@/components/StemMixer'
import { askToEndList, tonightOpen } from '@/components/tonight/tonight-stage'
import { recordActivity } from '@/db/services/user-activity-service'
import type { NightMusicSessionGuard } from '@/features/play-along/night-music-import'
import { ensureSessionHydrated } from '@/features/stem-mixer/karaoke-playlist-runner'
import { emitCoachEvent } from '@/lib/coach-events'
import { trackFirstValue } from '@/lib/first-value'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import type { StageOpening } from '@/lib/stage-opening'
import type { StageRunCard } from '@/lib/stage-run'
import { isPhoneStage } from '@/lib/use-viewport'
import { isPlaylistActive, stopPlaylist } from '@/stores/karaoke-playlist-store'
import { showNotification } from '@/stores/notifications-store'
import { setKaraokeZen } from '@/stores/ui-store'
import { getUvrSession, initGroupStore, initSessionStore, } from '@/stores/uvr-store'
import { isDemoSessionId } from './demo-song'
import { isExampleSession } from './examples-library'
import { firstVerseOf, keepsGoing } from './first-verse'
import { FIRST_VERSE } from './first-verse-words'
import { FirstVerseCard } from './FirstVerse'
import { trackKaraoke, trackKaraokeOnce, trackKaraokeSessionOnce, } from './funnel'
import type { KaraokeSong } from './KaraokeRailPanels'
import { micAnswer, setMicAnswer } from './mic-ask'
import { MIC_TROUBLE } from './mic-ask-words'
import { MicAskCard } from './MicAsk'
import { seedExamplesLibrary } from './seed-examples'
import { bestVerse, keepVerse } from './verse-best'

/** Inject a component's CSS string once (the studio app injects these at
 *  boot; here they ride along with this lazy chunk). */
function injectStyles(key: string, css: string): void {
  if (document.head.querySelector(`style[data-kn="${key}"]`) !== null) return
  const el = document.createElement('style')
  el.setAttribute('data-kn', key)
  el.textContent = css
  document.head.appendChild(el)
}
injectStyles('stem-mixer', StemMixerStyles)
injectStyles('lyrics-uploader', LyricsUploaderStyles)

/** The page's example songs as rows of the library, as the app puts them there
 *  when it starts. The plus adds songs from the library, and a first visitor
 *  has none of their own in it. The seed decides against the caches, so they
 *  load first. */
async function bringExamples(): Promise<void> {
  await Promise.all([initSessionStore(), initGroupStore()])
  await seedExamplesLibrary()
}

interface KaraokeStageHostProps {
  importOpen?: () => boolean
  registerMusicGuard?: (guard: NightMusicSessionGuard | null) => void
  song: KaraokeSong
  onExit: () => void
  /** Stage a different song (the zen stage's song sheet picks by id). */
  onSong: (song: KaraokeSong) => void
}

export function KaraokeStageHost(props: KaraokeStageHostProps) {
  onMount(() => emitCoachEvent('song-staged'))

  // Mirror of the rail's singSession: verify + re-mint blob URLs before
  // staging (stored object URLs die with the page that minted them).
  let picking = false
  const pickSession = async (
    sessionId: string,
    byItself: boolean,
  ): Promise<void> => {
    // Hydration takes a moment — rapid re-taps must not race each other
    // onto the stage.
    if (picking) return
    picking = true
    try {
      const s = getUvrSession(sessionId)
      if (s === undefined) {
        showNotification('That song is no longer in your library.', 'warning')
        return
      }
      const hydrated = await ensureSessionHydrated(s)
      const outputs = hydrated.outputs
      if (
        (outputs?.vocal ?? '') === '' &&
        (outputs?.instrumental ?? '') === ''
      ) {
        showNotification(
          "This song's audio isn't on this device anymore. Process it again to sing it.",
          'warning',
        )
        return
      }
      // A seeded example is not "their own song" — see examples-library.
      const example = isExampleSession(s)
      trackKaraoke(example ? 'karaoke_example_staged' : 'karaoke_song_staged')
      props.onSong({
        sessionId,
        title: s.originalFile?.name ?? 'Your song',
        stems: { vocal: outputs?.vocal, instrumental: outputs?.instrumental },
        // Sheet picks are explicit taps — start singing right away.
        autoPlay: true,
        // As the page's own example songs: a singer goes on singing. One that
        // comes by itself, with nobody there to answer, only plays.
        askMic:
          example && !IS_NATIVE_BUILD && (!byItself || micAnswer() === 'sing'),
      })
    } finally {
      picking = false
    }
  }

  const exit = (): void => {
    emitCoachEvent('stage-left')
    if (isPlaylistActive()) stopPlaylist()
    props.onExit()
  }
  const leave = (): void => askToEndList(exit)

  // ── The microphone question ──────────────────────────────────
  // Settled as the song is staged: the host is mounted once per song.
  const answeredBefore = micAnswer()
  const [opening, setOpening] = createSignal(
    untrack(() => props.song.askMic === true && !isPlaylistActive()) &&
      answeredBefore !== 'listen',
  )
  const [startAt, setStartAt] = createSignal(
    untrack(() => props.song.initialSeekSec),
  )
  const [sungWith, setSungWith] = createSignal<StageOpening | null>(null)

  const sing = (stage: StageOpening, fromSec: number): void => {
    setMicAnswer('sing')
    batch(() => {
      setStartAt(fromSec)
      setSungWith(stage)
      setOpening(false)
    })
  }
  const listen = (): void => {
    setMicAnswer('listen')
    setOpening(false)
  }
  // A singer's answer goes with their microphone. One that went off during
  // the song, by their own hand or another way, is asked for again before the
  // next; one that is back on is not.
  createEffect(() => {
    const stage = sungWith()
    if (stage !== null) setMicAnswer(stage.micOn() ? 'sing' : null)
  })

  const micQuestion = (stage: StageOpening): JSX.Element => (
    // A song that did not load says so on the stage, with a way to retry.
    <Show when={!stage.failed()}>
      <MicAskCard
        stage={stage}
        straightIn={answeredBefore === 'sing'}
        onSing={(fromSec) => sing(stage, fromSec)}
        onListen={listen}
        onMixer={
          isPhoneStage()
            ? undefined
            : () => {
                // At once: the mixer would put the question up a second time,
                // and a singer's opens the microphone by itself.
                batch(() => {
                  listen()
                  setKaraokeZen(false)
                })
              }
        }
        onLeave={leave}
      />
    </Show>
  )

  const firstScore = (): void => {
    trackKaraokeSessionOnce('karaoke_first_score')
    trackFirstValue('karaoke')
  }

  // ── The first verse ──────────────────────────────────────────
  // An example song's, sung by itself: a playlist has its own flow. So has the
  // list that is made, or about to be, while the song plays.
  const playsOn = (): boolean => isPlaylistActive() || tonightOpen()
  const [verseUp, setVerseUp] = createSignal(false)
  const verse = untrack(() =>
    isPlaylistActive() ? null : firstVerseOf(props.song.sessionId),
  )
  const verseRun: StageRunCard | undefined =
    verse === null
      ? undefined
      : {
          open: verseUp,
          mark: () =>
            keepsGoing() || isPlaylistActive()
              ? null
              : { at: verse.end, label: FIRST_VERSE.mark },
          card: (run) => (
            <FirstVerseCard
              run={run}
              verse={verse}
              onOpen={setVerseUp}
              best={() => bestVerse(props.song.sessionId)}
              playsOn={playsOn}
              onScored={(percent) => {
                keepVerse(props.song.sessionId, percent)
                firstScore()
                void recordActivity('karaoke_scored', {
                  refId: props.song.sessionId,
                  meta: { accuracy: Math.round(percent), part: 'first-verse' },
                })
              }}
              onSongHeard={() =>
                showNotification(FIRST_VERSE.songHeard, 'info')
              }
              onWithoutMic={(why) =>
                showNotification(MIC_TROUBLE[why].title, 'error')
              }
              onLeave={leave}
            />
          ),
        }

  return (
    <StemMixer
      importOpen={props.importOpen}
      registerMusicGuard={props.registerMusicGuard}
      sessionId={props.song.sessionId}
      stems={props.song.stems}
      songTitle={props.song.title}
      practiceMode="full"
      requestedStems={{ vocal: true, instrumental: true }}
      preset="performance"
      showStageSettings={false}
      autoPlay={props.song.autoPlay === true}
      initialSeekSec={startAt()}
      opening={opening() ? micQuestion : undefined}
      run={verseRun}
      zenFirst={props.song.zenFirst}
      karaokeReferenceVocal={isPlaylistActive()}
      onThirtySecondsPlayed={
        isDemoSessionId(props.song.sessionId)
          ? () => trackKaraokeOnce('karaoke_demo_complete')
          : undefined
      }
      onMicGranted={() => trackKaraokeSessionOnce('karaoke_mic_granted')}
      onValidMicPitch={() => {
        trackKaraokeSessionOnce('karaoke_first_pitch')
        emitCoachEvent('pitch-detected')
      }}
      onScoreCreated={firstScore}
      onScorecardViewed={() => {
        trackKaraokeSessionOnce('karaoke_scorecard_view')
      }}
      onScorecardClosed={() => emitCoachEvent('score-closed')}
      onStoppedUnscored={() => emitCoachEvent('song-unscored')}
      onBack={leave}
      onPickSession={(id, byItself) => void pickSession(id, byItself === true)}
      onAddingSongs={() => void bringExamples()}
    />
  )
}
