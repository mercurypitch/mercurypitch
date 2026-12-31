// ============================================================
// Break glass with your voice, the first page, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md,
// section 4.8). The glass is `le verre`, the material, also where the English
// calls it a mirror: Voice Mirror is another page. A near miss is a
// `« presque »`, in its quotation marks, so that it can be counted.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GlassLandingMessages } from './glass-landing.messages'

export const MESSAGES = registerCatalog(
  'i18n:glass-landing.fr',
  {
    name: 'Glass',
    title: 'Brise le\u00a0verre avec\u00a0ta\u00a0voix',
    lead: 'Ce verre résonne sur une note vers le haut de {your} tessiture. Atteins la note, tiens-la, et la résonance monte jusqu’à ce que le verre cède. Il se fissure et se brise selon les vraies lois de la physique, en direct dans ton navigateur.',
    your: 'ta',
    start: 'Commencer à chanter',
    how: 'Comment ça marche',
    trust:
      'Tes données audio restent toujours sur cet appareil. Les enregistrements se font sur l’appareil et disparaissent quand tu quittes la page, sauf si tu en gardes un expressément, avec «\u00a0Garder\u00a0», dans l’historique local de ta voix.',

    // ── How it works, in three steps ──
    glideTitle: 'Calibrer',
    glideHow:
      'Fais glisser ta voix du grave à l’aigu, comme une sirène. Le verre s’accorde juste en dessous de ta note la\u00a0plus\u00a0haute.',
    hearTitle: 'Chanter, puis se\u00a0réécouter',
    hearHow:
      'Ta voix danse dans le verre pendant que tu cherches la ligne dorée. Après chaque essai, tu te réécoutes. T’habituer à ta propre voix, c’est\u00a0ça,\u00a0l’exercice.',
    shatterTitle: 'Briser le verre',
    shatterHow:
      'Chaque «\u00a0presque\u00a0» laisse une vraie fissure. Tiens la note, et le verre éclate en cent morceaux. La persévérance gagne\u00a0toujours.',
    back: 'Retour',
  } satisfies Translation<GlassLandingMessages>,
  { sameAsEnglish: ['name'] },
)
