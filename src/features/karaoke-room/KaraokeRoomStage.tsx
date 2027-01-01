// ============================================================
// The Karaoke room (native): the zen player as a room of its own
// ============================================================
//
// Plan S8 §2 and §4. The native Karaoke tab is this room, not the web's
// studio: a picture, the room header the shell draws, and the stem mixer's
// zen stage hosted inside the room's box. The mixer plays; the room decides
// which song, when, and what the shell is told.
//
//   ARRIVAL (D1 A). Nothing goes on the stage until the door has handed the
//   screen over (`roomArrivalHeld`) and the bundled examples are seeded, so a
//   first launch with no network still finds its songs. Then one song is
//   cued, paused at the top: the last one sung, or Goodbye to Spring on a
//   first visit. Nothing plays by itself on arrival.
//
//   THE RUN (D2 A). A song that has started is a run, as a Sing take is: the
//   shell steps the rail aside and brings it back when the song is over. The
//   zen bar IS the transport, so the room registers `ownsTransport` and the
//   shell draws none of its own. Between two songs that follow each other
//   the run is paused, not over.
//
//   PARK AND RESUME. Leaving the tab mid-run parks the song: paused, the
//   microphone let go, the place and the guide vocal kept at module scope
//   (`karaoke-room-store.ts`). The room unmounts; coming back cues the same
//   song at the same place, still a paused run from its first frame, so the
//   rail does not flash back while the song loads again.
//
//   THE DEVICE. The mixer plays on the app's one AudioContext, lent through
//   the bridge (REQ-NRM-033), and the screen stays awake while a song plays.
//
//   BEHIND ANOTHER APP (owner, 2 Oct). With "Keep playing in the background"
//   on, the default, a song the singer leaves the app on keeps playing: the
//   microphone goes, as it does for a park, but not the song. The system is
//   told what is playing (on Android that is also what keeps the app from
//   being frozen), and its media buttons reach the run's own play, pause
//   and stop. With it off, a song the app is sent away from pauses.
//
//   COMING BACK (owner, 2 Oct). A microphone the singer had on when they
//   left comes back on when they do, for a run still going. Never behind
//   another app, and never in the small window: nobody sings at the room
//   from there. On iOS the microphone coming on takes the sound from any
//   other app, as a song starting does (owner, 4 Oct), so there it comes
//   back with the song: at once for a song playing as the singer returns,
//   and with the next press of play for a paused one. Whatever they were
//   listening to meanwhile plays on until then.
//
//   IN A SMALL WINDOW (Android). With "Show lyrics in a small window" on,
//   the default, a singer who leaves the app while a song plays keeps the
//   room in a picture-in-picture window, over whatever app they went to:
//   the line being sung, the next, the title, and nothing of the room's or
//   the shell's chrome (KaraokeLyricsWindow.tsx). The microphone goes as
//   the window opens, as it does when the app is left. The song plays on in
//   there whatever "Keep playing in the background" says, because the page
//   is still on the screen; the system is told what plays, so the window
//   has Android's play and pause. Coming back to the app restores the room
//   as it was (useKaraokePictureInPicture.ts).
//
//   IN A SMALL WINDOW (iOS). iOS puts only video in its window, so the app
//   draws the lyrics there natively, from the song's lyrics worked out ahead
//   (lyric-window-script.ts) and the clock the lock screen is told. The page
//   is hidden behind the other app meanwhile, so the window opens only with
//   "Keep playing in the background" on, and its play and pause reach the
//   run as the lock screen's do. Coming back to the app closes it
//   (docs/plans/mobile-native/ios-lyrics-window.md).
//
//   ON A TV (iOS). With Screen Mirroring or a cable, the TV shows what the
//   singer chose for it (the TV chooser): the room's stage, drawn in the TV's
//   own landscape from what the room sends it while the phone stays the room
//   (useKaraokeTvStage.ts), or the lyrics full screen, from the window's
//   script and the lock screen's clock. With "Keep playing in the
//   background" off the lock screen is told nothing, so the room tells the
//   TV that clock itself.
//
//   SONGS OF YOUR OWN (Stage 2, KARAOKE_IMPORT). The song line counts the
//   songs on their way ("Separating 2") and opens the library, where they
//   are; a song sung loses its New mark; and the options say how many songs
//   are left, a tap from Settings, Karaoke.
//
//   AT REST the room reads its songs' notes, so Find by singing knows them
//   (useKaraokeNotesReading.ts): a song just separated, and once the sheet
//   has been opened, every song.

import type { Component } from 'solid-js'
import { createEffect, createMemo, createSignal, on, onCleanup, onMount, Show, untrack, } from 'solid-js'
import { KARAOKE_ROOM_CLOUD } from '@/components/karaoke-room.cloud.messages'
import type { HostedMixerControls, StemMixerHosting, } from '@/components/stem-mixer-hosting'
import { StemMixer } from '@/components/StemMixer'
import { whenBundledExamplesSeeded } from '@/features/karaoke-night/seed-examples'
import { roomName } from '@/features/rooms/room-names'
import { MUSIC_LEVEL } from '@/features/stem-mixer/master-headroom'
import { TAB_KARAOKE } from '@/features/tabs/constants'
import { useBackgroundSurfaceController } from '@/lib/backgrounds/background-surface'
import { NO_LYRIC_GLANCE } from '@/lib/lyric-glance'
import { KARAOKE_IMPORT } from '@/lib/native-build'
import { asPlaybackCause } from '@/lib/playback-cause'
import { noteSongStart } from '@/stores/airplay-suspicion'
import type { NativeNowPlaying } from '@/stores/native-shell-store'
import { nativeDeviceApi, nativeShellApi, registerRunControls, roomArrivalHeld, } from '@/stores/native-shell-store'
import { checkOutputSoon, SONG_SETTLE_MS } from '@/stores/output-check'
import { holdsOf } from './holds-of'
import { arrivalCue, arrivalSong } from './karaoke-arrival'
import { karaokeClockReport } from './karaoke-clock-report'
import type { Cue, CueOptions } from './karaoke-cue'
import { importsInFlight, markKaraokeSongPlayed } from './karaoke-import-queue'
import { createMediaButtons } from './karaoke-media-buttons'
import { createKaraokeNotesOption } from './karaoke-notes-option'
import { hasNobodySinging } from './karaoke-notes-reader'
import { pinnedRoomToggle } from './karaoke-pinned-toggle'
import { KARAOKE_ROOM } from './karaoke-room.messages'
import styles from './karaoke-room.module.css'
import { createRoomFind } from './karaoke-room-find'
import type { RoomSong } from './karaoke-room-library'
import { hydrateSong, roomLibrary } from './karaoke-room-library'
import { karaokeBackgroundPlay, karaokeLibraryRequest, karaokeLyricsSize, karaokeNoteGlyphs, karaokePlayNext, karaokeSongRequest, karaokeStagedSong, lastSungSong, parkKaraokeSong, rememberSungSong, setKaraokeStagedSong, takeKaraokeLibraryRequest, takeKaraokeSongRequest, takeParkedKaraokeSong, } from './karaoke-room-store'
import { karaokeSongs, songsOptionRow } from './karaoke-songs'
import { KaraokeAirPlayHint } from './KaraokeAirPlayHint'
import { KaraokeFindSheet } from './KaraokeFindSheet'
import { KaraokeLibrarySheet } from './KaraokeLibrarySheet'
import { KaraokeLyricsWindow } from './KaraokeLyricsWindow'
import { KaraokeRoomOptions } from './KaraokeRoomOptions'
import { KaraokeRoomPicker } from './KaraokeRoomPicker'
import { KaraokeSoundStopped } from './KaraokeSoundStopped'
import { isMissing, sayMissingSong } from './missing-song'
import { useKaraokeNotesReading } from './useKaraokeNotesReading'
import { useKaraokeParty } from './useKaraokeParty'
import { useKaraokePictureInPicture, windowShowsThePage, } from './useKaraokePictureInPicture'
import { useKaraokeTvLyricsClock } from './useKaraokeTvLyricsClock'
import { useKaraokeTvStage } from './useKaraokeTvStage'

/** The owner name the room holds the shared AudioContext under. */
export const KARAOKE_AUDIO_OWNER = 'karaoke-room'

/** How long after the singer is back the microphone they had on returns. */
export const MIC_RESTORE_DELAY_MS = 500

export const KaraokeRoomStage: Component = () => {
  const device = untrack(nativeDeviceApi)
  // Before the clock stops (the app leaving, the page hiding without a
  // hold) a playing song pauses with its fade, never mid-note.
  const lease = device?.acquireAudio(KARAOKE_AUDIO_OWNER, {
    prepareToSuspend: () => mixer()?.prepareToSuspend() ?? 0,
  })
  onCleanup(() => {
    // The mixer went first, and a song left while it played still fades, the
    // key change's tail after it. Let go now, the last lease out parks the
    // clock under that fade (docs/agent/MISTAKES.md).
    const fading = mixer()?.prepareToSuspend() ?? 0
    if (fading > 0) setTimeout(() => lease?.release(), fading)
    else lease?.release()
  })

  // A song the shell parked on the way out: this arrival is its return.
  const parked = takeParkedKaraokeSong()

  const [pickerOpen, setPickerOpen] = createSignal(false)
  const [libraryOpen, setLibraryOpen] = createSignal(false)
  const [optionsOpen, setOptionsOpen] = createSignal(false)
  const background = useBackgroundSurfaceController('karaoke', pickerOpen)

  // Read fresh, never memoised: the arrival reads it the moment the seed
  // settles, and the list is a handful of rows.
  const library = (): RoomSong[] => roomLibrary()
  const [seeded, setSeeded] = createSignal(false)
  const [cue, setCue] = createSignal<Cue | null>(null)
  const [mixer, setMixer] = createSignal<HostedMixerControls | null>(null)
  // A run: a song has started and has neither been stopped nor run out.
  const [runOn, setRunOn] = createSignal(parked !== null)

  let alive = true
  let cueToken = 0
  const party = useKaraokeParty(mixer, () => cueToken)
  onCleanup(() => {
    alive = false
    cueToken += 1
  })

  const settle = (): void => {
    if (alive) setSeeded(true)
  }
  void whenBundledExamplesSeeded().then(settle, settle)

  const isPlaying = (): boolean => mixer()?.playing() === true
  const isPaused = (): boolean => runOn() && !isPlaying()

  const indexOf = (entry: Cue): number =>
    library().findIndex((row) => row.sessionId === entry.song.sessionId)

  async function cueSong(song: RoomSong, options: CueOptions): Promise<void> {
    cueToken += 1
    const token = cueToken
    setKaraokeStagedSong(song.sessionId)
    const stems = await hydrateSong(song).catch(() => song.stems)
    if (token !== cueToken) return
    if (isMissing(song, stems)) {
      // The mixer could only fail to load it: the stage keeps its song, or
      // takes an example, and the singer is told what brings it back.
      void sayMissingSong(song)
      const onStage = untrack(cue)
      setKaraokeStagedSong(onStage?.song.sessionId ?? null)
      const examples = library().filter((row) => row.kind === 'example')
      const example = arrivalSong(examples, null, null, null)
      if (onStage !== null || example === null) return
      void cueSong(example, { autoPlay: false, arriving: options.arriving })
      return
    }
    // A song still playing stops with its mixer: a change of song.
    asPlaybackCause('song-change', () => {
      setMixer(null)
      setCue({
        key: token,
        song,
        stems,
        autoPlay: options.autoPlay,
        seekSec: options.seekSec,
        guide: options.guide ?? null,
        arriving: options.arriving === true,
      })
    })
  }

  // Arrival: after the door, after the seed, once.
  let arrived = false
  createEffect(() => {
    if (arrived || roomArrivalHeld() || !seeded()) return
    // First note's "Sing on in Karaoke" is the answer before a parked song
    // (karaoke-arrival.ts).
    const arrival = arrivalCue(
      library(),
      parked,
      untrack(karaokeStagedSong),
      lastSungSong(),
      untrack(karaokeSongRequest),
    )
    if (arrival === null) return
    arrived = true
    // A song the studio handed back while the room was away is the staged
    // song, so this arrival is its answer.
    takeKaraokeSongRequest()
    // A parked song that is no longer in the library cannot come back.
    if (!arrival.resuming) setRunOn(false)
    void cueSong(arrival.song, {
      autoPlay: arrival.autoPlay,
      seekSec: arrival.seekSec,
      guide: arrival.guide,
      arriving: true,
    })
    if (takeKaraokeLibraryRequest()) setLibraryOpen(true)
  })

  // A song the studio handed back (plan S8 §11), or First note: on the
  // stage, playing, from where it asks. One that the room cannot play
  // leaves the stage as it was.
  createEffect(() => {
    if (karaokeSongRequest() === null || !arrived) return
    untrack(() => {
      const request = takeKaraokeSongRequest()
      if (request === null) return
      const song = library().find((row) => row.sessionId === request.sessionId)
      if (song === undefined) {
        setKaraokeStagedSong(cue()?.song.sessionId ?? null)
        return
      }
      void cueSong(song, { autoPlay: true, seekSec: request.seekSec })
    })
  })

  // The room's songs, asked for from outside it (First note, for a singer
  // with none of their own yet): the library, where Import is.
  createEffect(() => {
    if (!karaokeLibraryRequest() || !arrived) return
    if (untrack(takeKaraokeLibraryRequest)) setLibraryOpen(true)
  })

  // A song that starts is a run, and the one the next arrival cues.
  createEffect(
    on(isPlaying, (playing) => {
      if (!playing) return
      setRunOn(true)
      // The place a park kept is over once the song plays on.
      takeParkedKaraokeSong()
      // On AirPlay alone, a test build writes its audio report then.
      noteSongStart()
      // Where the sound goes, read again once WebKit's session is up on its
      // route: the press's own check may have read it idle (output-check.ts).
      checkOutputSoon('song', SONG_SETTLE_MS)
      const entry = untrack(cue)
      if (entry === null) return
      rememberSungSong(entry.song.sessionId)
      if (KARAOKE_IMPORT) markKaraokeSongPlayed(entry.song.sessionId)
    }),
  )

  const step = (entry: Cue, direction: 1 | -1): void => {
    const target = library()[indexOf(entry) + direction]
    if (indexOf(entry) < 0 || target === undefined) return
    // Next and back keep the play state: a playing song plays the next one.
    void cueSong(target, { autoPlay: isPlaying() })
  }

  /** What follows a song that ran out: the mixer starts it (onEnded). */
  const songEnded = (entry: Cue): (() => void) | undefined => {
    const index = indexOf(entry)
    const next =
      karaokePlayNext() && index >= 0 ? library()[index + 1] : undefined
    if (next === undefined) {
      setRunOn(false)
      return undefined
    }
    return () => {
      // The system's Stop can end the run while the score is still up.
      if (runOn()) void cueSong(next, { autoPlay: true })
    }
  }

  const hostingFor = (entry: Cue): StemMixerHosting => ({
    audio: lease,
    keepsPlayingHidden: () => systemPlayback(),
    stage: {
      byline: () => entry.song.credit ?? entry.song.artist,
      onOpenLibrary: () => {
        setLibraryOpen(true)
      },
      party: () => {
        const way = nativeShellApi()?.party
        return way === undefined || way.isOn() ? null : way
      },
      lyricsSize: karaokeLyricsSize,
      noteGlyphs: karaokeNoteGlyphs,
      // Two conditionals on the constant, which a build without Import folds
      // away, so neither the queue nor Cloud's words are referenced there.
      badge: () => {
        const coming = KARAOKE_IMPORT ? importsInFlight() : 0
        return KARAOKE_IMPORT && coming > 0
          ? KARAOKE_ROOM_CLOUD.separating(coming)
          : null
      },
      arriving: entry.arriving,
    },
    attach: (controls) => {
      if (entry.key !== cueToken) return
      setMixer(controls)
      if (entry.guide !== null) controls.setGuide(entry.guide)
    },
    hasPrev: () => indexOf(entry) > 0,
    hasNext: () => {
      const index = indexOf(entry)
      return index >= 0 && index < library().length - 1
    },
    onPrev: () => {
      step(entry, -1)
    },
    onNext: () => {
      step(entry, 1)
    },
    onEnded: () => songEnded(entry),
  })

  // Where the song is: the mixer's clock once it has loaded, and until then
  // the place the cue asked for, so a quick leave does not lose it.
  const placeOf = (entry: Cue, controls: HostedMixerControls | null): number =>
    controls !== null && !controls.loading()
      ? controls.elapsed()
      : (entry.seekSec ?? 0)

  // A song picked in the library goes on the stage as Next would put it:
  // playing if one was playing. The song already there just closes the list.
  const pick = (song: RoomSong): void => {
    setLibraryOpen(false)
    if (song.sessionId === cue()?.song.sessionId) return
    void cueSong(song, { autoPlay: isPlaying() })
  }

  // Find by singing (karaoke-room-find.ts), from the Songs sheet.
  const find = createRoomFind({
    songs: library,
    seeded: whenBundledExamplesSeeded,
    clearStage: () => {
      setLibraryOpen(false)
      const controls = mixer()
      asPlaybackCause('find', () => controls?.pause())
    },
    play: (song, seekSec) => {
      void cueSong(song, { autoPlay: true, seekSec })
    },
  })

  // Manage songs (plan S8 §5): the studio, pushed over the room. The song
  // stops first; the studio is a list to work on, not a stage.
  const openStudio = (): void => {
    asPlaybackCause('studio', () => mixer()?.pause())
    nativeShellApi()?.openKaraokeStudio?.()
  }

  // Back closes what the room has open over its stage before it leaves.
  const closeRoomOverlay = (): boolean => {
    // First: the voice picker stands over the options it was opened from.
    if (mixer()?.closeVoicePicker() === true || find.close()) return true
    if (pickerOpen()) {
      setPickerOpen(false)
      return true
    }
    if (optionsOpen()) {
      setOptionsOpen(false)
      return true
    }
    if (libraryOpen()) {
      setLibraryOpen(false)
      return true
    }
    // Last: the card stands under the sheets.
    return mixer()?.closeScore() ?? false
  }

  // The notes over the lyrics, for every song that has them or can have
  // them read, read on the tap (karaoke-notes-option.ts).
  const notes = createKaraokeNotesOption({
    mixer,
    cueKey: () => cue()?.key ?? null,
  })

  // As zen's pill reads it: a share of the level the app ships at.
  const musicPercent = (): number | null => {
    const controls = mixer()
    if (controls === null) return null
    return Math.round(
      (controls.musicLevel() / MUSIC_LEVEL.spec.defaultValue) * 100,
    )
  }

  const pause = (): void => {
    mixer()?.pause()
  }
  const resume = (): void => {
    mixer()?.play()
  }
  const stop = (): void => {
    const controls = mixer()
    controls?.pause()
    controls?.seek(0)
    setRunOn(false)
  }
  const park = (): void => {
    const controls = mixer()
    controls?.pause()
    controls?.releaseMic()
    const entry = cue()
    if (entry === null) return
    parkKaraokeSong({
      sessionId: entry.song.sessionId,
      seconds: placeOf(entry, controls),
      guide: controls?.guide() ?? entry.guide,
    })
  }

  onMount(() => {
    onCleanup(
      registerRunControls({
        tab: TAB_KARAOKE,
        roomLabel: roomName('karaoke'),
        ownsTransport: true,
        get optionsLabel() {
          return KARAOKE_ROOM.options
        },
        isPlaying,
        isPaused,
        pause: () => asPlaybackCause('shell', pause),
        resume: () => asPlaybackCause('shell', resume),
        stop: () => asPlaybackCause('shell', stop),
        park: () => asPlaybackCause('park', park),
        openOptions: () => {
          setOptionsOpen(true)
        },
        // The chip in the room header: the room's picture (R5).
        openRoomPicker: () => {
          setPickerOpen(true)
        },
        ...holdsOf(mixer, [pickerOpen, libraryOpen, optionsOpen, find.isOpen]),
        closeRoomOverlay,
        pinnedToggle: () => pinnedRoomToggle(notes),
      }),
    )
  })

  // A song the app is sent away from lets the microphone go either way. It
  // keeps playing when the singer asked for that (see BEHIND ANOTHER APP);
  // otherwise it pauses, and play is one tap on the way back.
  const backgroundPlay = (): boolean =>
    device !== null && karaokeBackgroundPlay()

  // The microphone on the way out and back in (see COMING BACK). Put back
  // a moment after the return rather than on it: swiping Android's window
  // away reports the window closed and the page hidden in either order, and
  // the microphone must not come on for an instant behind the next app.
  let micToRestore = false
  let restoreTimer: ReturnType<typeof setTimeout> | undefined
  const letMicGo = (controls: HostedMixerControls | null): void => {
    if (controls === null) return
    if (controls.micOn()) micToRestore = true
    controls.releaseMic()
  }
  const restoreMicSoon = (): void => {
    clearTimeout(restoreTimer)
    if (!micToRestore) return
    restoreTimer = setTimeout(() => {
      restoreTimer = undefined
      if (document.visibilityState === 'hidden' || inWindow()) return
      // iOS: it would stop whatever the singer was listening to meanwhile.
      // It waits for the song instead (see the effect below).
      if (device?.micStopsOtherApps === true && !isPlaying()) return
      micToRestore = false
      const controls = mixer()
      if (controls !== null && runOn()) controls.resumeMic()
    }, MIC_RESTORE_DELAY_MS)
  }
  onCleanup(() => {
    clearTimeout(restoreTimer)
  })
  // A microphone kept for the song comes back as the song plays, whichever
  // way play was pressed.
  createEffect(
    on(
      isPlaying,
      (playing) => {
        if (playing) restoreMicSoon()
      },
      { defer: true },
    ),
  )
  // Turned on by hand meanwhile, the microphone needs no putting back, and
  // one the singer then turns off again stays off.
  createEffect(() => {
    if (mixer()?.micOn() === true) micToRestore = false
  })
  // The small window (see IN A SMALL WINDOW). What is open over the stage
  // closes as it opens: nobody can tap a sheet in there, and coming back
  // finds the stage.
  const inWindow = useKaraokePictureInPicture({
    device,
    playing: isPlaying,
    backgroundPlay,
    // On iOS the window draws the lyrics itself, from the whole song worked
    // out ahead; the mixer has them once the song is in.
    lyrics: () => {
      const entry = cue()
      const controls = mixer()
      return entry === null || controls === null
        ? null
        : controls.lyricWindowScript(entry.song.title)
    },
    onEnter: () => {
      letMicGo(mixer())
      setPickerOpen(false)
      setOptionsOpen(false)
      setLibraryOpen(false)
      find.close() // its listening holds a mic of its own
    },
    onExit: restoreMicSoon,
  })
  // A TV that draws the room's stage (a test build's switch): the song and
  // where it is, for as long as the TV shows it (useKaraokeTvStage.ts).
  useKaraokeTvStage({
    device,
    mixer,
    title: () => cue()?.song.title ?? null,
    // Read by the mixer on the stage, or by the room before.
    noVocals: () => {
      const song = cue()?.song
      if (song === undefined) return false
      return (
        mixer()?.heardNoNotes() === true || hasNobodySinging(song.sessionId)
      )
    },
  })
  // The run is the system's business while the song is behind another app,
  // and while it is in the window: that is where the window's play and
  // pause come from, and the hold keeps the clock running if the app is
  // reported as gone while the window is still up.
  const systemPlayback = (): boolean => backgroundPlay() || inWindow()
  // The room's compact view, for a window that shows the page (Android).
  // iOS's window draws the lyrics itself, and the page stays the room.
  const pageInWindow = (): boolean => inWindow() && windowShowsThePage(device)
  const [pageHidden, setPageHidden] = createSignal(
    document.visibilityState === 'hidden',
  )
  const onVisibility = (): void => {
    const hidden = document.visibilityState === 'hidden'
    setPageHidden(hidden)
    if (!hidden) {
      restoreMicSoon()
      return
    }
    clearTimeout(restoreTimer)
    find.close() // its listening holds a mic of its own
    const controls = mixer()
    if (controls === null) return
    if (!backgroundPlay() && controls.playing()) {
      asPlaybackCause('page-hidden', () => controls.pause())
    }
    letMicGo(controls)
  }
  document.addEventListener('visibilitychange', onVisibility)
  onCleanup(() => {
    document.removeEventListener('visibilitychange', onVisibility)
  })
  // The songs' notes, read while the room rests (see AT REST).
  useKaraokeNotesReading({
    seeded,
    mixer,
    pageHidden,
    inWindow,
    findListening: find.listening,
  })

  // The clock keeps running behind another app for as long as the run does,
  // through the gap between two songs, where the next one starts by itself.
  // A song paused back there lets it go: a paused run is a loaded song that
  // is not playing, and silence is no reason to keep the app awake.
  const pausedRun = (): boolean => {
    const controls = mixer()
    return controls !== null && !controls.loading() && !controls.playing()
  }
  const holdingAudio = createMemo(
    () => systemPlayback() && runOn() && !(pageHidden() && pausedRun()),
  )
  createEffect(
    on(holdingAudio, (hold) => {
      if (!hold || device === null) return
      onCleanup(device.holdAudioInBackground(KARAOKE_AUDIO_OWNER))
    }),
  )

  // What the system shows as playing: the run's song, playing or paused,
  // and nothing once the run is over. With it goes where the song is, for
  // the notification's progress bar and the lock screen's, read off the
  // clock the lyrics follow so the bar and the words agree. Told again on
  // play, pause, a jump (a seek, a line tapped, a loop going round), a new
  // speed, a song length arriving and the song's clock starting, and never
  // per frame: the system runs the bar on by itself from the last report.
  let announced = false
  const announce = (song: NativeNowPlaying | null): void => {
    if (song === null && !announced) return
    announced = song !== null
    device?.nowPlaying(song)
  }
  createEffect(() => {
    const entry = cue()
    if (!systemPlayback() || !runOn() || entry === null) {
      announce(null)
      return
    }
    // The system's player always names an artist, as other music players do:
    // a song without one says so rather than leaving the line blank.
    const artist = entry.song.credit ?? entry.song.artist
    const controls = mixer()
    const clock = karaokeClockReport(controls)
    announce({
      title: entry.song.title,
      artist:
        artist === null || artist.trim() === ''
          ? KARAOKE_ROOM.unknownArtist
          : artist,
      ...clock,
      // Paused for a call or another app, not by a press: iOS may bring it
      // back when a call ends (webkit-now-playing).
      interrupted: !clock.playing && controls?.interrupted() === true,
    })
  })
  onCleanup(() => {
    announce(null)
  })

  // A TV showing the lyrics runs on the clock those reports carry, so while
  // there are none the room tells it the clock itself.
  useKaraokeTvLyricsClock({ device, mixer, reported: systemPlayback, runOn })

  // The notification's buttons, the lock screen's, a headset's, a remote's
  // and the lyrics window's, and the system's progress bar, each said as
  // its source's doing (karaoke-media-buttons.ts).
  const onMediaButton = createMediaButtons({
    mixer,
    runOn,
    isPlaying,
    resume,
    pause,
    stop,
  })
  createEffect(
    on(systemPlayback, (on) => {
      if (!on || device === null) return
      onCleanup(device.onMediaAction(onMediaButton))
    }),
  )

  // The screen stays on while a song plays, and only then.
  let awake = false
  const keepAwake = (on: boolean): void => {
    if (on === awake) return
    awake = on
    device?.keepAwake(on)
  }
  createEffect(() => {
    keepAwake(isPlaying())
  })
  onCleanup(() => {
    keepAwake(false)
  })

  return (
    <div
      class={styles.room}
      classList={{ [styles.inWindow]: pageInWindow() }}
      data-testid="karaoke-room"
      style={background.resolvedStyle()}
    >
      {/* data-room-background: the picture a door's clone waits on before it
          fades (apps/mercurypitch alley-entry.ts). */}
      <div class={styles.cover} data-room-background />
      <div class={styles.scrim} data-room-scrim />
      {/* Unseen and out of reach under the small window: its pills and bar
          would sit over the lyrics there, and a tap never reaches them. The
          stage stays mounted, because it is the song's clock. */}
      <div
        class={styles.stage}
        inert={pageInWindow()}
        data-testid="karaoke-stage"
      >
        <Show when={cue()} keyed>
          {(entry) => (
            <StemMixer
              sessionId={entry.song.sessionId}
              stems={entry.stems}
              songTitle={entry.song.savedTitle ?? entry.song.title}
              practiceMode="full"
              requestedStems={{ vocal: true, instrumental: true }}
              preset="performance"
              showStageSettings={false}
              autoPlay={entry.autoPlay && !find.isOpen() && !party.held(entry)}
              initialSeekSec={entry.seekSec}
              hosted={hostingFor(entry)}
            />
          )}
        </Show>
        <KaraokeSoundStopped mixer={mixer} />
        <KaraokeAirPlayHint mixer={mixer} />
      </div>
      <Show when={pageInWindow() ? cue() : null} keyed>
        {(entry) => (
          <KaraokeLyricsWindow
            title={entry.song.title}
            glance={mixer()?.lyricGlance() ?? NO_LYRIC_GLANCE}
          />
        )}
      </Show>
      <KaraokeLibrarySheet
        isOpen={libraryOpen()}
        close={() => setLibraryOpen(false)}
        songs={library}
        currentId={() => cue()?.song.sessionId ?? null}
        onPick={pick}
        onFind={find.open}
      />
      <KaraokeFindSheet
        isOpen={find.isOpen()}
        close={() => find.close()}
        host={find.host}
        onMic={find.heldMic}
        missOf={find.missOf}
      />
      <KaraokeRoomOptions
        isOpen={optionsOpen()}
        close={() => setOptionsOpen(false)}
        notes={notes}
        musicPercent={musicPercent}
        onResetMusicLevel={() => mixer()?.resetMusicLevel()}
        keyControl={() => mixer()?.key ?? null}
        onAllSettings={() => nativeShellApi()?.pushSettings()}
        songsRow={() =>
          KARAOKE_IMPORT ? songsOptionRow(karaokeSongs()) : null
        }
        // The songs left are Mercury Pitch Cloud's, in Settings itself
        // (S7b §5), not Karaoke's own screen.
        onSongs={() => nativeShellApi()?.pushSettings()}
        onManageSongs={
          nativeShellApi()?.openKaraokeStudio === undefined
            ? undefined
            : openStudio
        }
        party={party.way()}
      />
      <KaraokeRoomPicker
        isOpen={pickerOpen()}
        close={() => setPickerOpen(false)}
        background={background}
      />
    </div>
  )
}
