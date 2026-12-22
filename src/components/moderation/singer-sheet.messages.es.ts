// ============================================================
// The singer sheet, in Spanish (es-ES): report a singer, or block one
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md). The
// other singer is `esa persona` where a line has to refer back: it is
// feminine whoever they are, so `desbloquearla` gives nobody a gender.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SingerSheetMessages } from './singer-sheet.messages'

export const MESSAGES = registerCatalog('i18n:singer-sheet.es', {
  // ── The sheet ──
  sheetName: 'Denunciar o bloquear a {name}',
  back: 'Atrás',
  close: 'Cerrar',

  // ── The first pane: two choices ──
  report: 'Denunciar',
  reportLine: 'Cuéntanos qué pasa. Leemos cada denuncia en menos de un día.',
  block: 'Bloquear',
  blockLine:
    'No verás su nombre ni lo que publica, y esa persona tampoco verá lo tuyo.',

  // ── The report ──
  reportTitle: 'Denunciar a {name}',
  reasons: '¿Cuál es el motivo de la denuncia?',
  reason: select({
    offensive: 'Nombre o texto ofensivo',
    abuse: 'Acoso o intimidación',
    sexual: 'Contenido sexual',
    spam: 'Spam',
    impersonation: 'Se hace pasar por otra persona',
    other: 'Otra cosa',
  }),
  noteLabel: '¿Algo más que debamos saber? Es opcional.',
  noteCount: plural({
    one: '{count} de {n}',
    many: '{count} de {n}',
    other: '{count} de {n}',
  }),
  send: 'Enviar denuncia',
  sending: 'Enviando…',
  tellUsMore: '¿Quieres contarnos más?',
  contactUs: 'Escríbenos',

  // ── After the report ──
  sentTitle: 'Denuncia enviada',
  sent: 'Gracias. Leemos cada denuncia en menos de un día.',
  alreadyTitle: 'Ya tenemos tu denuncia',
  already:
    'Tu denuncia anterior sobre esto sigue abierta, así que no se ha enviado nada nuevo. Leemos cada denuncia en menos de un día.',
  done: 'Hecho',

  // ── The block ──
  blockTitle: '¿Bloquear a {name}?',
  blockWords:
    'No verás su nombre ni lo que publica, y esa persona tampoco verá lo tuyo. Puedes desbloquearla en Ajustes, Cantantes bloqueados.',
  blockName: 'Bloquear a {name}',
  blocking: 'Bloqueando…',
  cancel: 'Cancelar',
  blockedTitle: 'Has bloqueado a {name}',

  // ── What went wrong ──
  failedTitle: select({
    report: 'No se ha podido enviar la denuncia',
    block: 'No se ha podido bloquear a {name}',
  }),
  accountTitle: 'Inicia sesión para denunciar o bloquear',
  account:
    'Para denunciar o bloquear hace falta una cuenta. Inicia sesión, crea una cuenta o cuéntanoslo en el formulario de contacto.',
  refusedTitle: 'Vuelve a iniciar sesión',
  refused:
    'La sesión de tu cuenta ya no está iniciada en este dispositivo. Vuelve a iniciarla para denunciar o bloquear.',
  suspendedTitle: 'Esta cuenta está suspendida',
  suspended:
    'Una cuenta suspendida no puede denunciar ni bloquear. Si crees que es un error, dínoslo en el formulario de contacto.',
  missing: select({
    report:
      'Lo que quieres denunciar ya no está aquí. Puede que se haya retirado.',
    block: 'Esta persona ya no está en Mercury Pitch.',
  }),
  self: select({
    report: 'No puedes denunciar tu propia cuenta.',
    block: 'No puedes bloquear tu propia cuenta.',
  }),
  invalid:
    'Parte de esta denuncia no se ha podido enviar. Revísala y vuelve a intentarlo.',
  busy: select({
    report:
      'Has enviado muchas denuncias en la última hora. Vuelve a intentarlo más tarde.',
    block:
      'Has bloqueado o desbloqueado a muchos cantantes en la última hora. Vuelve a intentarlo más tarde.',
  }),
  full: 'No puedes bloquear a más cantantes. Antes desbloquea a alguien en Ajustes, Cantantes bloqueados.',
  unreachable:
    'No se ha podido conectar con Mercury Pitch. Comprueba la conexión y vuelve a intentarlo.',
  server:
    'Mercury Pitch no responde ahora mismo. Vuelve a intentarlo dentro de un momento.',
  tryAgain: 'Reintentar',
  signIn: 'Iniciar sesión',
  aboutAccount: '¿Es sobre tu cuenta?',
} satisfies Translation<SingerSheetMessages>)
