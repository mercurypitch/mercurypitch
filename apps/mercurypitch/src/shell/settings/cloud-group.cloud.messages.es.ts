// ============================================================
// Mercury Pitch Cloud in Settings, and on the Delete account screen, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// The lines marked LEGAL are read by the owner before the language ships.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { CloudGroupMessages } from './cloud-group.cloud.messages'

export const MESSAGES = registerCatalog('i18n:cloud-group.es', {
  // ── Rows in Settings ──
  seePlan: 'Ver el plan',
  manage: 'Gestionar suscripción',
  managePath: select({
    appStore:
      'Si no se ha abierto el App Store: Ajustes, tu nombre, Suscripciones.',
    googlePlay:
      'Si no se ha abierto Google Play: tu foto en la app, Pagos y suscripciones.',
  }),

  // ── The first row while the device is signed out of an account ──
  onAccount: 'Suscripción en tu cuenta',
  onAccountLine: 'Inicia sesión para usar tus canciones',
  onPhone: 'Suscripción con tu cuenta de Apple',
  onPhoneWithout: 'Aún no está en esta cuenta de Mercury Pitch',
  signedOut: 'Sesión cerrada',
  signedOutLine: 'Inicia sesión para ver tu suscripción',

  // ── On the Delete account screen ──
  // LEGAL.
  deleteTitle: 'Si tienes suscripción a Mercury Pitch Cloud',
  deleteLabel: 'Eliminar tu cuenta no cancela la suscripción',
  deleteLine:
    'La cobran Apple o Google, y seguirán cobrándola hasta que la canceles con ellos, así que cancélala antes de eliminar tu cuenta.',
} satisfies Translation<CloudGroupMessages>)
