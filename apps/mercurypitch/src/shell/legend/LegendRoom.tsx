// ============================================================
// LegendRoom — the Legend, sung in the native room
// ============================================================
//
// Slice 3 of docs/plans/native-more-and-community.md, pushed from the More
// sheet's Together group and from the Sing room's exercises, and hosted as
// a premium room: full-bleed, held upright, the rail away, Back out of it
// (premium-rooms.ts). The web draws its Legend in web chrome
// (WeeklyLegendHero.tsx, ChallengeStage.tsx); this draws the same
// challenge, scored the same way, in the native rooms' own light: the dark
// stage, glass, lit violet for the singer's turn, teal for a lit note and
// red for a miss, each with a mark (legend.css; the approved mock-ups are
// the canvas "Legend Native Room").
//
// Its door is the running Legend: the line drawn as a poster that lights
// as it plays at its written pitch, its title and close, what it asks for,
// the Founder's score and the singer's best, Sing it (on the board) and
// Practice (never recorded), the top three and the singer's own standing in
// words, and the past Legends to practise. Sing it asks once before a first
// ranked take: one consent, every board (board-consent.ts), and it can be
// taken back on the Account screen. The door is LegendDoor.tsx; the take
// (legend-take.ts) and its result are drawn by LegendTakeView.tsx.
//
// Never a period in the copy: a Legend runs one to eight weeks
// (challenge-period-neutral.test.ts). Behind NATIVE_LEAGUES, as a lazy
// chunk (NativeShell.tsx): a build that never opens it never loads it.

import type { JSX } from 'solid-js'
import { createEffect, createResource, createSignal, on, onCleanup, Show, } from 'solid-js'
import './legend.css'
import { Sheet } from '@/components/mobile/Sheet'
import { grantBoardConsent, hasBoardConsent, } from '@/features/challenges/board-consent'
import { roomFinalizing } from '@/features/challenges/challenge-result-store'
import { weeklyAttemptVersion } from '@/features/challenges/weekly-attempt'
import type { WeeklyChallenge } from '@/features/challenges/weekly-service'
import { archiveReader, getWeeklyArchive, getWeeklyBoard, readActiveWeekly, } from '@/features/challenges/weekly-service'
import { ensureBlockedSingers } from '@/stores/blocked-singers-store'
import { MicIcon, TrophyIcon } from '../icons'
import { accountSignedIn, refreshAccount } from '../settings/account-state'
import { openSignIn } from '../settings/sign-in-state'
import { registerPushedBack } from '../shell-navigation'
import { LEGEND_ROOM } from './legend-room.messages'
import { createLegendTake } from './legend-take'
import { LegendDoor } from './LegendDoor'
import { LegendTakeView } from './LegendTakeView'

/** What Try again hands the read it starts again. */
const TRY_AGAIN = 'try-again'

/** How often the close's words are worked out again. */
const CLOCK_MS = 60_000

export function LegendRoom(): JSX.Element {
  const take = createLegendTake()

  const [now, setNow] = createSignal(Date.now())
  const clock = setInterval(() => setNow(Date.now()), CLOCK_MS)
  onCleanup(() => clearInterval(clock))

  // Try again is a person's press, so its read is sent even while the API is
  // out of reach (weekly-service.ts `readActiveWeekly`).
  const [active, { refetch: readAgain }] = createResource(
    (_source: true, info: { refetching: unknown }) =>
      readActiveWeekly({ userAction: info.refetching === TRY_AGAIN }),
  )
  const running = (): WeeklyChallenge | null => {
    const read = active()
    return read?.status === 'ok' ? read.challenge : null
  }
  // Read again for a singer who signs in from the room: their standing is
  // on the board only for a read that carried their account.
  const [board, { refetch: readBoard }] = createResource(
    () => {
      const id = running()?.id
      return id === undefined ? undefined : { id, signedIn: accountSignedIn() }
    },
    (source) => getWeeklyBoard(source.id),
  )
  // Read with the session: the podiums withhold the singers in a block
  // with this account (REQ-RB-014), so another account reads them again.
  const [archive, { refetch: readArchive }] = createResource(
    archiveReader,
    () => getWeeklyArchive(),
  )
  // A posted take is on the board now.
  createEffect(
    on(
      weeklyAttemptVersion,
      () => {
        void readBoard()
      },
      { defer: true },
    ),
  )

  // Consent is a fetch, so it is read ahead: the take's mic must open in
  // the tap that starts it, with no wait in between. Unknown asks first.
  const [consent, setConsent] = createSignal<boolean | undefined>(undefined)
  createEffect(
    on(accountSignedIn, (signedIn) => {
      setConsent(undefined)
      if (!signedIn) return
      // Whom this account blocked, for the board's rows on screen (4b).
      ensureBlockedSingers()
      void hasBoardConsent().then((given) => {
        if (accountSignedIn()) setConsent(given)
      })
    }),
  )
  const [consentOpen, setConsentOpen] = createSignal(false)
  const [granting, setGranting] = createSignal(false)
  const [consentFailed, setConsentFailed] = createSignal(false)
  const [consentGiven, setConsentGiven] = createSignal(false)

  const singRanked = (): void => {
    const picked = running()
    if (picked === null) return
    if (!accountSignedIn()) {
      openSignIn()
      return
    }
    if (consent() !== true) {
      setConsentFailed(false)
      setConsentOpen(true)
      return
    }
    setConsentGiven(false)
    take.start(picked, 'ranked')
  }

  const acceptConsent = async (): Promise<void> => {
    if (granting()) return
    setGranting(true)
    setConsentFailed(false)
    // The yes is a press: sent even while the API is out of reach.
    const given = await grantBoardConsent({ userAction: true })
    setGranting(false)
    if (!given) {
      setConsentFailed(true)
      return
    }
    setConsent(true)
    setConsentOpen(false)
    // The mic opens in a tap, so the take waits for the next one.
    setConsentGiven(true)
    void refreshAccount()
  }

  const practiceInstead = (): void => {
    const picked = running()
    setConsentOpen(false)
    if (picked !== null) take.start(picked, 'practice')
  }

  const phase = (): string => take.state().phase

  // Back from a take, or from its result, is the door it was started at;
  // only from the door does it leave the room.
  onCleanup(
    // eslint-disable-next-line solid/reactivity -- answers each press of Back, like a handler
    registerPushedBack(() => {
      if (consentOpen()) {
        setConsentOpen(false)
        return true
      }
      if (phase() === 'idle') return false
      if (phase() === 'result' || phase() === 'blocked') take.done()
      else take.leave()
      return true
    }),
  )

  return (
    <div
      class="mp-legend mp-dark-stage"
      data-testid="shell-legend"
      data-phase={phase()}
    >
      <Show
        when={phase() === 'idle'}
        fallback={
          <LegendTakeView
            take={take}
            board={() => board() ?? null}
            onDone={() => take.done()}
            onAgain={() => {
              const picked = take.challenge()
              if (picked === null) return
              // A ranked take asks again what Sing it asks: an account and
              // consent, either of which may have gone since.
              if (take.kind() === 'ranked') singRanked()
              else take.start(picked, 'practice')
            }}
          />
        }
      >
        <div class="mp-legend__scroller" data-scrolls="true">
          <LegendDoor
            take={take}
            now={now}
            running={running}
            reading={() => active.loading}
            unreachable={() => active()?.status === 'unreachable'}
            onRetry={() => {
              void readAgain(TRY_AGAIN)
            }}
            board={() => board() ?? null}
            archive={() => archive.latest ?? []}
            onBlocked={() => {
              void readBoard()
              void readArchive()
            }}
          />
        </div>
        <Show when={running()}>
          <div class="mp-legend-dock" data-testid="legend-dock">
            <Show when={consentGiven()}>
              <p class="mp-legend-note" role="status">
                {LEGEND_ROOM.nowOnBoard}
              </p>
            </Show>
            <Show when={roomFinalizing()}>
              <p
                class="mp-legend-note"
                role="status"
                data-testid="legend-saving"
              >
                {LEGEND_ROOM.savingLast}
              </p>
            </Show>
            <div
              class="mp-legend-pair"
              data-stack={accountSignedIn() ? undefined : 'true'}
            >
              <button
                type="button"
                class="mp-legend-btn mp-legend-btn--fill"
                data-testid="legend-sing"
                aria-disabled={roomFinalizing() ? 'true' : undefined}
                onClick={singRanked}
              >
                <MicIcon size={20} />
                {accountSignedIn()
                  ? LEGEND_ROOM.singIt
                  : LEGEND_ROOM.signInToSing}
              </button>
              <button
                type="button"
                class="mp-legend-btn mp-legend-btn--line"
                data-testid="legend-practice"
                aria-disabled={roomFinalizing() ? 'true' : undefined}
                onClick={() => {
                  const picked = running()
                  if (picked !== null) take.start(picked, 'practice')
                }}
              >
                {LEGEND_ROOM.practice}
              </button>
            </div>
            <p class="mp-legend-note">{LEGEND_ROOM.buttonsNote}</p>
          </div>
        </Show>
      </Show>

      <Sheet
        isOpen={consentOpen()}
        close={() => setConsentOpen(false)}
        ariaLabel={LEGEND_ROOM.consentTitle}
        snap="content"
      >
        <div class="mp-legend-consent" data-testid="legend-consent">
          <span class="mp-legend-consent__icon" aria-hidden="true">
            <TrophyIcon size={24} />
          </span>
          <h2 class="mp-legend-consent__title">{LEGEND_ROOM.consentTitle}</h2>
          <p class="mp-legend-consent__body">{LEGEND_ROOM.consentBody}</p>
          <p class="mp-legend-consent__body">{LEGEND_ROOM.consentPractice}</p>
          <Show when={consentFailed()}>
            <p class="mp-legend-note" data-tone="error" role="alert">
              {LEGEND_ROOM.consentFailed}
            </p>
          </Show>
          <button
            type="button"
            class="mp-legend-btn mp-legend-btn--fill"
            data-testid="legend-consent-yes"
            aria-disabled={granting() ? 'true' : undefined}
            onClick={() => {
              void acceptConsent()
            }}
          >
            {LEGEND_ROOM.consentYes}
          </button>
          <button
            type="button"
            class="mp-legend-btn mp-legend-btn--line"
            data-testid="legend-consent-practice"
            onClick={practiceInstead}
          >
            {LEGEND_ROOM.consentNo}
          </button>
          <button
            type="button"
            class="mp-legend-btn mp-legend-btn--ghost"
            data-testid="legend-consent-later"
            onClick={() => setConsentOpen(false)}
          >
            {LEGEND_ROOM.consentLater}
          </button>
        </div>
      </Sheet>
    </div>
  )
}
