// ============================================================
// A Legend's result, the messages: a headline and a line for each way it went
// ============================================================
//
// TRANSLATOR NOTE. A singer has sung a Legend, one short melody everyone
// sings on one board, and their score is on it. "Legend" is a name, kept in
// English in every language. Three ways it can have gone:
//
//   beat-founder   the score beats the Founder's. The Founder is the score
//                  the app's own founder set on each Legend, a name on the
//                  board like a person's: keep the word in English, bare,
//                  with nothing that gives it a gender
//   completed      the score reached what the Legend asks for
//   attempted      it did not. Kind and plain: they can sing it again
//
// The phone's Legend room draws the headline alone; the website's result card
// draws the line under it as well. The Legend's card on the website's Home
// says the first headline too, with the singer's best score after a dash.
//
// `{score}` and `{target}` are whole numbers from 0 to 100, before their
// percent sign: write the sign the way your language does ("82 %" in
// Spanish). `{title}` is the Legend's title, as written, in your language's
// quotation marks.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  headline: select({
    'beat-founder': 'You beat the Founder',
    completed: 'Legend complete',
    attempted: 'Not this time',
  }),
  // Under the headline, on the website's card only.
  line: select({
    'beat-founder':
      '{score}% on "{title}". Now the Founder has someone to chase.',
    completed:
      '{score}% on "{title}" (target was {target}%). That run is on the board.',
    attempted:
      'You reached {score}%. The Legend asks for {target}%. Every run trains the climb.',
  }),
} as const

export type ChallengeResultMessages = typeof EN

export const CHALLENGE_RESULT = /* @__PURE__ */ defineCopy(
  'i18n:legend-result',
  EN,
  {
    es: () => import('./challenge-result.messages.es'),
    de: () => import('./challenge-result.messages.de'),
    fr: () => import('./challenge-result.messages.fr'),
    it: () => import('./challenge-result.messages.it'),
    hr: () => import('./challenge-result.messages.hr'),
  },
)
