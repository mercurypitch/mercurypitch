// ============================================================
// The pendulum's words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// No figure takes an article: `{number} per cento in più`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LitPendulumMessages } from './lit-pendulum.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-lit-pendulum.it',
  {
    // ── Drawn ──
    fiveSteady: 'cinque clic regolari',
    thenSix: 'poi altri sei',
    tempo: 'tempo',
    went: select({
      steady: 'Stabile',
      faster: '{percent} più veloce',
      slower: '{percent} più lento',
    }),

    // ── The instrument's name, to a screen reader ──
    atRest: 'Un pendolo sopra undici perline, fermo',
    click: 'Un pendolo sopra undici perline, clic\u00a0{click}\u00a0di\u00a011',
    told: select({
      steady: 'Un pendolo sopra undici perline: il tempo è rimasto stabile',
      faster:
        'Un pendolo sopra undici perline: il tempo ha accelerato, {number}\u00a0per cento in più',
      slower:
        'Un pendolo sopra undici perline: il tempo ha rallentato, {number}\u00a0per cento in meno',
    }),
  } satisfies Translation<LitPendulumMessages>,
  { sameAsEnglish: ['tempo'] },
)
