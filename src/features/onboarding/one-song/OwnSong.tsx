// ============================================================
// One song: the last stop, a song of their own
// ============================================================
//
// What the visitor did with our song, they can have with theirs. The song
// lies there in its parts, each one a button that turns it off, and under it
// stand the ways: free on this device, or for credits on our servers. The big
// button leads to Karaoke Night, where a song is added, or to the packs in
// Settings with the one picked here; nothing is separated or paid in here.

import type { JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, For, Show } from 'solid-js'
import { accountHeld } from '@/db/services/auth-service'
import type { Pricing } from '@/db/services/billing-service'
import { fetchBillingMe, fetchPricing } from '@/db/services/billing-service'
import { keepBandSplit } from '@/lib/band-split-choice'
import { deviceNoun } from '@/lib/device-noun'
import { KARAOKE_NIGHT_PATH, KARAOKE_VERSE_HREF, } from '@/lib/karaoke-night-link'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { formatPrice, referencePriceLines } from '@/lib/price-format'
import { SONG_NEEDS_SERVER } from '@/lib/song-needs-server.messages'
import { splitsHere } from '@/lib/splits-here'
import { setUvrProcessingMode, uvrProcessingModeChoice } from '@/stores/uvr-store'
import { ONE_SONG } from './one-song.messages'
import { arrowStep } from './OneSongControls'
import type { Pack, Way, WayId } from './own-song'
import { mutedAtFirst, packsOnSale, partsIn, songsFrom, waysFor, } from './own-song'
import styles from './own-song.module.css'
import { LOOP_SEC, loudness } from './song'
import type { SongPart } from './song-parts'
import { soundsOf } from './song-parts'
import type { OneSongControls } from './useOneSong'

const COLORS: Readonly<Record<SongPart, string>> = {
  voice: '#ffb9a6',
  band: '#ffd47a',
  drums: '#ffd696',
  bass: '#96e2f0',
  guitar: '#ffa692',
  piano: '#f0a42a',
  rest: '#b79bff',
}

/** The second of two quick taps on the way here is not a tap in here. */
const SETTLES_MS = 500

/** How many strokes a part is drawn with. */
const STROKES = 48

/** A part over the whole song, as strokes around a middle line. */
function strokesOf(part: SongPart): string {
  const sounds = soundsOf(part)
  const loud = Array.from({ length: STROKES }, (_, each) =>
    sounds.reduce(
      (sum, sound) => sum + loudness(sound, (each / STROKES) * LOOP_SEC),
      0,
    ),
  )
  const most = Math.max(...loud, 0.0001)
  return loud
    .map((value, each) => {
      const half = 2 + 16 * (value / most)
      return `M${each * 4 + 2} ${20 - half}v${half * 2}`
    })
    .join('')
}

interface Doors {
  /** The song's parts are on the page, each with its button. */
  showsParts: () => boolean
  openPage: (href: string) => void
  /** To the app's Karaoke tab, which splits the whole band. */
  splitBand: () => void
  /** To the packs in Settings, with this one chosen. */
  buyPack: (id: string) => void
}

/** What the last stop knows: the ways, the one that is picked, and where the
 *  big button leads. */
export function createOwnSong(song: OneSongControls, doors: Doors) {
  // Asked a room early, so that the prices stand there when they get here.
  // Later on it stays as it was: a price never changes under a finger.
  const isNear = createMemo(
    (before: boolean) => before || song.index() >= song.stops().length - 2,
    false,
  )
  // No resources: one that loads would hide all of First Light meanwhile.
  const [pricing, setPricing] = createSignal<Pricing | null>(null)
  /** Null until it is read, which is never the same as empty. */
  const [balance, setBalance] = createSignal<number | null>(null)
  createEffect(() => {
    if (!isNear() || IS_NATIVE_BUILD) return
    fetchPricing()
      .then(setPricing)
      .catch(() => setPricing(null))
  })
  createEffect(() => {
    if (!isNear() || !accountHeld()) return
    void fetchBillingMe().then((me) => setBalance(me?.creditBalance ?? null))
  })
  const credits = (): number | null => (accountHeld() ? balance() : 0)
  const hasCreditsFor = (one: Way): boolean => (credits() ?? 0) >= one.credits
  const lacksCreditsFor = (one: Way): boolean =>
    credits() !== null && !hasCreditsFor(one)
  const ways = createMemo(() => waysFor(pricing(), splitsHere()))
  const packs = createMemo(() => packsOnSale(pricing()))

  const [pickedWay, setPickedWay] = createSignal<WayId | null>(null)
  /** Before anybody picks: free, where it is. Who holds credits has the way
   *  Karaoke Night takes for them by itself, so this page calls nothing free
   *  that spends one; until it knows what they hold, none is picked. Nor is
   *  anything to buy, ever. */
  const firstWay = (): WayId | null => {
    const held = credits()
    if (held === 0 || uvrProcessingModeChoice() === 'local') return 'here'
    if (held === null || pricing() === null) return null
    const studio = ways().find((one) => one.id === 'studio')
    return studio !== undefined && hasCreditsFor(studio) ? 'studio' : 'here'
  }
  const way = createMemo(
    () => ways().find((one) => one.id === (pickedWay() ?? firstWay())) ?? null,
  )
  const pickWay = (id: WayId): void => {
    const isPicked = way()?.id === id
    setPickedWay(id)
    // Parts they turned off stay off, and where none are shown all sound.
    if (isPicked) return
    song.muteParts(
      doors.showsParts() ? mutedAtFirst(id, song.instrument()) : new Set(),
    )
  }
  /** What they picked is their choice in the rooms, too, as it is with the
   *  same switch there. A way for credits that they don't hold is kept by
   *  nobody: whoever looks at the packs and leaves has the free way still. */
  const keepPickedWay = (): void => {
    const picked = ways().find((one) => one.id === pickedWay())
    if (picked === undefined) return
    const isFree = picked.id === 'here'
    if (!isFree && !hasCreditsFor(picked)) return
    try {
      // Free is what the rooms do by themselves for whoever holds nothing.
      // Kept, it would still be so once they have credits.
      if (!isFree || credits() !== 0) {
        setUvrProcessingMode(isFree ? 'local' : 'server')
      }
      if (!isFree) keepBandSplit(picked.id === 'parts')
    } catch {
      // Storage blocked: the room asks for itself.
    }
  }

  const [pickedPack, setPickedPack] = createSignal<string | null>(null)
  /** The pack to buy; null where the way is free or not picked, and for
   *  somebody who has the credits. */
  const pack = createMemo((): Pack | null => {
    const picked = way()
    if (picked === null || !lacksCreditsFor(picked)) return null
    return packs().find((one) => one.id === pickedPack()) ?? packs()[0] ?? null
  })

  let arrivedAt = Number.POSITIVE_INFINITY
  createEffect(() => {
    arrivedAt =
      song.room() === 'yours' ? performance.now() : Number.POSITIVE_INFINITY
  })

  return {
    ways,
    way,
    pickWay,
    packs,
    pack,
    pickPack: setPickedPack,
    showsParts: doors.showsParts,
    openPage: doors.openPage,
    /** The big button's words, and what it does. */
    label: (): string => {
      const chosen = pack()
      if (chosen === null) return ONE_SONG.addSong
      return ONE_SONG.getCredits({
        credits: ONE_SONG.credits(chosen.credits),
        price: formatPrice(chosen.amount, chosen.currency),
      })
    },
    go: (): void => {
      if (performance.now() - arrivedAt < SETTLES_MS) return
      keepPickedWay()
      const chosen = pack()
      if (chosen !== null) return doors.buyPack(chosen.id)
      // Karaoke Night has voice and band; the app's own tab splits the band.
      if (way()?.id === 'parts') return doors.splitBand()
      doors.openPage(KARAOKE_NIGHT_PATH)
    },
  }
}

export type OwnSongState = ReturnType<typeof createOwnSong>

/** The song in its parts: each turns off and on. */
function Parts(props: { song: OneSongControls; way: WayId | undefined }) {
  return (
    <div
      class={styles.parts}
      role="group"
      aria-label={ONE_SONG.parts}
      data-many={props.way === 'parts' ? '' : undefined}
    >
      <For each={partsIn(props.way)}>
        {(part) => (
          <button
            type="button"
            aria-pressed={!props.song.mutedParts().has(part)}
            style={{ '--part': COLORS[part] }}
            onClick={() => {
              props.song.handleTap()
              props.song.togglePart(part)
            }}
          >
            <span>{ONE_SONG.part(part)}</span>
            <svg
              viewBox={`0 0 ${STROKES * 4} 40`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d={strokesOf(part)} />
            </svg>
          </button>
        )}
      </For>
    </div>
  )
}

/** A row of choices, one of them taken: with Tab to the row, and with the
 *  arrows through it. */
function Choices<T extends { id: string }>(props: {
  label: string
  class: string
  all: readonly T[]
  /** None at first, where the choice costs something. */
  chosen: string | undefined
  onChoose: (id: T['id']) => void
  children: (one: T) => JSX.Element
}) {
  const buttons = new Map<string, HTMLButtonElement>()
  const handleKey = (event: KeyboardEvent): void => {
    const step = arrowStep(event)
    if (step === 0) return
    const ids = props.all.map((one) => one.id)
    const at = ids.findIndex((id) => id === props.chosen)
    const next = ids.at((at + step) % ids.length)
    if (next === undefined) return
    props.onChoose(next)
    buttons.get(next)?.focus()
  }
  return (
    <div
      class={props.class}
      role="radiogroup"
      aria-label={props.label}
      on:keydown={handleKey}
    >
      <For each={props.all}>
        {(one) => (
          <button
            ref={(button) => buttons.set(one.id, button)}
            type="button"
            role="radio"
            aria-checked={props.chosen === one.id}
            tabIndex={(props.chosen ?? props.all[0].id) === one.id ? 0 : -1}
            onClick={() => props.onChoose(one.id)}
          >
            {props.children(one)}
          </button>
        )}
      </For>
    </div>
  )
}

/** The packs of credits, and what the one that is picked is for. */
function Packs(props: { own: OwnSongState; way: Way; pack: Pack }) {
  return (
    <>
      <Choices
        label={ONE_SONG.packs}
        class={styles.packs}
        all={props.own.packs()}
        chosen={props.pack.id}
        onChoose={props.own.pickPack}
      >
        {(pack) => (
          <>
            <b>{formatPrice(pack.amount, pack.currency)}</b>{' '}
            {ONE_SONG.credits(pack.credits)}
          </>
        )}
      </Choices>
      {/* Right under the prices: the day they are measured by. */}
      <For each={referencePriceLines(props.own.packs())}>
        {(line) => <p class={styles.fine}>{line}</p>}
      </For>
      <p class={styles.does}>
        {ONE_SONG.songs(songsFrom(props.pack, props.way))}
      </p>
    </>
  )
}

export function OwnSong(props: { song: OneSongControls; own: OwnSongState }) {
  const way = (): WayId | undefined => props.own.way()?.id
  /** What comes of the way; before one is picked, why none is free here, or
   *  nothing while it isn't known what they hold. */
  const does = (): string => {
    const id = way()
    if (id !== undefined) return ONE_SONG.wayDoes(id)
    return splitsHere() ? '' : SONG_NEEDS_SERVER.whyServers(deviceNoun())
  }
  return (
    <div class={styles.own}>
      <Show when={props.own.showsParts()}>
        <Parts song={props.song} way={way()} />
      </Show>
      <div class={styles.ways}>
        <Show when={props.own.ways().length > 1}>
          <Choices
            label={ONE_SONG.ways}
            class={styles.pick}
            all={props.own.ways()}
            chosen={way()}
            onChoose={(id) => {
              props.song.handleTap()
              props.own.pickWay(id)
            }}
          >
            {(one) => (
              <>
                <b>
                  {one.credits === 0
                    ? ONE_SONG.free
                    : ONE_SONG.credits(one.credits)}
                </b>{' '}
                {ONE_SONG.way(one.id)}
              </>
            )}
          </Choices>
        </Show>
        <p class={styles.does} role="status">
          {does()}
        </p>
        <Show when={props.own.pack()}>
          {(pack) => (
            <Show when={props.own.way()}>
              {(one) => <Packs own={props.own} way={one()} pack={pack()} />}
            </Show>
          )}
        </Show>
        {/* Free of charge, so it also stands where nothing else is. */}
        <Show when={props.own.pack() === null || !splitsHere()}>
          <button
            type="button"
            class={styles.example}
            onClick={() => props.own.openPage(KARAOKE_VERSE_HREF)}
          >
            {ONE_SONG.ourSong}
          </button>
        </Show>
      </div>
    </div>
  )
}
