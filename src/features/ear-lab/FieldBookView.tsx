// ============================================================
// FieldBookView — one song's page in the Field Book.
//
// Opening a page reads the song once (wild-analysis, through the
// store so the card sees the same state), then offers its three
// drills: Home, Echo and Bassline in the Wild. The page is a stage
// like any instrument's — the reading's progress on the instrument,
// the three drills as play pads on the console — and each drill
// mounts in its place with a back link to the page.
// ============================================================

import type { JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, For, Show, untrack, } from 'solid-js'
import { useEngines } from '@/contexts/EngineContext'
import type { WildKind, WildTrack } from '@/lib/ear/wild'
import { keyLabel, WILD_DRILLS } from '@/lib/ear/wild'
import { EAR_LAB_WITH_MERC } from '@/lib/native-build'
import { earPlayerRating } from '@/stores/ear-lab-store'
import { getUvrSession } from '@/stores/uvr-store'
import { IconBassSteps, IconFork, IconPhrase } from './ear-icons'
import { ConsoleNote, ConsoleStack, ConsoleWarning, PlayPad } from './EarStage'
import { FIELD_BOOK } from './field-book.messages'
import { FieldBookPage } from './FieldBookPage'
import { SONG_READING } from './song-reading.messages'
import { EarStage } from './stage-switch'
import { defaultDeps } from './wild-analysis'
import { ensureWildReading, fieldBookSessionId, forgetFailedReading, readingErrorWords, readingStep, songName, UNREAD_STATE, wildReadingState, } from './wild-store'
import { WildBasslineDrill } from './WildBasslineDrill'
import { WildEchoDrill } from './WildEchoDrill'
import { WildHomeDrill } from './WildHomeDrill'

interface FieldBookViewProps {
  onBack: () => void
}

const DRILLS: {
  kind: WildKind
  track: WildTrack
  keycap: string
  icon: (p: { size?: number }) => JSX.Element
  count: (counts: { home: number; echo: number; bassline: number }) => number
  /** Its tile's line: what the song has for it, and its rating. */
  found: (count: number, rating: string) => string
}[] = [
  {
    kind: 'home',
    track: 'wild-home',
    keycap: '1',
    icon: IconFork,
    count: (counts) => counts.home,
    found: (count, rating) => FIELD_BOOK.landingsTile(count, { rating }),
  },
  {
    kind: 'echo',
    track: 'wild-echo',
    keycap: '2',
    icon: IconPhrase,
    count: (counts) => counts.echo,
    found: (count, rating) => FIELD_BOOK.phrasesTile(count, { rating }),
  },
  {
    kind: 'bassline',
    track: 'wild-bassline',
    keycap: '3',
    icon: IconBassSteps,
    count: (counts) => counts.bassline,
    found: (count, rating) => FIELD_BOOK.rootMotionsTile(count, { rating }),
  },
]

export function FieldBookView(props: FieldBookViewProps): JSX.Element {
  const { audioEngine } = useEngines()
  const [drill, setDrill] = createSignal<WildKind | null>(null)
  const session = createMemo(() => {
    const id = fieldBookSessionId()
    return id === null ? undefined : getUvrSession(id)
  })
  const state = createMemo(() => {
    const id = fieldBookSessionId()
    return id === null ? UNREAD_STATE : wildReadingState(id)
  })
  const title = () => {
    const current = session()
    return current ? songName(current) : FIELD_BOOK.name
  }
  const keyWord = () => {
    const key = state().reading?.book.key
    return key ? keyLabel(key) : null
  }
  /** The key, or that the song is still being read for it. A song that could
   *  not be read has neither. */
  const keyLine = () =>
    keyWord() ?? (state().status === 'error' ? null : FIELD_BOOK.keyReading)
  const counts = () => {
    const book = state().reading?.book
    return book
      ? {
          home: book.home.length,
          echo: book.echo.length,
          bassline: book.bassline.length,
        }
      : null
  }

  /** The song's length: the warm stems', or as the separation measured
   *  it, or not yet known. */
  const duration = (): number | null => {
    const stems = state().reading?.stems
    if (stems) return stems.vocal.duration
    const measured = Object.values(session()?.stemMeta ?? {}).map(
      (meta) => meta.duration ?? 0,
    )
    const longest = Math.max(0, ...measured)
    return longest > 0 ? longest : null
  }

  // A song that failed at an earlier visit is tried again at this one.
  const opened = untrack(fieldBookSessionId)
  if (opened !== null) forgetFailedReading(opened)

  // Read the song when the page opens; the store shares one reading.
  createEffect(() => {
    const current = session()
    if (!current || state().status !== 'unread') return
    void (async () => {
      await audioEngine.init()
      const ctx = audioEngine.getAudioContext()
      if (!ctx) return
      await ensureWildReading(current, defaultDeps(ctx)).catch(() => undefined)
    })()
  })

  const status = () => {
    if (!session()) return FIELD_BOOK.noSong
    const current = state()
    switch (current.status) {
      case 'unread':
        return FIELD_BOOK.opening
      case 'reading':
        return FIELD_BOOK.reading({
          step: readingStep(current.progress),
          pct: current.progress?.pct ?? 0,
        })
      case 'error':
        return readingErrorWords(current.error)
      case 'ready': {
        const book = current.reading?.book
        const tally = counts()
        return book && tally
          ? FIELD_BOOK.found({
              key: keyLabel(book.key),
              landings: SONG_READING.landings(tally.home),
              phrases: SONG_READING.phrases(tally.echo),
              rootMotions: SONG_READING.rootMotions(tally.bassline),
            })
          : FIELD_BOOK.read
      }
    }
  }

  const ratingWord = (track: WildTrack) => {
    const rating = earPlayerRating(track)
    return rating.attempts > 0
      ? FIELD_BOOK.rated({ rating: Math.round(rating.rating) })
      : FIELD_BOOK.unrated
  }

  const open = (kind: WildKind) => {
    const tally = counts()
    if (
      !tally ||
      DRILLS.find((entry) => entry.kind === kind)?.count(tally) === 0
    ) {
      return
    }
    setDrill(kind)
  }

  return (
    <Show
      when={drill() === null || !state().reading}
      fallback={
        <Show when={state().reading}>
          {(reading) => (
            <Show
              when={drill() === 'home'}
              fallback={
                <Show
                  when={drill() === 'echo'}
                  fallback={
                    <WildBasslineDrill
                      reading={reading()}
                      onBack={() => setDrill(null)}
                    />
                  }
                >
                  <WildEchoDrill
                    reading={reading()}
                    onBack={() => setDrill(null)}
                  />
                </Show>
              }
            >
              <WildHomeDrill
                reading={reading()}
                onBack={() => setDrill(null)}
              />
            </Show>
          )}
        </Show>
      }
    >
      <EarStage
        drillId="field-book"
        name={title()}
        mode={FIELD_BOOK.underTitle}
        progress={keyLine() ?? ''}
        chip={() => {
          const value = keyLine()
          return value === null ? null : { label: FIELD_BOOK.key, value }
        }}
        status={status()}
        instrument={() => (
          <FieldBookPage
            pct={
              state().status === 'reading' ? (state().progress?.pct ?? 0) : null
            }
            keyName={keyWord()}
            counts={counts()}
            phase={readingStep(state().progress)}
            duration={duration()}
            book={state().reading?.book ?? null}
          />
        )}
        console={() => (
          <ConsoleStack>
            <For each={DRILLS}>
              {(entry) => {
                const Icon = entry.icon
                // Read inside the attributes: the pads are created while
                // the song is still being read and must wake when it is.
                const count = () => {
                  const tally = counts()
                  return tally ? entry.count(tally) : null
                }
                const line = (): string => {
                  const found = count()
                  if (found === null) return FIELD_BOOK.unreadTile
                  const rating = ratingWord(entry.track)
                  return found === 0
                    ? FIELD_BOOK.noneTile({ rating })
                    : entry.found(found, rating)
                }
                return (
                  <PlayPad
                    label={WILD_DRILLS[entry.track].name}
                    sub={line()}
                    keycap={entry.keycap}
                    icon={<Icon size={20} />}
                    disabled={(count() ?? 0) === 0}
                    onClick={() => open(entry.kind)}
                  />
                )
              }}
            </For>
            <Show when={state().status === 'error'}>
              <ConsoleWarning>
                {readingErrorWords(state().error)}
              </ConsoleWarning>
            </Show>
            {/* The room's tiles say each drill's count and rating. */}
            <Show when={!EAR_LAB_WITH_MERC}>
              <ConsoleNote>
                Three drills on this song: the degree the voice lands on, a
                phrase it sings tapped back, and where the root moves under it.
                Each rates on the Field Book's own track.
              </ConsoleNote>
            </Show>
          </ConsoleStack>
        )}
        onBack={props.onBack}
        keys={() =>
          DRILLS.map((entry) => ({
            key: entry.keycap,
            action: () => open(entry.kind),
          }))
        }
      />
    </Show>
  )
}
