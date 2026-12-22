// ============================================================
// NextView: past pitch, and where to go next (the last beat)
// ============================================================
//
// Every beat before this one is about pitch: a note, a range, a line sung on
// pitch. A singer who left on that would think in tune is all there is to
// singing (the owner's walk, December 2026). So the last beat says so: pitch
// is one part, and Merc names the others. Then three doors, each to a part of
// the app that trains more of it: the Warm-up, the Ear Lab, the Karaoke room.
//
// THE SINGER PICKS. The onboarding ended on the Warm-up's path by itself,
// four more minutes nobody had asked for on the end of a first run that was
// long already. The Warm-up is the first door now, with its minutes on it,
// and none of the three is bigger than the others. "See all the rooms" is the
// way out, to the alley, as Back is.
//
// A door is here only when the build has the room behind it: the Warm-up goes
// with the premium exercises. The third says karaoke by name, and its line
// says songs the singer owns where Cloud can take them in, and what the room
// does with the app's own where it cannot (songLine).
//
// Merc's line is read out by the layer's one live region; the bubble is
// hidden from a screen reader. The body scrolls on a phone too short for it,
// and the way out stays put, as on the reveal.

import type { Component, JSX } from 'solid-js'
import { For, onCleanup, onMount } from 'solid-js'
import { warmUpMinutes } from '@/features/warm-up/estimate'
import { warmUpDay } from '@/features/warm-up/warm-up-store'
import { PREMIUM_EXERCISES } from '@/lib/native-build'
import { exerciseLevel } from '@/stores/exercise-level'
import type { ShellIconProps } from '../shell/icons'
import { ChevronIcon, EarIcon, KaraokeIcon, WaveIcon } from '../shell/icons'
import { watchScrollEdges } from '../shell/scroll-edge'
import styles from './NativeOnboarding.module.css'
import next from './NextView.module.css'
import { ONBOARDING_COPY, songLine } from './onboarding-copy'
import type { OnboardingLanding } from './onboarding-landing'

export interface NextViewProps {
  /** Merc's line in the bubble. */
  line: string | null
  /** A door, or the way out: the onboarding leaves for it. */
  onGo: (to: OnboardingLanding) => void
  /** Merc: the layer's own view of him. */
  merc: JSX.Element
}

interface Door {
  readonly to: OnboardingLanding
  readonly icon: Component<ShellIconProps>
  readonly name: () => string
  /** What is behind it. */
  readonly line: () => string
}

/** The doors this build has the rooms for, in the order a session goes. */
function doorsHere(): readonly Door[] {
  return [
    ...(PREMIUM_EXERCISES
      ? [
          {
            to: 'warm-up' as const,
            icon: WaveIcon,
            name: () => ONBOARDING_COPY.doorWarmUp,
            line: () =>
              ONBOARDING_COPY.doorWarmUpLine(
                warmUpMinutes(warmUpDay().plan, exerciseLevel()),
              ),
          },
        ]
      : []),
    {
      to: 'ear-lab',
      icon: EarIcon,
      name: () => ONBOARDING_COPY.doorEar,
      line: () => ONBOARDING_COPY.doorEarLine,
    },
    {
      to: 'karaoke',
      icon: KaraokeIcon,
      name: () => ONBOARDING_COPY.doorSong,
      line: songLine,
    },
  ]
}

export function NextView(props: NextViewProps): JSX.Element {
  let body: HTMLDivElement | undefined
  onMount(() => {
    if (body !== undefined) onCleanup(watchScrollEdges(body))
  })

  return (
    <div class={styles.beat} data-testid="onboarding-next">
      <div
        ref={body}
        class={`${styles.revealBody} ${styles.edgeFade}`}
        data-testid="onboarding-next-body"
      >
        <h2
          class={`${styles.title} ${next.title}`}
          data-testid="onboarding-title"
        >
          {ONBOARDING_COPY.nextTitle}
        </h2>
        <div class={`${styles.guide} ${next.guide}`}>
          <div class={styles.guideMerc}>{props.merc}</div>
          <p
            class={`${styles.bubble} ${styles.guideLine}`}
            aria-hidden="true"
            data-testid="onboarding-line"
          >
            {props.line}
          </p>
        </div>
        <ul class={next.doors}>
          <For each={doorsHere()}>
            {(door, index) => (
              <li class={next.item} style={{ '--i': index() }}>
                <button
                  type="button"
                  class={next.door}
                  onClick={() => props.onGo(door.to)}
                  data-door={door.to}
                  data-testid={`onboarding-door-${door.to}`}
                >
                  <span class={next.chip}>
                    <door.icon size={24} />
                  </span>
                  <span class={next.text}>
                    <strong class={next.name}>{door.name()}</strong>
                    <span class={next.line}>{door.line()}</span>
                  </span>
                  <span class={next.chevron}>
                    <ChevronIcon size={20} />
                  </span>
                </button>
              </li>
            )}
          </For>
        </ul>
      </div>
      <div class={styles.revealFoot}>
        <button
          type="button"
          class={styles.secondary}
          onClick={() => props.onGo('alley')}
          data-testid="onboarding-all-rooms"
        >
          {ONBOARDING_COPY.allRooms}
        </button>
      </div>
    </div>
  )
}
