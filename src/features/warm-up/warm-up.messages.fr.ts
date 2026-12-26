// ============================================================
// The Warm-up, in French (fr-FR): its path, its stops and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A stop is `une étape`, so it is `terminée` or `passée`. The voice is what
// is warmed up, which gives the singer no gender. The buttons that share a
// row take the glossary's short forms (its section 4.6).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { WarmUpMessages } from './warm-up.messages'

export const MESSAGES = registerCatalog('i18n:warm-up.fr', {
  // ── The chip under the bar ──
  minutes: plural({
    one: '{n}\u00a0min',
    many: '{n}\u00a0min',
    other: '{n}\u00a0min',
  }),
  today: plural({
    one: 'Aujourd’hui\u00a0: {done} sur\u00a0{n}',
    many: 'Aujourd’hui\u00a0: {done} sur\u00a0{n}',
    other: 'Aujourd’hui\u00a0: {done} sur\u00a0{n}',
  }),
  warmedUpToday: 'Voix échauffée aujourd’hui',

  // ── The path ──
  stops: 'Étapes de l’échauffement',
  song: 'Ta chanson',
  lipRoll: 'Trille',
  firstNote: '1re note',
  skipped: 'Étape passée',
  stopSaid: select({
    waiting: '{name}, en attente',
    next: '{name}, étape suivante',
    done: '{name}, étape terminée',
    skipped: '{name}, étape passée',
  }),
  stopSaidLine: '{name}, étape terminée, {line}',

  // ── The buttons ──
  start: 'Commencer l’échauffement',
  next: 'Suite\u00a0: {name}',
  skip: 'Passer',
  skipStop: 'Passer l’étape «\u00a0{name}\u00a0»',
  stay: 'Rester ici',
  countdown: plural({
    one: 'Suite\u00a0: {name}, dans {n}\u00a0seconde. Choisis «\u00a0{stay}\u00a0» pour\u00a0attendre.',
    many: 'Suite\u00a0: {name}, dans {n}\u00a0de secondes. Choisis «\u00a0{stay}\u00a0» pour\u00a0attendre.',
    other:
      'Suite\u00a0: {name}, dans {n}\u00a0secondes. Choisis «\u00a0{stay}\u00a0» pour\u00a0attendre.',
  }),
  // A result brings a colon of its own (`Justes : 8 sur 9`), so the name
  // stands before a middle dot.
  card: '{name} · {line}',
  cardSkipped: '{name} · Étape\u00a0passée',
  // `Encore une fois` would leave the card's line four rows on a phone 360
  // px wide.
  again: 'Refaire',

  // ── The end ──
  warmedUp: 'Voix échauffée',
  endSaid: plural({
    one: 'Voix échauffée. Aujourd’hui\u00a0: {done} sur\u00a0{n}',
    many: 'Voix échauffée. Aujourd’hui\u00a0: {done} sur\u00a0{n}',
    other: 'Voix échauffée. Aujourd’hui\u00a0: {done} sur\u00a0{n}',
  }),
  done: 'Terminé',
  sing: 'Une chanson',
  warmUpAgain: 'Recommencer',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Vagues et sirènes lentes avec beaucoup de marge, une marge plus large autour de la note tenue, trois notes lentes par phrase dans «\u00a0Écho\u00a0» et la ligne de la première note dès le\u00a0début.',
  levelSinger:
    'Vagues et sirènes à vitesse moyenne, un léger vibrato sur la note tenue, quatre notes par phrase dans «\u00a0Écho\u00a0» et la première note à\u00a0l’oreille.',
  levelProfessional:
    'Vagues et sirènes rapides, sans note dans les respirations, une note tenue presque sans vibrato, cinq notes rapides par phrase dans «\u00a0Écho\u00a0» et pas de ligne pour la première note tant que tu n’es pas\u00a0dessus.',
  levelLearningNoFirstNote:
    'Vagues et sirènes lentes avec beaucoup de marge, une marge plus large autour de la note tenue et trois notes lentes par phrase dans «\u00a0Écho\u00a0».',
  levelSingerNoFirstNote:
    'Vagues et sirènes à vitesse moyenne, un léger vibrato sur la note tenue et quatre notes par phrase dans «\u00a0Écho\u00a0».',
  levelProfessionalNoFirstNote:
    'Vagues et sirènes rapides, sans note dans les respirations, une note tenue presque sans vibrato et cinq notes rapides par phrase dans «\u00a0Écho\u00a0».',
} satisfies Translation<WarmUpMessages>)
