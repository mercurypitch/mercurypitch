// ============================================================
// First note's songs: the pill over the mic, and the sheet it opens
// ============================================================
//
// Where a run's songs come from (first-note-choices.ts): the examples the
// app ships, the singer's own songs, or a mix. The pill sits over the mic
// at rest and names the choice; the sheet holds the three, and the
// singer's own songs with what the phone knows of each (the Ear rooms
// canvas, C1): the entries it found, how far a read has got, or that a
// song sits out, and why, in plain words (too few clear entries, too long
// for the phone to read, no voice in it). A song with too few clear entries
// has an "i" that opens why under its row, counted: how many of its lines
// had no pause before them, how many started with no clear note, and so on
// (first-note-left-out.ts; the owner's ask, 1 Nov 2026). A song read
// already can be read again from its row: one an older read left out, say
// (owner, 29 Oct). A singer with no song of their own split yet is told how
// one comes to be here, with the way to it when the shell offers one (A2:
// the Karaoke room's songs, where Import is). A native build without Cloud
// has no way to one, so on a phone with none it offers the examples alone,
// with no Your songs and no word of splitting one; songs the phone holds
// are listed under all three choices, with no way to more. The owner
// decided that First note without Cloud gets no new words, only fewer. The
// words of a way to one (NoSongsYet, sourceLine) are each a plain
// conditional on the constants, which that build folds away.
//
// Last, "Show the words": the optional hint the owner asked for (28 Oct
// 2026), which puts the words of the line the singer comes in on over the
// stage. It ships off by default, our choice, and lives here rather than on
// the stage, so the room stays ear first and a singer who wants the words
// finds them where the songs are chosen.

import type { Component, JSX } from 'solid-js'
import { createMemo, createSignal, For, Show } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { CheckSmall, ChevronDown, Info, Music, RotateCcw, StageCurtains, X, } from '@/components/icons'
import { Sheet } from '@/components/mobile/Sheet'
import { deviceNoun } from '@/lib/device-noun'
import { IS_NATIVE_BUILD, KARAOKE_IMPORT } from '@/lib/native-build'
import type { FirstNoteSource } from './first-note-choices'
import { FIRST_NOTE_SOURCES, firstNoteShowsWords, setFirstNoteShowsWords, setFirstNoteSource, } from './first-note-choices'
import type { LeftOut } from './first-note-left-out'
import { leftOutWords } from './first-note-left-out'
import type { OwnSong, OwnSongFailure, OwnSongState, } from './first-note-own-songs'
import { ownSong, ownSongIds, ownSongs, readOwnSongAgain, sourceNow, } from './first-note-own-songs'
import { OWN_SONG_MIN_ENTRIES } from './first-note-rules'
import { FIRST_NOTE_SONGS } from './first-note-songs'
import { FIRST_NOTE_SONGS_CLOUD } from './first-note-songs.cloud.messages'
import { FIRST_NOTE_SONGS_COPY } from './first-note-songs.messages'
import styles from './FirstNoteSongs.module.css'

/** Two songs crossing: a mix. */
const MixGlyph: Component = () => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
  </svg>
)

/** What a choice is called, on the pill and in the sheet. */
function sourceName(source: FirstNoteSource): string {
  return FIRST_NOTE_SONGS_COPY[source]
}

const SOURCE_ICONS: Readonly<Record<FirstNoteSource, Component>> = {
  examples: () => <StageCurtains size={20} />,
  yours: Music,
  mix: MixGlyph,
}

/** The song being read now, and how far: null while none is. */
export function readingNow(
  songs: readonly OwnSong[],
): { title: string; progress: number } | null {
  for (const song of songs) {
    if (song.state.kind === 'reading') {
      return { title: song.title, progress: song.state.progress }
    }
  }
  return null
}

/** The line under a choice in the sheet. */
export function sourceLine(
  source: FirstNoteSource,
  songs: readonly OwnSong[],
): string {
  if (source === 'examples') {
    return FIRST_NOTE_SONGS_COPY.examplesLine(FIRST_NOTE_SONGS.length)
  }
  if (source === 'mix') return FIRST_NOTE_SONGS_COPY.mixLine
  // A native build without Cloud never offers Your songs on a phone with
  // none (sourcesNow), so it carries no way to a split.
  if (songs.length === 0) {
    return IS_NATIVE_BUILD && !KARAOKE_IMPORT
      ? ''
      : FIRST_NOTE_SONGS_CLOUD.splitFirst
  }
  const ready = songs.filter((song) => song.state.kind === 'ready').length
  const reading = readingNow(songs)
  if (reading !== null) {
    return FIRST_NOTE_SONGS_COPY.readingYours({ progress: reading.progress })
  }
  return FIRST_NOTE_SONGS_COPY.ready(ready)
}

/**
 * The choices the sheet offers: the three, or the examples alone in a
 * native build without Cloud on a phone with no song of the singer's own.
 */
export function sourcesNow(
  songs: readonly OwnSong[],
): readonly FirstNoteSource[] {
  return IS_NATIVE_BUILD && !KARAOKE_IMPORT && songs.length === 0
    ? ['examples']
    : FIRST_NOTE_SOURCES
}

/** Why a song was not read, as the sheet says it: plain words, no error. */
export function failedLine(why: OwnSongFailure): string {
  switch (why) {
    case 'too-long':
      return FIRST_NOTE_SONGS_COPY.tooLong(deviceNoun())
    case 'no-voice':
      return FIRST_NOTE_SONGS_COPY.noVoice
    case 'unreadable':
      return FIRST_NOTE_SONGS_COPY.unreadable
  }
}

/** What a song of the singer's own says under its name. */
export function songLine(state: OwnSongState): string {
  switch (state.kind) {
    case 'waiting':
      return FIRST_NOTE_SONGS_COPY.notRead
    case 'reading':
      return FIRST_NOTE_SONGS_COPY.reading
    case 'ready':
      return FIRST_NOTE_SONGS_COPY.entries(state.entries.length)
    case 'few':
      return state.entries === 0
        ? FIRST_NOTE_SONGS_COPY.noClearEntries
        : FIRST_NOTE_SONGS_COPY.fewEntries(state.entries, {
            min: OWN_SONG_MIN_ENTRIES,
          })
    case 'failed':
      return failedLine(state.why)
  }
}

export interface FirstNoteSongsButtonProps {
  onOpen: () => void
}

/** The pill over the mic: the choice, and a read's progress while one runs. */
export function FirstNoteSongsButton(
  props: FirstNoteSongsButtonProps,
): JSX.Element {
  const reading = (): { title: string; progress: number } | null =>
    sourceNow() === 'examples' ? null : readingNow(ownSongs())
  const label = (): string => {
    const source = sourceName(sourceNow())
    const now = reading()
    const words = firstNoteShowsWords()
    if (now === null) {
      return words
        ? FIRST_NOTE_SONGS_COPY.pillWords({ source })
        : FIRST_NOTE_SONGS_COPY.pill({ source })
    }
    const read = { source, title: now.title, progress: now.progress }
    return words
      ? FIRST_NOTE_SONGS_COPY.pillWordsReading(read)
      : FIRST_NOTE_SONGS_COPY.pillReading(read)
  }
  return (
    <button
      type="button"
      class={styles.pill}
      aria-haspopup="dialog"
      aria-label={label()}
      onClick={() => props.onOpen()}
      data-testid="first-note-songs"
    >
      <Music />
      <span>{sourceName(sourceNow())}</span>
      <Show when={firstNoteShowsWords()}>
        <span class={styles.pillWords} aria-hidden="true">
          {FIRST_NOTE_SONGS_COPY.pillWordsMark}
        </span>
      </Show>
      <Show when={reading()}>
        {(now) => (
          <span class={styles.pillNote} aria-hidden="true">
            {FIRST_NOTE_SONGS_COPY.progress({ progress: now().progress })}
          </span>
        )}
      </Show>
      <ChevronDown size={14} />
    </button>
  )
}

export interface FirstNoteSongsSheetProps {
  isOpen: boolean
  close: () => void
  /** The way to the Karaoke room's songs; absent where the shell has none. */
  onOwnSongs?: () => void
}

export function FirstNoteSongsSheet(
  props: FirstNoteSongsSheetProps,
): JSX.Element {
  const songs = (): OwnSong[] => ownSongs()
  return (
    <Sheet
      isOpen={props.isOpen}
      close={() => props.close()}
      ariaLabel={FIRST_NOTE_SONGS_COPY.title}
    >
      <div class={styles.sheet} data-testid="first-note-songs-sheet">
        <div class={styles.head}>
          <div>
            <h2 class={styles.title}>{FIRST_NOTE_SONGS_COPY.title}</h2>
            <p class={styles.sub}>{FIRST_NOTE_SONGS_COPY.lead}</p>
          </div>
          <button
            type="button"
            class={styles.close}
            onClick={() => props.close()}
            aria-label={FIRST_NOTE_SONGS_COPY.close}
          >
            <X />
          </button>
        </div>

        <div
          class={styles.sources}
          role="radiogroup"
          aria-label={FIRST_NOTE_SONGS_COPY.sources}
        >
          <For each={sourcesNow(songs())}>
            {(source) => (
              <button
                type="button"
                role="radio"
                class={styles.source}
                aria-checked={sourceNow() === source}
                onClick={() => setFirstNoteSource(source)}
                data-testid={`first-note-source-${source}`}
              >
                <span class={styles.sourceIcon} aria-hidden="true">
                  <Dynamic component={SOURCE_ICONS[source]} />
                </span>
                <span class={styles.sourceText}>
                  <span class={styles.sourceName}>{sourceName(source)}</span>
                  <span class={styles.sourceLine}>
                    {sourceLine(source, songs())}
                  </span>
                </span>
                <span class={styles.mark} aria-hidden="true">
                  <Show when={sourceNow() === source}>
                    <CheckSmall size={18} />
                  </Show>
                </span>
              </button>
            )}
          </For>
        </div>

        <Show
          when={!(IS_NATIVE_BUILD && !KARAOKE_IMPORT) || songs().length > 0}
        >
          <section
            class={styles.section}
            aria-labelledby="first-note-your-songs"
            data-testid="first-note-your-songs"
          >
            <h3 id="first-note-your-songs" class={styles.sectionHead}>
              <span>{FIRST_NOTE_SONGS_COPY.yourSongs}</span>
              <Show when={songs().length > 0}>
                <span class={styles.sectionCount}>
                  {FIRST_NOTE_SONGS_COPY.split(songs().length)}
                </span>
              </Show>
            </h3>
            <Show
              when={songs().length > 0}
              fallback={<NoSongsYet onOwnSongs={props.onOwnSongs} />}
            >
              <ul class={styles.songs}>
                <For each={ownSongIds()}>
                  {(sessionId) => <SongRow sessionId={sessionId} />}
                </For>
              </ul>
            </Show>
          </section>
        </Show>

        <section class={styles.section} aria-labelledby="first-note-hint">
          <h3 id="first-note-hint" class={styles.sectionHead}>
            <span>{FIRST_NOTE_SONGS_COPY.whileYouSing}</span>
          </h3>
          <div class={styles.hintRow}>
            <span class={styles.songText}>
              <span class={styles.hintName}>
                {FIRST_NOTE_SONGS_COPY.showWords}
              </span>
              <span class={styles.hintLine}>
                {FIRST_NOTE_SONGS_COPY.showWordsLine}
              </span>
            </span>
            <button
              type="button"
              role="switch"
              class={styles.switch}
              classList={{ [styles.switchOn]: firstNoteShowsWords() }}
              aria-checked={firstNoteShowsWords()}
              aria-label={FIRST_NOTE_SONGS_COPY.showWords}
              onClick={() => setFirstNoteShowsWords(!firstNoteShowsWords())}
              data-testid="first-note-words-switch"
            >
              <i />
            </button>
          </div>
        </section>
      </div>
    </Sheet>
  )
}

/**
 * One song of the singer's own, and what the phone knows of it. Keyed by
 * its session, so a read's progress redraws the row, not a new one.
 */
function SongRow(props: { sessionId: string }): JSX.Element {
  const song = createMemo(() => ownSong(props.sessionId))
  const title = (): string => song()?.title ?? ''
  const state = (): OwnSongState => song()?.state ?? { kind: 'waiting' }
  const out = (): boolean => state().kind === 'few' || state().kind === 'failed'
  /** Read already, well or not: it can be read again. */
  const settled = (): boolean => out() || state().kind === 'ready'
  /** How far its read has got, or null while it is not being read. */
  const progress = (): number | null => {
    const now = state()
    return now.kind === 'reading' ? now.progress : null
  }
  /** Why it sits out, counted, for a song with too few clear entries. */
  const why = (): { why: LeftOut; entries: number } | null => {
    const now = state()
    return now.kind === 'few' && now.why !== undefined
      ? { why: now.why, entries: now.entries }
      : null
  }
  const [whyOpen, setWhyOpen] = createSignal(false)
  const whyId = (): string => `first-note-why-${props.sessionId}`
  return (
    <li
      class={styles.song}
      classList={{ [styles.songOut]: out() }}
      data-testid="first-note-own-song"
      data-state={state().kind}
    >
      <span class={styles.songIcon} aria-hidden="true">
        <Music />
      </span>
      <span class={styles.songText}>
        <span class={styles.songTitle}>{title()}</span>
        <span class={styles.songLine}>
          {songLine(state())}
          <Show when={progress() !== null}>
            <span
              class={styles.bar}
              role="progressbar"
              aria-label={FIRST_NOTE_SONGS_COPY.readingTitle({
                title: title(),
              })}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress() ?? 0}
            >
              <span
                class={styles.barFill}
                style={{ width: `${progress() ?? 0}%` }}
              />
            </span>
            {FIRST_NOTE_SONGS_COPY.progress({ progress: progress() ?? 0 })}
          </Show>
        </span>
      </span>
      <Show when={why() !== null}>
        <button
          type="button"
          class={styles.again}
          aria-expanded={whyOpen()}
          aria-controls={whyId()}
          aria-label={FIRST_NOTE_SONGS_COPY.why({ title: title() })}
          onClick={() => setWhyOpen(!whyOpen())}
          data-testid="first-note-why-button"
        >
          {/* The glyph is drawn for a round button: the ring keeps it from
              reading as a letter. */}
          <span class={styles.infoMark} aria-hidden="true">
            <Info size={12} />
          </span>
        </button>
      </Show>
      <Show when={settled()}>
        <button
          type="button"
          class={styles.again}
          aria-label={FIRST_NOTE_SONGS_COPY.readAgain({ title: title() })}
          onClick={() => readOwnSongAgain(props.sessionId)}
          data-testid="first-note-read-again"
        >
          <RotateCcw size={18} />
        </button>
      </Show>
      <Show when={whyOpen() ? why() : null}>
        {(open) => (
          <LeftOutWhy id={whyId()} why={open().why} entries={open().entries} />
        )}
      </Show>
    </li>
  )
}

/** Why a song sits out, under its row: what was found, what kept the rest out. */
function LeftOutWhy(props: {
  id: string
  why: LeftOut
  entries: number
}): JSX.Element {
  const words = () => leftOutWords(props.why, props.entries)
  return (
    <div id={props.id} class={styles.why} data-testid="first-note-why">
      <p class={styles.whyHead}>{words().head}</p>
      <Show when={words().reasons.length > 0}>
        <ul class={styles.whyList}>
          <For each={words().reasons}>{(reason) => <li>{reason}</li>}</For>
        </ul>
      </Show>
      <p class={styles.whyTip}>{words().tip}</p>
    </div>
  )
}

/**
 * No song of the singer's own yet: how one comes to be here (A2). None in a
 * native build without Cloud, which has no way to one: a plain conditional
 * on the constants, so that build carries none of these words (a `<Show>`
 * would keep them).
 */
function NoSongsYet(props: { onOwnSongs?: () => void }): JSX.Element {
  return IS_NATIVE_BUILD && !KARAOKE_IMPORT ? null : (
    <div class={styles.empty} data-testid="first-note-no-songs">
      <p class={styles.emptyTitle}>{FIRST_NOTE_SONGS_CLOUD.noSongs}</p>
      <p class={styles.emptyLine}>{FIRST_NOTE_SONGS_CLOUD.noSongsLine}</p>
      <ol class={styles.steps}>
        <li>
          <span class={styles.step} aria-hidden="true">
            1
          </span>
          {FIRST_NOTE_SONGS_CLOUD.stepPick}
        </li>
        <li>
          <span class={styles.step} aria-hidden="true">
            2
          </span>
          {FIRST_NOTE_SONGS_CLOUD.stepSplit}
        </li>
        <li>
          <span class={styles.step} aria-hidden="true">
            3
          </span>
          {FIRST_NOTE_SONGS_CLOUD.stepSing}
        </li>
      </ol>
      <Show when={props.onOwnSongs}>
        {(open) => (
          <button
            type="button"
            class={styles.cta}
            onClick={() => open()()}
            data-testid="first-note-own-songs"
          >
            <Music />
            {FIRST_NOTE_SONGS_CLOUD.ownSongs}
          </button>
        )}
      </Show>
    </div>
  )
}
