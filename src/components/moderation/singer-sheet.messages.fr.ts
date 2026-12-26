// ============================================================
// Report or block a singer, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). A
// singer is `cette personne`, and a name stands where nothing agrees with
// it. What the two no longer see of each other is said one half at a time.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SingerSheetMessages } from './singer-sheet.messages'

export const MESSAGES = registerCatalog('i18n:singer-sheet.fr', {
  // ── The sheet ──
  sheetName: 'Signaler ou bloquer {name}',
  back: 'Retour',
  close: 'Fermer',

  // ── The first pane: two choices ──
  report: 'Signaler',
  reportLine:
    'Dis-nous ce qui ne va pas. Nous lisons chaque signalement dans les 24\u00a0heures.',
  block: 'Bloquer',
  blockLine:
    'Cette personne ne verra plus ton nom ni tes publications, et tu ne verras plus les siens.',

  // ── The report ──
  reportTitle: 'Signaler {name}',
  reasons: 'Pourquoi ce signalement\u00a0?',
  reason: select({
    offensive: 'Nom ou propos offensants',
    abuse: 'Intimidation ou harcèlement',
    sexual: 'Contenu sexuel',
    spam: 'Spam',
    impersonation: 'Se fait passer pour quelqu’un d’autre',
    other: 'Autre chose',
  }),
  noteLabel: 'Autre chose à nous dire\u00a0? Facultatif.',
  noteCount: plural({
    one: '{count} sur {n}',
    many: '{count} sur {n}',
    other: '{count} sur {n}',
  }),
  send: 'Envoyer le signalement',
  sending: 'Envoi…',
  tellUsMore: 'Tu veux nous en dire plus\u00a0?',
  contactUs: 'Écris-nous',

  // ── After the report ──
  sentTitle: 'Signalement envoyé',
  sent: 'Merci. Nous lisons chaque signalement dans les 24\u00a0heures.',
  alreadyTitle: 'Nous avons déjà ton signalement',
  already:
    'Ton signalement précédent à ce sujet est encore ouvert\u00a0: rien de nouveau n’a été envoyé. Nous lisons chaque signalement dans les 24\u00a0heures.',
  done: 'Terminé',

  // ── The block ──
  blockTitle: 'Bloquer {name}\u00a0?',
  blockWords:
    'Cette personne ne verra plus ton nom ni tes publications, et tu ne verras plus les siens. Tu peux la débloquer dans les réglages, sous «\u00a0Personnes bloquées\u00a0».',
  blockName: 'Bloquer {name}',
  blocking: 'Blocage…',
  cancel: 'Annuler',
  blockedTitle: 'Tu as bloqué {name}',

  // ── What went wrong ──
  failedTitle: select({
    report: 'Le signalement n’a pas pu être envoyé',
    block: 'Impossible de bloquer {name}',
  }),
  accountTitle: 'Connecte-toi pour signaler ou bloquer',
  account:
    'Pour signaler ou bloquer quelqu’un, il faut un compte. Connecte-toi, crée un compte ou écris-nous par le formulaire de contact.',
  refusedTitle: 'Connecte-toi à nouveau',
  refused:
    'Cet appareil n’est plus connecté à ton compte. Connecte-toi à nouveau pour signaler ou bloquer.',
  suspendedTitle: 'Ce compte est suspendu',
  suspended:
    'Un compte suspendu ne peut ni signaler ni bloquer. Si tu penses que c’est une erreur, écris-nous par le formulaire de contact.',
  missing: select({
    report:
      'Ce que tu veux signaler n’est plus là. Cela a peut-être déjà été retiré.',
    block: 'Cette personne n’est plus sur Mercury Pitch.',
  }),
  self: select({
    report: 'Tu ne peux pas te signaler toi-même.',
    block: 'Tu ne peux pas te bloquer toi-même.',
  }),
  invalid:
    'Une partie de ce signalement n’a pas pu être envoyée. Vérifie-le et réessaie.',
  busy: select({
    report:
      'Tu as envoyé beaucoup de signalements au cours de la dernière heure. Réessaie plus tard.',
    block:
      'Tu as bloqué ou débloqué beaucoup de personnes au cours de la dernière heure. Réessaie plus tard.',
  }),
  full: 'Tu as atteint le nombre maximum de personnes bloquées. Débloque d’abord quelqu’un dans les réglages, sous «\u00a0Personnes bloquées\u00a0».',
  unreachable:
    'Mercury Pitch ne répond pas. Vérifie ta connexion internet et réessaie.',
  server: 'Mercury Pitch ne répond pas en ce moment. Réessaie dans un instant.',
  tryAgain: 'Réessayer',
  signIn: 'Se connecter',
  aboutAccount: 'C’est au sujet de ton compte\u00a0?',
} satisfies Translation<SingerSheetMessages>)
