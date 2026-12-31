// ============================================================
// Voice Mirror's tasks, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md,
// section 4.9). A task is `une étape`, and one of the four animated cards `une
// démo`, so the two counts never mix. The voice goes `vers l’aigu` and `vers
// le grave`: `Glisse vers le haut` is what a phone says to a finger. A famous
// singer is `une célèbre voix de ténor`, a man or a woman.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { MirrorRunMessages } from './mirror-run.messages'

export const MESSAGES = registerCatalog('i18n:mirror-run.fr', {
  // ── The overview, before the first run ──
  overviewTitle: 'Trois petites étapes, une empreinte vocale',
  overviewLede:
    'Regarde ce qu’il y a à faire. Tu chantes environ une minute en tout, et chaque étape commence quand tu le\u00a0dis.',
  holdCard: 'Tiens une note',
  matchCard: 'Reprends la note',
  overviewSays: select({
    'glide-down':
      'Puis redescends, de ta note la plus aiguë à la plus grave. La même sirène, à\u00a0l’envers.',
    hold: 'Choisis une note confortable et tiens-la bien stable. L’anneau se\u00a0resserre.',
    match:
      'Écoute une note, puis reprends-la avec ta voix, dans l’octave de ton\u00a0choix.',
  }),
  demo: 'Démo animée\u00a0: {instruction}',
  showingStep: 'Démo {n} sur {all}',
  letsGo: 'On y va',
  back: 'Retour',

  // ── The microphone ──
  quietAdvice:
    'Ferme les autres apps qui utilisent peut-être le micro, vérifie dans les réglages du navigateur que le micro est autorisé, puis refais le\u00a0test.',

  // ── A task ──
  taskOf: 'Étape {n} sur 3',
  task: select({
    'glide-up': 'Monte vers l’aigu',
    'glide-down': 'Redescends vers\u00a0le\u00a0grave',
    hold: 'Tiens la note',
    match: 'Reprends la note',
  }),
  says: select({
    'glide-up':
      'Fais glisser ta voix comme une sirène, de ta note la plus grave à la plus aiguë, sans\u00a0forcer.',
    'glide-down':
      'Maintenant, redescends, de ta note la plus aiguë à la plus grave. La même sirène, à\u00a0l’envers.',
    hold: 'Choisis une note confortable et tiens-la bien stable. Tant que tu la tiens, l’anneau se\u00a0resserre.',
    match: 'Écoute la note, puis reprends-la, dans l’octave de ton\u00a0choix.',
  }),
  noteOf: 'Note {n} sur {all}',
  noteAgain:
    'Note {n} sur {all}. Le micro n’a rien capté. Encore une\u00a0fois\u00a0!',
  imReady: 'Commencer',
  countIn: select({
    breath: 'Respire.',
    first: 'Voici la première note.',
    keep: 'Garde cette note en tête.',
  }),
  done: 'J’ai fini',
  weKeep: 'Ce que tu as déjà chanté compte.',

  // ── Free Sing ──
  freeTitle: 'Chant libre',
  freeSays:
    'Ce que tu veux, pendant 40\u00a0secondes, même ce que tu chantes sous la douche. Pas de notes à atteindre, pas de jugement\u00a0: nous mesurons ce que fait vraiment ta\u00a0voix.',

  // ── The voice twin, after the second task ──
  twin: '{singer}\u00a0: {who}, le type de voix que ta tessiture recoupe le plus. Un simple repère, pas un\u00a0jugement.',
  twinNoType:
    '{singer}\u00a0: une voix célèbre, du type que ta tessiture recoupe le plus. Un simple repère, pas un\u00a0jugement.',
  who: select({
    bass: 'une célèbre voix de basse',
    'bass-baritone': 'une célèbre voix de baryton-basse',
    baritone: 'une célèbre voix de baryton',
    tenor: 'une célèbre voix de ténor',
    alto: 'une célèbre voix d’alto',
    'mezzo-soprano': 'une célèbre voix de mezzo-soprano',
    soprano: 'une célèbre voix de soprano',
  }),
  addAccuracy: 'Mesurer ma précision',
  fiveNotes: 'Cinq notes courtes à reprendre (environ\u00a0une\u00a0minute).',
  copyLink: 'Copier un lien vers ma voix jumelle',
} satisfies Translation<MirrorRunMessages>)
