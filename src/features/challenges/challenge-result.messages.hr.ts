// ============================================================
// A Legend's result, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
//
// Founder is a name with no gender and no ending, so nothing is said of it in
// the past.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ChallengeResultMessages } from './challenge-result.messages'

export const MESSAGES = registerCatalog('i18n:legend-result.hr', {
  headline: select({
    'beat-founder': 'Founder je iza\u00a0tebe',
    completed: 'Svladana melodija\u00a0Legend',
    attempted: 'Ovaj put još\u00a0ne',
  }),
  line: select({
    'beat-founder':
      '{score}\u00a0% za\u00a0„{title}”. Sad Founder ima koga\u00a0stizati.',
    completed:
      '{score}\u00a0% za\u00a0„{title}” (potrebno: {target}\u00a0%). Ovaj pokušaj je na\u00a0tablici.',
    attempted:
      'Rezultat je {score}\u00a0% (potrebno: {target}\u00a0%). Svaki pokušaj te\u00a0jača.',
  }),
} satisfies Translation<ChallengeResultMessages>)
