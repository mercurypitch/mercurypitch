// ============================================================
// The sign-in sheet, in Spanish (es-ES): its ways in and its failures
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// `Continuar con Apple` and `Continuar con Google` are the two companies'
// own Spanish for their buttons.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SignInMessages } from './sign-in.messages'

export const MESSAGES = registerCatalog(
  'i18n:sign-in.es',
  {
    // ── The sheet ──
    sheet: 'Iniciar sesión',
    back: 'Atrás',
    close: 'Cerrar',
    titleMethods: 'Inicia sesión',
    titleEmail: 'Recibe un código por correo',
    titleCode: 'Mira tu correo',
    titlePassword: 'Inicia sesión con contraseña',
    titleTwofa: 'Escribe tu código',

    // ── The ways in ──
    everywhere: select({
      phone:
        'Inicia sesión de la misma forma en este teléfono, en el próximo y en la web.',
      iPad: 'Inicia sesión de la misma forma en este iPad, en el próximo y en la web.',
      tablet:
        'Inicia sesión de la misma forma en esta tableta, en la próxima y en la web.',
    }),
    apple: 'Continuar con Apple',
    google: 'Continuar con Google',
    emailCode: 'Recibir un código por correo',
    usePassword: 'Usar una contraseña',
    newHere:
      '¿Es tu primera vez? Cualquiera de estas opciones crea tu cuenta al iniciar sesión.',
    accept: 'Al continuar aceptas los {terms} y el {privacy}, ambos en inglés.',
    terms: 'Términos de uso',
    privacy: 'Aviso de privacidad',

    // ── An address for a code ──
    emailLabel: 'Correo electrónico',
    emailCaption:
      'Te enviamos un código de seis cifras. ¿Es tu primera vez? El código crea tu cuenta: no hace falta contraseña.',
    sending: 'Enviando…',
    sendCode: 'Enviar código',

    // ── The code ──
    codeSent:
      'Un código de seis cifras va de camino a {email}. Caduca en 10\u00a0minutos.',
    codeLabel: 'Código del correo',
    checking: 'Comprobando…',
    signIn: 'Iniciar sesión',
    codeResent: 'Otro código va de camino.',
    codeStillNothing:
      '¿Sigue sin llegar? Comprueba la dirección y la carpeta de spam, o vuelve a intentarlo dentro de una hora.',
    sendAnother: 'Enviar otro código',

    // ── A password ──
    passwordLabel: 'Contraseña',
    signingIn: 'Iniciando sesión…',
    forgot: '¿La has olvidado? Recibir código por correo',

    // ── Two-step sign-in ──
    twofaLead:
      'Abre tu app de autenticación y escribe el código de seis cifras. ¿No tienes la app a mano? Aquí también sirve uno de tus códigos de recuperación.',
    twofaLabel: 'Código de tu app de autenticación',
    continue: 'Continuar',

    // ── When it does not work ──
    offlineTitle: 'Mercury Pitch no ha podido conectar con tu cuenta.',
    offlineBody: select({
      phone:
        'Comprueba la conexión y vuelve a intentarlo. Sigues practicando en este teléfono.',
      iPad: 'Comprueba la conexión y vuelve a intentarlo. Sigues practicando en este iPad.',
      tablet:
        'Comprueba la conexión y vuelve a intentarlo. Sigues practicando en esta tableta.',
    }),
    providerApple: 'Apple',
    providerGoogle: 'Google',
    unavailable: select({
      phone:
        'En este teléfono no se puede iniciar sesión con {provider}. Elige otra forma.',
      iPad: 'En este iPad no se puede iniciar sesión con {provider}. Elige otra forma.',
      tablet:
        'En esta tableta no se puede iniciar sesión con {provider}. Elige otra forma.',
    }),
    invalidToken:
      'Mercury Pitch no ha podido terminar de iniciar sesión con {provider}. Vuelve a intentarlo o elige otra forma.',
    signedIn: 'Sesión iniciada',
  } satisfies Translation<SignInMessages>,
  { sameAsEnglish: ['providerApple', 'providerGoogle'] },
)
