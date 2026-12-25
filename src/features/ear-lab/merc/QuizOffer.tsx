// ============================================================
// The Ear Quiz, offered in the Ear Lab: a row on the bench, and the same row
// once under a finished run's plate
// ============================================================
//
// For an ear nothing has measured yet: it goes with a calibration, with the
// quiz played, and with its own Close, here and everywhere else it is offered
// (lib/ear/quiz-offer.ts). On the web alone: the phone app has no quiz, so
// the bench leaves the row out of a native build, and the one after a run
// leaves itself out.

import type { JSX } from 'solid-js'
import { Show, untrack } from 'solid-js'
import { IconChevron, IconClose, IconEar } from '@/features/ear-lab/ear-icons'
import type { RoomPlate } from '@/features/ear-lab/stage-room'
import { closeQuizOffer, EAR_QUIZ_PAGE, quizOffered, takeQuizOfferAfterRun, } from '@/lib/ear/quiz-offer'
import { QUIZ_OFFER } from '@/lib/ear/quiz-offer.messages'
import { trackGuide } from '@/lib/guide-funnel'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { latestCalibration } from '@/stores/ear-lab-store'
import styles from './bench.module.css'
import type { PlateAction } from './room-policy'
import { leftNumber } from './session'

export function QuizOffer(props: {
  from: 'quiz_offer_lab' | 'quiz_offer_run'
}): JSX.Element {
  return (
    <Show when={quizOffered() && latestCalibration() === null}>
      <div
        class={`${styles.card} ${styles.quizOffer}`}
        data-from={props.from}
        data-testid="ear-quiz-offer"
      >
        <a
          class={styles.link}
          href={EAR_QUIZ_PAGE}
          onClick={() => trackGuide(props.from)}
        >
          <IconEar size={26} />
          <span>
            <b>{QUIZ_OFFER.ask}</b>
            <small>{QUIZ_OFFER.what}</small>
          </span>
          <IconChevron size={18} class={styles.onward} />
        </a>
        <button
          type="button"
          class={styles.quizClose}
          aria-label={QUIZ_OFFER.close}
          data-testid="ear-quiz-offer-close"
          onClick={closeQuizOffer}
        >
          <IconClose size={16} />
        </button>
      </div>
    </Show>
  )
}

/** Under a plate, for the first run that leaves a number: once on a device,
 *  and never between two of today's three. It leaves itself out of a native
 *  build, so the room only names it. */
export function QuizOfferAfterRun(props: {
  plate: RoomPlate | null
  next: PlateAction
}): JSX.Element {
  const given = untrack(
    () =>
      !IS_NATIVE_BUILD &&
      props.plate !== null &&
      leftNumber(props.plate) &&
      props.next.kind !== 'today' &&
      latestCalibration() === null &&
      takeQuizOfferAfterRun(),
  )
  return (
    <>
      {!IS_NATIVE_BUILD && (
        <Show when={given}>
          <QuizOffer from="quiz_offer_run" />
        </Show>
      )}
    </>
  )
}
