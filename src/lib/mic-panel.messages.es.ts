// ============================================================
// A page asks for the microphone, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md). Two
// pages draw these lines, so none of them names a glass or a mirror.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { MicPanelMessages } from './mic-panel.messages'

export const MESSAGES = registerCatalog('i18n:mic-panel.es', {
  title: 'Antes, una cosa',
  waiting: 'Esperando el permiso del micrófono…',

  // ── It listens ──
  checking: 'Comprobando el micrófono. Di «aaa»…',
  listeningTo: 'Micrófono en uso: {mic}',

  // ── It hears little ──
  quiet: 'Por tu micrófono se oye muy poco.',
  picked: select({
    named:
      'El navegador ha elegido {mic}. Si no es el micrófono que tienes delante, cámbialo aquí y vuelve a\u00a0probar.',
    unnamed:
      'El navegador ha elegido un micrófono predeterminado. Si no es el que tienes delante, cámbialo aquí y vuelve a\u00a0probar.',
  }),
  microphone: 'Micrófono',
  testAgain: 'Volver a probar',
  continueAnyway: 'Continuar de todos modos',

  // ── It did not open ──
  denied: 'Se ha denegado el acceso al micrófono. Permítelo para continuar.',
  notOpened: 'No se ha podido abrir ese micrófono.',
  otherTab:
    'Otra pestaña de Mercury Pitch está usando tu micrófono. Ciérrala y vuelve a\u00a0intentarlo.',
  tryAgain: 'Reintentar',
  backToStart: 'Volver al principio',
} satisfies Translation<MicPanelMessages>)
