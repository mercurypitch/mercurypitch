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
    one: 'Ton appareil met un instant à émettre un son, et un autre à l’entendre. À cause de ce délai, une note que tu chantes arrive en retard sur la mélodie, et le score te le reproche. Ce test envoie {n}\u00a0clic dans le haut-parleur, guette son retour et mesure le délai.',
    many: 'Ton appareil met un instant à émettre un son, et un autre à l’entendre. À cause de ce délai, une note que tu chantes arrive en retard sur la mélodie, et le score te le reproche. Ce test envoie {n}\u00a0de clics dans le haut-parleur, guette leur retour et mesure le délai.',
    other:
      'Ton appareil met un instant à émettre un son, et un autre à l’entendre. À cause de ce délai, une note que tu chantes arrive en retard sur la mélodie, et le score te le reproche. Ce test envoie {n}\u00a0clics dans le haut-parleur, guette leur retour et mesure le délai.',
  }),
  speakers:
    'Utilise le haut-parleur, sans casque ni écouteurs\u00a0: le micro doit entendre les clics. Mets un volume moyen, et ne fais pas de bruit pendant les quelques secondes du test.',
  tvNote:
    'Avec une télé, approche cet appareil de son haut-parleur et désactive son volume automatique, si elle en a un\u00a0: il peut masquer les clics.',
  current: 'Latence actuelle\u00a0: {latency} pour cette entrée.',
  currentOnRoute:
    'Latence actuelle\u00a0: {latency} pour cette entrée avec {route}.',
  currentNotOnRoute:
    'Latence actuelle\u00a0: {latency} pour cette entrée, pas encore mesurée avec {route}. Si tu la mesures maintenant, la nouvelle valeur ne servira qu’avec\u00a0{route}.',
  start: 'Commencer',
  clear: 'Ne plus compenser',

  // ── During a run ──
  listening: 'Le micro écoute. Ne fais pas de bruit.',

  // ── After a run ──
  roundTrip: '{latency} aller-retour',
  // Alike in all three forms: the clicks stand before the colon.
  matched: plural({
    one: 'Clics reconnus\u00a0: {hits} sur\u00a0{n}, avec une dispersion de {spread}\u00a0ms. Une grande dispersion veut dire qu’il y avait du bruit et que le test mérite d’être refait.',
    many: 'Clics reconnus\u00a0: {hits} sur\u00a0{n}, avec une dispersion de {spread}\u00a0ms. Une grande dispersion veut dire qu’il y avait du bruit et que le test mérite d’être refait.',
    other:
      'Clics reconnus\u00a0: {hits} sur\u00a0{n}, avec une dispersion de {spread}\u00a0ms. Une grande dispersion veut dire qu’il y avait du bruit et que le test mérite d’être refait.',
  }),
  matchedNoSpread: plural({
    one: 'Clics reconnus\u00a0: {hits} sur\u00a0{n}. Une grande dispersion veut dire qu’il y avait du bruit et que le test mérite d’être refait.',
    many: 'Clics reconnus\u00a0: {hits} sur\u00a0{n}. Une grande dispersion veut dire qu’il y avait du bruit et que le test mérite d’être refait.',
    other:
      'Clics reconnus\u00a0: {hits} sur\u00a0{n}. Une grande dispersion veut dire qu’il y avait du bruit et que le test mérite d’être refait.',
  }),
  useThis: 'Utiliser cette valeur',
  measureAgain: 'Refaire le test',
  tryAgain: 'Réessayer',

  // ── A run that went wrong ──
  nothingRecorded: 'Rien n’a été capté. Vérifie le micro et réessaie.',
  noMicrophone:
    'Le micro n’a pas pu s’ouvrir. Autorise l’accès au micro et réessaie.',
  moved:
    'Depuis ce test, le son est passé sur une autre sortie. Refais-le là où tu vas chanter.',
  notHeard:
    'Les clics ne sont pas revenus. Utilise le haut-parleur plutôt qu’un casque, monte le volume et vérifie que le micro n’est pas coupé.',
  tooFewHits:
    'Seuls quelques clics sont ressortis du bruit. Un endroit plus silencieux, ou un peu plus de volume, devrait suffire.',
  outOfRange:
    'Les valeurs ne concordent pas\u00a0: un autre bruit a sans doute été pris pour un clic. Le test mérite d’être refait.',
  noNumber: 'Le test n’a pas donné de valeur utilisable.',
  notHeardTv:
    'Les clics ne sont pas revenus. Vérifie que le son sort assez fort de la télé, approche cet appareil de son haut-parleur et réessaie.',
  notHeardSpeaker:
    'Les clics ne sont pas revenus. Vérifie que le son sort assez fort de l’enceinte et réessaie.',
  tooFewHitsTv:
    'Seuls quelques clics sont revenus nettement de la télé. Approche cet appareil de son haut-parleur, désactive son volume automatique (souvent nommé «\u00a0Auto Volume\u00a0» ou «\u00a0AI Sound\u00a0») et réessaie.',
  tooFewHitsSpeaker:
    'Seuls quelques clics sont revenus nettement. Approche cet appareil de l’enceinte, monte un peu le volume et réessaie.',
  theTv: 'La télé',
  theSpeaker: 'L’enceinte',
  tooLate: select({
    airplay:
      '{from} diffuse le son avec environ {seconds}\u00a0s de retard. C’est trop pour chanter en même temps, donc aucune valeur n’a été gardée. Si seul le son part vers la télé, utilise plutôt la fonction «\u00a0Recopie de l’écran\u00a0»\u00a0: elle envoie l’image avec le son, et bien plus vite.',
    hdmi: '{from} diffuse le son avec environ {seconds}\u00a0s de retard. C’est trop pour chanter en même temps, donc aucune valeur n’a été gardée. Active le mode jeu de la télé, si elle en a un, et réessaie.',
    bluetooth:
      '{from} diffuse le son avec environ {seconds}\u00a0s de retard. C’est trop pour chanter en même temps, donc aucune valeur n’a été gardée. Utilise plutôt le haut-parleur intégré, ou une enceinte filaire.',
  }),

  // ── Notices, once the panel closes ──
  set: 'Latence du micro réglée sur {number}\u00a0ms pour cette entrée.',
  setOnRoute:
    'Latence du micro réglée sur {number}\u00a0ms pour cette entrée avec {route}.',
  cleared: 'Compensation de la latence du micro effacée.',
  clearedOnRoute: 'Compensation de la latence du micro effacée pour {route}.',
} satisfies Translation<MicLatencyMessages>)
