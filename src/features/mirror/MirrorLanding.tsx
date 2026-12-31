// ============================================================
// Voice Mirror start screen — the first screen of every door.
// ============================================================
//
// /mirror, /vocal-range-test, /voice-type-test,
// /which-singer-has-my-vocal-range and /free-sing all open here. It wears
// the onboarding's welcome (src/features/onboarding/beats/BeatSky.tsx): Merc's
// sky plate behind it (MirrorBackdrop), an eyebrow, a headline whose payoff
// words carry the brand gradient, one sentence of promise and one large pill.
//
// The order is the hierarchy. One primary action, the pill; "How it works"
// under it as a quiet text button; the document's questions, where it has
// them (EntryFaq); and the way to Break Glass at the foot of the page, a
// quiet link just above the legal row. It used to sit straight
// under the pill in a second colour, asking a visitor who came for their
// range to pick between two games before they had sung a note (owner review,
// 11 Oct 2026: "the main page, where it has the break the glass link and
// everything").
//
// The H1 and the promise of each door are what the ads and the search pages
// promise, so they are messages by the door's name (mirror-start.messages.ts)
// and pinned by MirrorLanding.test.tsx. Home's weekly Check-up card opens the
// guided door with `?checkup=1`, and then the eyebrow names the Check-up; the
// run that follows is the same one.

import type { JSX } from 'solid-js'
import { EntryFaq } from '@/components/EntryFaq'
import { CHECK_UP_NAME } from '@/lib/check-up/check-up-name.messages'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import type { MirrorEntryIntent } from './entry-intent'
import { trackFunnel } from './funnel'
import { IconGlass } from './icons'
import { MIRROR_START } from './mirror-start.messages'
import { TrustInfo } from './TrustInfo'

/** What a door's primary action starts. The open take has a door of its own:
 *  kept off the others so it cannot be picked by accident, but addressable
 *  for anyone (a creator brief, a link) pointed at /free-sing on purpose. */
const modeOf = (door: MirrorEntryIntent): 'guided' | 'free' =>
  door === 'free-sing' ? 'free' : 'guided'

export interface MirrorLandingProps {
  entryIntent: MirrorEntryIntent
  /** Home's weekly Check-up sent this visit: the eyebrow says so. */
  checkup?: boolean
  onStart: (mode: 'guided' | 'free') => void
  onHowItWorks: () => void
}

/** The start screen: blocks in the page shell, the screen itself, the
 *  document's questions and the side door at the foot above the legal row. */
export function MirrorLanding(props: MirrorLandingProps): JSX.Element {
  return (
    <>
      <section
        class="mirror-panel mirror-landing"
        data-door={props.entryIntent}
      >
        <TrustInfo />
        <p class="mirror-eyebrow">
          {props.checkup === true ? CHECK_UP_NAME.weekly : 'MercuryPitch'}
        </p>
        <h1 class="mirror-headline">
          {/* The full stop rides in `lit`: a span followed by text reads to
              some assistive tech as two words ("vocal range ."). */}
          {withSlots(MIRROR_START.headline(props.entryIntent, slots('lit')), {
            lit: () => (
              <span class="mirror-lit">
                {MIRROR_START.lit(props.entryIntent)}
              </span>
            ),
          })}
        </h1>
        <p class="mirror-lede">{MIRROR_START.lede(props.entryIntent)}</p>
        <div class="mirror-start-actions">
          <button
            type="button"
            class="mirror-pill"
            onClick={() => props.onStart(modeOf(props.entryIntent))}
          >
            {MIRROR_START.start(props.entryIntent)}
          </button>
          <button
            type="button"
            class="mirror-quiet"
            onClick={() => props.onHowItWorks()}
          >
            {MIRROR_START.howItWorks(props.entryIntent)}
          </button>
        </div>
      </section>
      <EntryFaq />
      <div class="mirror-sidedoor">
        <a
          class="mirror-sidedoor-link"
          href="/glass"
          onClick={() => trackFunnel('cta_glass_click')}
        >
          <IconGlass size={18} />
          {MIRROR_START.breakGlass}
        </a>
      </div>
    </>
  )
}
