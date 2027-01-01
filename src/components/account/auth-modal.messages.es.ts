// ============================================================
// The sign-in window, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The title says what to do (`Inicia sesión`), a button and a link name what
// they do (`Iniciar sesión`). The way back is a noun, `Volver al inicio de
// sesión`: `Volver a iniciar sesión` says "sign in again".

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { AuthModalMessages } from './auth-modal.messages'

export const MESSAGES = registerCatalog('i18n:auth-modal.es', {
  title: select({
    login: 'Inicia sesión',
    register: 'Crea tu cuenta',
    phone: 'Inicia sesión con tu teléfono',
    twofa: 'Escribe tu código',
    'email-code': 'Inicia sesión con un código',
    confirm: 'Confirma tu correo',
  }),
  close: 'Cerrar',

  // ── Signing in and signing up ──
  lead: 'Tu progreso y tus créditos, en todos tus dispositivos.',
  google: 'Continuar con Google',
  openingGoogle: 'Abriendo Google…',
  phone: 'Teléfono',
  phoneName: 'Iniciar sesión con tu teléfono',
  orEmail: 'o con tu correo',
  displayName: 'Nombre {optional}',
  optional: '(opcional)',
  nameHint: 'Se ve en las clasificaciones',
  password: 'Contraseña',
  emailCode: 'Recibir código por correo',
  passkey: 'Usar una llave de acceso',
  forgot: '¿Contraseña olvidada?',
  mailMe: 'Por correo:',
  practiceWeek: 'mi semana de práctica',
  updates: 'novedades de la app',
  create: 'Crear cuenta',
  creating: 'Creando tu cuenta…',
  signingIn: 'Iniciando sesión…',
  checking: 'Comprobando…',
  created: 'Cuenta creada. Tu progreso ya se\u00a0sincroniza.',
  newHere: '¿Es tu primera vez en MercuryPitch? {create}',
  createOne: 'Crear una cuenta',
  haveOne: '¿Ya tienes una cuenta? {signIn}',
  remembered: '¿Has recordado tu contraseña? {back}',
  ratherPassword: '¿Prefieres usar tu contraseña? {back}',
  backToSignIn: 'Volver al inicio de sesión',

  // ── A code by email ──
  codeLead:
    'Escribe el correo de tu cuenta y te enviaremos un código de seis cifras. No hace falta contraseña.',
  codeSent:
    'Si existe una cuenta para {email}, un código de seis cifras va de camino. Caduca en 10\u00a0minutos.',
  code: 'Código',
  stillNothing:
    '¿Sigue sin llegar? Comprueba la dirección y la carpeta de spam, o vuelve a intentarlo dentro de una\u00a0hora.',

  // ── Confirming the address ──
  confirmLead:
    'Escribe tu contraseña una vez para que sepamos que esta cuenta y este correo son de la misma persona.',
  confirmByCode:
    'Te enviaremos un código de seis cifras. Al usarlo confirmas el correo, se elimina la contraseña actual y se cierra la sesión en tus otros dispositivos.',
  confirmByCodeOnly:
    'Te enviaremos un código de seis cifras. Al usarlo confirmas el correo y se cierra la sesión en tus otros dispositivos.',
  confirm: 'Confirmar correo',
  confirming: 'Confirmando…',

  // ── The second step ──
  twofaLead:
    'Abre tu app de autenticación y escribe el código de seis cifras. ¿No tienes la app a mano? Aquí también sirve uno de tus códigos de recuperación.',
  startOver: 'Volver a empezar',

  // ── The phone ──
  useEmail: 'Usar correo y contraseña',

  signedIn: 'Sesión iniciada',
} satisfies Translation<AuthModalMessages>)
