// ============================================================
// Approving a sign-in on another device, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). The
// device that asks is `l’altro dispositivo`, since `questo` is the one in the
// hand.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DeviceLinkMessages } from './device-link.messages'

export const MESSAGES = registerCatalog('i18n:device-link.it', {
  title: 'Autorizzare l’accesso da un altro\u00a0dispositivo?',
  closeName: 'Chiudi',
  checking: 'Verifica della richiesta…',
  asking:
    '{device} chiede di accedere al tuo account. L’altro dispositivo avrà accesso alla tua libreria, ai tuoi progressi e ai tuoi\u00a0crediti.',
  aDevice: 'Un dispositivo',
  warn: 'Autorizza l’accesso solo se il dispositivo è tuo e se hai fatto tu la richiesta, su uno schermo che vedi in questo\u00a0momento.',
  cancel: 'Annulla',
  approve: 'Autorizza',
  approving: 'Autorizzazione…',
  approved:
    'Accesso autorizzato. L’altro dispositivo sta accedendo al tuo account. Puoi chiudere questa\u00a0finestra.',
  done: 'Fine',
  signInFirst:
    'Prima accedi su questo dispositivo, poi autorizza la\u00a0richiesta.',
  signIn: 'Accedi',
  used: 'Questo codice è già stato usato. Chiedine uno nuovo sull’altro\u00a0dispositivo.',
  expired:
    'Questo codice è scaduto. Chiedine uno nuovo sull’altro\u00a0dispositivo.',
  close: 'Chiudi',
  offline:
    'Mercury Pitch non risponde. Controlla la connessione e\u00a0riprova.',
} satisfies Translation<DeviceLinkMessages>)
