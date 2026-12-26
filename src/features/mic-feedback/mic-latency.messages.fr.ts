// ============================================================
// The microphone's latency, in French (fr-FR): the wizard that measures it
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). A run
// is `le test`: `la mesure` alone is a bar of music. The phone's own speaker is
// `le haut-parleur`, and the one on Bluetooth `l’enceinte`, a box of its own.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MicLatencyMessages } from './mic-latency.messages'

export const MESSAGES = registerCatalog('i18n:mic-latency.fr', {
  group: 'Test de latence du micro',
  title: 'Latence du micro',
  close: 'Fermer le test de latence',

  // ── Before a run ──
  intro: plural({
    one: 'Ton appareil met un instant à émettre un son, et un autre à l’entendre. À cause de ce délai, une note que tu chantes arrive en retard sur la mélodie, et le score te le reproche. Ce test envoie {n}\u00a0clic dans le haut-parleur, guette son retour et mesure le\u00a0délai.',
    many: 'Ton appareil met un instant à émettre un son, et un autre à l’entendre. À cause de ce délai, une note que tu chantes arrive en retard sur la mélodie, et le score te le reproche. Ce test envoie {n}\u00a0de clics dans le haut-parleur, guette leur retour et mesure le\u00a0délai.',
    other:
      'Ton appareil met un instant à émettre un son, et un autre à l’entendre. À cause de ce délai, une note que tu chantes arrive en retard sur la mélodie, et le score te le reproche. Ce test envoie {n}\u00a0clics dans le haut-parleur, guette leur retour et mesure le\u00a0délai.',
  }),
  speakers:
    'Utilise le haut-parleur, sans casque ni écouteurs\u00a0: le micro doit entendre les clics. Mets un volume moyen, et ne fais pas de bruit pendant les quelques secondes du\u00a0test.',
  tvNote:
    'Avec une télé, approche cet appareil du haut-parleur et désactive le volume automatique de la télé, si elle en a un\u00a0: il peut masquer les\u00a0clics.',
  current: 'Latence actuelle\u00a0: {latency} pour cette\u00a0entrée.',
  currentOnRoute:
    'Latence actuelle\u00a0: {latency} pour cette entrée avec\u00a0{route}.',
  currentNotOnRoute:
    'Latence actuelle\u00a0: {latency} pour cette entrée, pas encore mesurée avec {route}. Si tu la mesures maintenant, la nouvelle valeur ne servira qu’avec\u00a0{route}.',
  start: 'Commencer',
  clear: 'Effacer la valeur',

  // ── During a run ──
  listening: 'Le micro écoute. Ne fais pas de\u00a0bruit.',

  // ── After a run ──
  roundTrip: '{latency} aller-retour',
  // Alike in all three forms: the clicks stand before the colon.
  matched: plural({
    one: 'Clics reconnus\u00a0: {hits} sur\u00a0{n}, avec une dispersion de {spread}\u00a0ms. Une grande dispersion veut dire qu’il y avait du bruit et que le test mérite d’être\u00a0refait.',
    many: 'Clics reconnus\u00a0: {hits} sur\u00a0{n}, avec une dispersion de {spread}\u00a0ms. Une grande dispersion veut dire qu’il y avait du bruit et que le test mérite d’être\u00a0refait.',
    other:
      'Clics reconnus\u00a0: {hits} sur\u00a0{n}, avec une dispersion de {spread}\u00a0ms. Une grande dispersion veut dire qu’il y avait du bruit et que le test mérite d’être\u00a0refait.',
  }),
  matchedNoSpread: plural({
    one: 'Clics reconnus\u00a0: {hits} sur\u00a0{n}. Une grande dispersion veut dire qu’il y avait du bruit et que le test mérite d’être\u00a0refait.',
    many: 'Clics reconnus\u00a0: {hits} sur\u00a0{n}. Une grande dispersion veut dire qu’il y avait du bruit et que le test mérite d’être\u00a0refait.',
    other:
      'Clics reconnus\u00a0: {hits} sur\u00a0{n}. Une grande dispersion veut dire qu’il y avait du bruit et que le test mérite d’être\u00a0refait.',
  }),
  useThis: 'Utiliser cette valeur',
  measureAgain: 'Refaire le test',
  tryAgain: 'Réessayer',

  // ── A run that went wrong ──
  nothingRecorded: 'Rien n’a été capté. Vérifie le micro et\u00a0réessaie.',
  noMicrophone:
    'Le micro n’a pas pu s’ouvrir. Autorise l’accès au micro et\u00a0réessaie.',
  moved:
    'Depuis ce test, le son est passé sur une autre sortie. Refais-le là où tu vas\u00a0chanter.',
  notHeard:
    'Les clics ne sont pas revenus. Utilise le haut-parleur plutôt qu’un casque, monte le volume et vérifie que le micro n’est pas\u00a0coupé.',
  tooFewHits:
    'Seuls quelques clics sont ressortis du bruit. Un endroit plus silencieux, ou un peu plus de volume, devrait\u00a0suffire.',
  outOfRange:
    'Les valeurs ne concordent pas\u00a0: un autre bruit a sans doute été pris pour un clic. Le test mérite d’être\u00a0refait.',
  noNumber: 'Le test n’a pas donné de valeur\u00a0utilisable.',
  notHeardTv:
    'Les clics ne sont pas revenus. Vérifie que le son sort assez fort de la télé, approche cet appareil du haut-parleur et\u00a0réessaie.',
  notHeardSpeaker:
    'Les clics ne sont pas revenus. Vérifie que le son sort assez fort de l’enceinte et\u00a0réessaie.',
  tooFewHitsTv:
    'Seuls quelques clics sont revenus nettement de la télé. Approche cet appareil du haut-parleur, désactive le volume automatique de la télé (souvent nommé «\u00a0Auto Volume\u00a0» ou «\u00a0AI Sound\u00a0») et\u00a0réessaie.',
  tooFewHitsSpeaker:
    'Seuls quelques clics sont revenus nettement. Approche cet appareil de l’enceinte, monte un peu le volume et\u00a0réessaie.',
  theTv: 'La télé',
  theSpeaker: 'L’enceinte',
  tooLate: select({
    airplay:
      '{from} diffuse le son avec environ {seconds}\u00a0s de retard. C’est trop pour chanter en même temps, donc aucune valeur n’a été gardée. Si seul le son part vers la télé, utilise plutôt la fonction «\u00a0Recopie de l’écran\u00a0»\u00a0: elle envoie l’image avec le son, et bien plus\u00a0vite.',
    hdmi: '{from} diffuse le son avec environ {seconds}\u00a0s de retard. C’est trop pour chanter en même temps, donc aucune valeur n’a été gardée. Active le mode jeu de la télé, si elle en a un, et\u00a0réessaie.',
    bluetooth:
      '{from} diffuse le son avec environ {seconds}\u00a0s de retard. C’est trop pour chanter en même temps, donc aucune valeur n’a été gardée. Utilise plutôt le haut-parleur intégré, ou une enceinte\u00a0filaire.',
  }),

  // ── Notices, once the panel closes ──
  set: 'Latence du micro réglée sur {number}\u00a0ms pour cette\u00a0entrée.',
  setOnRoute:
    'Latence du micro réglée sur {number}\u00a0ms pour cette entrée avec\u00a0{route}.',
  cleared: 'Compensation de la latence du micro\u00a0effacée.',
  clearedOnRoute:
    'Compensation de la latence du micro effacée pour\u00a0{route}.',
} satisfies Translation<MicLatencyMessages>)
