// ============================================================
// First note's help, in French (fr-FR): a round, and where a song stops
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// `1,6` and `0,6` are below two, so `seconde` stays singular.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteHelpMessages } from './first-note-help.messages'

export const MESSAGES = registerCatalog('i18n:first-note-help.fr', {
  title: 'Comment marche «\u00a0Première\u00a0note\u00a0»',
  lead: 'Entre sur la première note du chant, avec le groupe pour seul\u00a0repère.',
  close: 'Fermer',
  roundBand: 'Le groupe joue une chanson, sans le\u00a0chant.',
  roundStop: 'Il donne le décompte et s’arrête à l’entrée du\u00a0chant.',
  roundSing:
    'Chante la première note du chant, dans l’octave de ton\u00a0choix.',
  roundHold:
    'Tiens-la jusqu’à ce qu’elle se pose dans la lumière, et la chanson\u00a0continue.',
  needsTitle: 'Où une chanson peut s’arrêter',
  needsLead:
    '«\u00a0Première note\u00a0» écoute chaque chanson et cherche des endroits où arrêter le groupe et te demander la note suivante. À chaque endroit, il faut\u00a0:',
  pauseName: 'Une pause avant la\u00a0phrase',
  pauseLine:
    'Le groupe joue seul un moment, 1,6\u00a0seconde ou plus, pour que tu entendes où tu en\u00a0es.',
  clearName: 'Une première note\u00a0nette',
  clearLine:
    'Le chant y arrive tout de suite, sans glissement, ni voix éraillée, ni grognement\u00a0avant.',
  sureName: 'Une note qui ne fait pas de\u00a0doute',
  sureLine:
    'Deux façons d’écouter la voix donnent la même note, elle est chantée juste, et elle est proche des autres notes de la\u00a0chanson.',
  few: plural({
    one: 'Une chanson a besoin d’au moins {n}\u00a0endroit comme celui-là. Quand les phrases s’enchaînent presque sans pause, l’app essaie aussi des pauses plus courtes, de 0,6\u00a0seconde ou plus, là où une ligne des paroles synchronisées commence. Une chanson qui en a encore trop peu reste de côté\u00a0: le «\u00a0i\u00a0» sur sa ligne, dans «\u00a0Chansons\u00a0», dit\u00a0pourquoi.',
    many: 'Une chanson a besoin d’au moins {n}\u00a0d’endroits comme ceux-là. Quand les phrases s’enchaînent presque sans pause, l’app essaie aussi des pauses plus courtes, de 0,6\u00a0seconde ou plus, là où une ligne des paroles synchronisées commence. Une chanson qui en a encore trop peu reste de côté\u00a0: le «\u00a0i\u00a0» sur sa ligne, dans «\u00a0Chansons\u00a0», dit\u00a0pourquoi.',
    other:
      'Une chanson a besoin d’au moins {n}\u00a0endroits comme ceux-là. Quand les phrases s’enchaînent presque sans pause, l’app essaie aussi des pauses plus courtes, de 0,6\u00a0seconde ou plus, là où une ligne des paroles synchronisées commence. Une chanson qui en a encore trop peu reste de côté\u00a0: le «\u00a0i\u00a0» sur sa ligne, dans «\u00a0Chansons\u00a0», dit\u00a0pourquoi.',
  }),
} satisfies Translation<FirstNoteHelpMessages>)
