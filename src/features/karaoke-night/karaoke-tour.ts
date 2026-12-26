// ============================================================
// KARAOKE_TOUR — Merc's first-job tour of Karaoke Night
// ============================================================
//
// Two stops, from the demo song to your own: put the demo on stage, and where
// your own song goes in, with what that costs. The first waits for the
// singer, and Skip moves on from it. Between them the tour waits for the song
// with nothing on screen (a quiet step: no bubble, ring or dim, and not
// counted, so the singer reads 1 of 2, 2 of 2), and the last stop shows once
// the score card has closed, however it closed. A song that stops with no
// card to close (the mic was off), or the singer taking Back off the stage,
// ends the wait the same way. Another song staged during it ends the tour, so
// a later song's card never brings the last stop. The stage host tells the
// coach (src/lib/coach-events.ts) when a song is on stage, when the score card
// closes, when a song stops with none and when Back is tapped.
// start-karaoke-tour.ts loads this with the coach, so the page's first paint
// carries none of it.
//
// - The demo: the hero's Sing this song, the one call to action an empty
//   stage has (karaoke.demo). A singer who comes back finds it as Sing it
//   again, so its line names neither.
// - The mic has no stop: Merc asks for it himself as the song goes on stage,
//   of every visitor, tour or none (MicAsk.tsx), and the quiet step leaves
//   that card the screen. A stop here rang the mic button beside it.
// - Your own song: the rail's Add a song, its card while the rail is open and
//   its icon while the rail is folded, or Show panel, where the folded rail is
//   that one button: a phone, a tablet held upright (karaoke.own-song on each
//   of the three, of which one is ever on screen). The zen stage still
//   covers the page, Add a song with it, when the score card closes, so the
//   stop rings the stage's Back (karaoke.stage-back), the way there, and
//   names it; on a phone it stands centred, off the stage's transport. Once
//   Back has taken the stage away, or over a wide screen's mixer, which
//   leaves the rail in view, it turns to Add a song (the layer scrolls it
//   into view: the page was left scrolled below it) and names that.
// - Under it, the credits line the plan's Karaoke Night card says
//   (planCreditsLine), from what this page knows: who is signed in and their
//   balance (the standalone account, which fetches the balance on every
//   sign-in), the server's featured promo, and for a balance of none the
//   cheapest pack (credit-facts.ts, which the plan reads too). A build that
//   cannot take payment says nothing about credits.
//
// The lines are drafts for maff's copy pass.

import { createEffect, createRoot, createSignal } from 'solid-js'
import { planCreditsLine } from '@/components/billing/plan-credits'
import type { CoachAside, CoachTour } from '@/lib/coach-types'
import type { PackPrice } from '@/lib/credit-facts'
import { cheapestPack } from '@/lib/credit-facts'
import { CAN_TAKE_PAYMENT } from '@/lib/native-build'
import { credits, signedIn } from '@/lib/standalone-account'
import { loadFeaturedPromo, offeredPromo } from '@/stores/promo-store'

const [pack, setPack] = createSignal<PackPrice | null>(null)

/** The plan card's credits line, as the last stop's aside; null says nothing. */
export function karaokeCreditsAside(): CoachAside | null {
  const line = planCreditsLine({
    canTakePayment: CAN_TAKE_PAYMENT,
    signedIn: signedIn(),
    gift: offeredPromo(),
    balance: credits(),
    cheapestPack: pack(),
  })
  if (line === null) return null
  const { title, sub, reference } = line
  return reference === undefined ? { title, sub } : { title, sub, reference }
}

let loading = false

/**
 * Starts fetching what the credits line needs, once per page: the featured
 * promo (a new visitor's gift), and the cheapest pack as soon as a signed-in
 * balance reads none. Nothing on a build that cannot take payment.
 */
export function loadKaraokeCredits(): void {
  if (!CAN_TAKE_PAYMENT || loading) return
  loading = true
  void loadFeaturedPromo()
  let asked = false
  // Page-long, as the account it watches is: a balance can reach none after
  // the tour starts (a sign-in, a song split), and the line is read later.
  createRoot(() => {
    createEffect(() => {
      if (asked || !signedIn() || credits() !== 0) return
      asked = true
      void cheapestPack().then(setPack)
    })
  })
}

/** The rail's Add a song: its card, its icon while the rail is folded, or the
    button that brings the panel back where there is no room for the icons. */
const OWN_SONG_TARGET = '[data-tour="karaoke.own-song"]'

export const KARAOKE_TOUR: CoachTour = {
  key: 'karaoke-night',
  steps: [
    {
      id: 'demo',
      kind: 'do',
      waitFor: 'song-staged',
      target: '[data-tour="karaoke.demo"]',
      merc: 'point',
      title: 'Start with the demo',
      body: "Tap the button and I'll get your mic ready.",
    },
    {
      id: 'score',
      kind: 'do',
      quiet: true,
      waitFor: 'score-closed',
      alsoFor: ['song-unscored', 'stage-left'],
      endsOn: ['song-staged'],
      merc: 'listen',
      title: 'Sing to the end',
      body: 'Nothing on screen: the song has the stage until its score card closes.',
    },
    {
      id: 'own-song',
      kind: 'show',
      merc: 'point',
      title: 'Bring your own song',
      target: '[data-tour="karaoke.stage-back"]',
      body: 'Tap Back to add any song. The Cloud GPU takes the voice out, so you sing over the band.',
      unseen:
        'Add any song. The Cloud GPU takes the voice out, so you sing over the band.',
      unseenTarget: OWN_SONG_TARGET,
      phoneCentred: true,
      aside: karaokeCreditsAside,
    },
  ],
}
