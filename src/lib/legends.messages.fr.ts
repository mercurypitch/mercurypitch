// ============================================================
// The Legends: each one's title and its line, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
// A title is a line for a poster, by what is sung, so it may open with an
// article. A piece has the title France knows it by (`Douce nuit, sainte
// nuit`), and the others keep their own. What is sung stands in its own
// language. A hyphen that opens or closes a syllable has a word joiner
// behind it, so that no line breaks there.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LegendsMessages } from './legends.messages'

export const MESSAGES = registerCatalog('i18n:legends.fr', {
  // ── The queue ──
  // The long note, and a night that stands still.
  'Hold the Night': 'La nuit suspendue',
  'Hold the Night: line':
    'La première phrase de «\u00a0Douce nuit, sainte nuit\u00a0», de Gruber (1818). On monte de G à A, on redescend, puis vient un long E. Tiens-le stable pendant qu’il s’éteint, sans le laisser descendre.',
  // France sings Auld Lang Syne as a goodbye, and knows no Burns Night.
  'Old Acquaintance': 'Les vieilles amitiés',
  'Old Acquaintance: line':
    'Le 25\u00a0janvier, l’Écosse fête son poète Robert Burns, et «\u00a0Auld Lang Syne\u00a0» («\u00a0Ce n’est qu’un au revoir\u00a0» en français) clôt la soirée. Saute d’une quarte vers l’aigu jusqu’à «\u00a0auld\u00a0», tiens le F pendant «\u00a0acquain-\u2060\u00a0», monte à A sur «\u00a0-\u2060tance\u00a0», puis oscille entre G et F jusqu’à «\u00a0forgot\u00a0».',
  'The Rebel Bird': 'L’oiseau rebelle',
  'The Rebel Bird: line':
    'La habanera de «\u00a0Carmen\u00a0» (Bizet, 1875) descend par demi-tons de D à A sur «\u00a0L’amour est un oiseau rebelle\u00a0». Pose chaque demi-ton au lieu de glisser de l’un à l’autre. Écrite une octave plus bas que la partition, elle est à la portée de la plupart des voix.',
  'The Pipes Are Calling': 'L’appel des cornemuses',
  'The Pipes Are Calling: line':
    '«\u00a0Danny Boy\u00a0», sur la mélodie de «\u00a0Londonderry Air\u00a0», juste à temps pour la Saint-Patrick. La phrase monte jusqu’à un B sur le second «\u00a0the pipes\u00a0», puis tombe d’une octave jusqu’à «\u00a0calling\u00a0». Garde la note la plus aiguë bien pleine et la plus grave bien stable.',

  // ── The rotation before it ──
  'The Impossible Note: Vincerò': 'La note impossible\u00a0: Vincerò',
  'The Impossible Note: Vincerò: line':
    'Tiens le B4 éclatant de Puccini sur «\u00a0Vincerò\u00a0», la note que le public attend d’un ténor. Suis la montée et pose la note avec netteté.',
  'The Long Calm': 'Un long souffle',
  'The Long Calm: line':
    'L’«\u00a0Ave Maria\u00a0» de Schubert s’ouvre, presque immobile. Monte par notes voisines et tiens la plus aiguë bien stable\u00a0: un seul souffle, une phrase sans coupure.',
  'The Full Sweep': 'D’un bout à l’autre',
  'The Full Sweep: line':
    'Monte d’une octave et redescends sur une seule voyelle. La mélodie d’«\u00a0Amazing Grace\u00a0» demande un timbre égal, dans le grave comme dans l’aigu.',
  // In one go; a run is `un trait`.
  'The Run': 'D’un seul trait',
  'The Run: line':
    'La descente de «\u00a0Greensleeves\u00a0» par notes voisines, chantée comme une seule phrase liée. Chaque note arrive à sa place, sans que la voix glisse de l’une à l’autre.',
  'The Deep End': 'En eaux profondes',
  'The Deep End: line':
    'La descente de «\u00a0Swing Low\u00a0», jusqu’à un G3 tenu. Garde ta voix vivante en descendant\u00a0: une voix douce, oui\u00a0; une voix soufflée, non.',

  // ── Two that no script holds, and that come back on the dev server ──
  'Danny Boy: The Soaring Line': 'Danny Boy\u00a0: l’envolée',
  'Danny Boy: The Soaring Line: line':
    'Suis «\u00a0Londonderry Air\u00a0» jusqu’à son sommet\u00a0: ici, tout repose sur la maîtrise du souffle, quelle que soit ta tessiture.',
  'Amazing Grace: Pure Control': 'Amazing Grace\u00a0: pure\u00a0maîtrise',
  // Without the English's "any key that suits your voice": a Legend is sung at
  // the pitch it is written at (legend-take.ts). Spanish and German leave it
  // out too.
  'Amazing Grace: Pure Control: line':
    'Aucune mélodie ne pardonne autant\u00a0: chante la première phrase d’une voix fluide et stable.',
} satisfies Translation<LegendsMessages>)
