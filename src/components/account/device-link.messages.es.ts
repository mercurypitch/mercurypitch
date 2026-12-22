// ============================================================
// The device link dialog, in Spanish (es-ES): "this device is asking. Yes?"
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DeviceLinkMessages } from './device-link.messages'

export const MESSAGES = registerCatalog('i18n:device-link.es', {
  title: '¿Iniciar sesión en otro dispositivo?',
  closeName: 'Cerrar',
  checking: 'Comprobando la solicitud…',
  asking:
    '{device} pide iniciar sesión en tu cuenta. Tendrá acceso a tu biblioteca, tu progreso y tus créditos.',
  aDevice: 'Un dispositivo',
  warn: 'Autoriza la solicitud solo si el dispositivo es tuyo y la has hecho tú, en una pantalla que puedes ver ahora mismo.',
  cancel: 'Cancelar',
  approve: 'Autorizar',
  approving: 'Autorizando…',
  approved:
    'Autorizado. El otro dispositivo está iniciando sesión. Ya puedes cerrar esto.',
  done: 'Hecho',
  signInFirst:
    'Primero inicia sesión en este dispositivo y luego autoriza la solicitud.',
  signIn: 'Iniciar sesión',
  used: 'Ese código ya se ha usado. Pide uno nuevo en el otro dispositivo.',
  expired: 'Ese código ha caducado. Pide uno nuevo en el otro dispositivo.',
  close: 'Cerrar',
  offline:
    'No se ha podido conectar con Mercury Pitch. Comprueba la conexión y vuelve a intentarlo.',
} satisfies Translation<DeviceLinkMessages>)
