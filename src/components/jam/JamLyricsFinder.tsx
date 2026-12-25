// ── JamLyricsFinder ───────────────────────────────────────────────────
// Fills the empty half of a song room: find the words, or paste them.
//
// Sits where the lyrics would be, because that is where somebody notices
// they are missing. It has already looked by the time it is seen: by the
// song file's own tags and its name, however the file is called
// (find-song.ts), and by what is typed after that.
//
// Deliberately thin. It searches, it takes a match, it saves. Everything
// the stem mixer's lyrics panel does beyond that (block marking, tap
// timing, edit layers, version history) belongs to an editor, and a room
// where someone else is driving playback is not one.

import type { Component } from 'solid-js'
import { createSignal, For, onCleanup, onMount, Show, untrack } from 'solid-js'
import { ClosestSongRow } from '@/components/ClosestSongRow'
import { songTagsOf } from '@/db/services/song-tags-service'
import { canAttachLyrics, linesFromLrc, persistSongLyrics, sessionIdOfSong, } from '@/lib/jam/jam-lyrics-attach'
import type { LyricsSearchMatch } from '@/lib/lyrics-service'
import { fetchLyricsById } from '@/lib/lyrics-service'
import { askLrclib } from '@/lib/song-name/ask-lrclib'
import type { FoundSong } from '@/lib/song-name/find-song'
import { findSong } from '@/lib/song-name/find-song'
import { songNames } from '@/lib/song-name/song-names'
import { attachJamSongLyrics, jamSong } from '@/stores/jam-store'
import styles from './JamLyricsFinder.module.css'

/**
 * The last search and what it found, kept across mounts.
 *
 * Module-level rather than per-instance because the finder is mounted and
 * unmounted as the room's panels come and go. Two reasons it holds the
 * RESULTS and not just the query it has already spent: LRCLIB is a free
 * service somebody else pays for, so the same question is not worth asking
 * twice; and a remount that skipped the search but kept an empty list
 * would put back the blank panel this exists to prevent.
 */
let lastSearch: { song: string; found: FoundSong } | null = null

/** A finder of its own for each song: the host may pick another while a
 *  search runs, and what it finds is not that one's. */
export const JamLyricsFinder: Component = () => (
  <Show when={jamSong()?.id} keyed>
    {(id) => <SongLyricsFinder song={id} />}
  </Show>
)

const SongLyricsFinder: Component<{ song: string }> = (props) => {
  // Keyed above: a finder's song never changes.
  const { song } = untrack(() => ({ song: props.song }))
  const title = untrack(() => (jamSong()?.title ?? '').trim())
  /** What is already known about this song, if this is not the first mount. */
  const known = lastSearch?.song === song ? lastSearch : null

  const [query, setQuery] = createSignal(known?.found.query ?? title)
  const [found, setFound] = createSignal<FoundSong | null>(known?.found ?? null)
  const results = () => found()?.matches ?? []
  const [searching, setSearching] = createSignal(false)
  // Seeded true alongside restored results, so a song that genuinely has
  // no matches says so on a remount instead of showing an empty panel.
  const [searched, setSearched] = createSignal(known !== null)
  const [pasting, setPasting] = createSignal(false)
  const [paste, setPaste] = createSignal('')
  const [error, setError] = createSignal<string | null>(null)

  // A song that is left asks LRCLIB nothing more.
  const asking = new AbortController()
  onCleanup(() => asking.abort())

  /** By what was typed, or else by the song's file: its tags and its name. */
  const search = async (typed?: string) => {
    const before = query()
    const q = (typed ?? before).trim()
    if (q === '' || searching()) return
    const sessionId = sessionIdOfSong(jamSong())
    setSearching(true)
    setError(null)
    try {
      const names =
        typed === undefined
          ? songNames(q, sessionId === null ? {} : await songTagsOf(sessionId))
          : [q]
      const answer = await findSong(
        names,
        (question) => askLrclib(question, asking.signal),
        typed,
      )
      if (asking.signal.aborted) return
      const nothing = answer.matches.length === 0 && answer.closest === null
      // No answer is not "Nothing found", and the next visit asks again.
      if (nothing && !answer.answered) throw new Error('LRCLIB did not answer')
      setFound(answer)
      setSearched(true)
      // The field says what was looked for, unless it is being written in.
      if (typed === undefined && query() === before) setQuery(answer.query)
      // A refined query counts too: whatever is on screen when the panel
      // goes away is what comes back when it returns.
      lastSearch = { song, found: answer }
    } catch {
      if (asking.signal.aborted) return
      setError('Could not reach the lyrics service. Try again, or paste them.')
    } finally {
      setSearching(false)
    }
  }

  /**
   * Ask before being asked.
   *
   * The box arrives prefilled with the song's title, and then showed
   * nothing until somebody pressed Search -- so the panel that exists to
   * say "here are the lyrics" opened saying nothing at all, which reads as
   * "there are none". The prefilled query is the one they would have sent
   * anyway. Pressing Search on a corrected query still works, and Paste
   * stays reachable while this runs.
   */
  onMount(() => {
    // The panel below is gated on this, and onMount is not: without the
    // same check a song that already HAS its words would spend a search on
    // a finder nobody can see.
    if (!canAttachLyrics(jamSong())) return
    // Already asked for this song -- the answer was restored above.
    if (known !== null || title === '') return
    void search()
  })

  /**
   * Take a match, and refuse the ones that cannot be sung along to.
   *
   * LRCLib returns plenty of entries with plain lyrics and no timings.
   * They are real lyrics, and useless here: nothing to scroll by. Saying
   * so is better than attaching them and letting the singer discover the
   * column never moves.
   */
  const choose = async (match: LyricsSearchMatch) => {
    const song = jamSong()
    const sessionId = sessionIdOfSong(song)
    if (song === null || sessionId === null) return
    setError(null)
    try {
      const found = await fetchLyricsById(match.id)
      if (found === null || found.format !== 'lrc') {
        setError(
          'That version has no timings, so it cannot scroll with the song.',
        )
        return
      }
      const lines = linesFromLrc(found.text)
      if (lines.length === 0) {
        setError(
          'That version has no timings, so it cannot scroll with the song.',
        )
        return
      }
      // By id: the fetch above can take seconds, and the host is free to
      // pick another song while it runs. The words still belong to the song
      // they were chosen for, so they are saved either way.
      attachJamSongLyrics(song.id, lines)
      await persistSongLyrics(
        sessionId,
        found.text,
        `${match.artist} - ${match.title}.lrc`,
      )
    } catch {
      setError('Could not load that one. Try another, or paste the words.')
    }
  }

  const usePasted = async () => {
    const song = jamSong()
    const sessionId = sessionIdOfSong(song)
    if (song === null || sessionId === null) return
    const text = paste().trim()
    const lines = linesFromLrc(text)
    if (lines.length === 0) {
      setError(
        'Those lyrics have no timings. Paste LRC — lines starting [00:12.34] — so the words can follow the song.',
      )
      return
    }
    setError(null)
    attachJamSongLyrics(song.id, lines)
    await persistSongLyrics(sessionId, text, `${song.title}.lrc`)
  }

  return (
    <Show when={canAttachLyrics(jamSong())}>
      <div class={styles.finder}>
        <p class={styles.lead}>
          No words saved for this one yet. Find them and everyone in the room
          gets them.
        </p>

        <Show
          when={!pasting()}
          fallback={
            <>
              <textarea
                class={styles.paste}
                rows={8}
                placeholder={'[00:12.34] First line\n[00:16.80] Second line'}
                value={paste()}
                onInput={(e) => setPaste(e.currentTarget.value)}
              />
              <div class={styles.row}>
                <button
                  type="button"
                  class={styles.primary}
                  onClick={() => void usePasted()}
                >
                  Use these
                </button>
                <button
                  type="button"
                  class={styles.link}
                  onClick={() => setPasting(false)}
                >
                  Search instead
                </button>
              </div>
            </>
          }
        >
          <form
            class={styles.row}
            onSubmit={(e) => {
              e.preventDefault()
              void search(query())
            }}
          >
            <input
              class={styles.input}
              type="search"
              value={query()}
              placeholder="Artist - title"
              onInput={(e) => setQuery(e.currentTarget.value)}
            />
            <button
              type="submit"
              class={styles.primary}
              disabled={searching() || query().trim() === ''}
            >
              {searching() ? 'Searching…' : 'Search'}
            </button>
          </form>

          <Show when={!searching() && found()?.closest}>
            {(song) => (
              <ClosestSongRow
                song={song()}
                onSearch={(q) => {
                  setQuery(q)
                  void search(q)
                }}
              />
            )}
          </Show>

          <Show
            when={
              searched() &&
              results().length === 0 &&
              !found()?.closest &&
              !searching()
            }
          >
            <p class={styles.none}>
              Nothing found. Try just the title, or paste the words.
            </p>
          </Show>

          <ul class={styles.results}>
            <For each={results()}>
              {(match) => (
                <li>
                  <button
                    type="button"
                    class={styles.result}
                    onClick={() => void choose(match)}
                  >
                    <span class={styles.resultTitle}>{match.title}</span>
                    <span class={styles.resultArtist}>{match.artist}</span>
                    {/* Says up front which ones can actually scroll, so
                        nobody picks a dead end to find out. */}
                    <Show
                      when={
                        match.syncedLyrics !== undefined &&
                        match.syncedLyrics !== ''
                      }
                      fallback={
                        <span class={styles.badgePlain}>no timings</span>
                      }
                    >
                      <span class={styles.badgeSynced}>synced</span>
                    </Show>
                  </button>
                </li>
              )}
            </For>
          </ul>

          <button
            type="button"
            class={styles.link}
            onClick={() => setPasting(true)}
          >
            Paste lyrics instead
          </button>
        </Show>

        <Show when={error()}>
          {(msg) => (
            <p class={styles.error} role="alert">
              {msg()}
            </p>
          )}
        </Show>
      </div>
    </Show>
  )
}
