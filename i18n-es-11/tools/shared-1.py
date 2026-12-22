"""shared-1.py <worktree>: the Spanish of shared part 1 (the server's answers, the account's errors, the ticks under a new
password, the "..." beside a singer) and of the notice on the practice left on a device."""
import sys, os
sys.path.insert(0, '/tmp/claude-0/s/005646870485/scratchpad/i18n-es-4/tools')
wc = __import__('write-catalog'); W = wc.write_catalog
L = sys.argv[1] + '/src/lib/'
M = sys.argv[1] + '/src/components/moderation/'
A = sys.argv[1] + '/src/components/account/'
for d in (L, M, A): os.makedirs(d, exist_ok=True)

W(L + 'server-answers.messages.es.ts',
  "The server's answers",
  ['',
   'The English is the server\'s own, some of it computer talk ("Unauthorized").',
   'Each line says what it means to the singer, in the words of the screens it',
   'stands on: the sign-in sheet, the password page, Account.'],
  'ServerAnswersMessages', 'server-answers', 'i18n:server-answers', '''\
  // ── Too often ──
  too_many_requests: @@Demasiadas solicitudes. Vuelve a intentarlo dentro de {n} segundo.|Demasiadas solicitudes. Vuelve a intentarlo dentro de {n} de segundos.|Demasiadas solicitudes. Vuelve a intentarlo dentro de {n} segundos.@@,
  too_many_attempts: @@Demasiados intentos. Vuelve a intentarlo dentro de {n} segundo.|Demasiados intentos. Vuelve a intentarlo dentro de {n} de segundos.|Demasiados intentos. Vuelve a intentarlo dentro de {n} segundos.@@,

  // ── Signing in ──
  credentials_invalid: 'El correo o la contraseña no son correctos',
  email_invalid: 'Escribe un correo electrónico válido',
  email_reserved: 'Esa dirección de correo está reservada',
  email_code_invalid: 'Ese código no es válido o ha caducado',
  captcha_failed:
    'No se ha podido completar el CAPTCHA. Vuelve a intentarlo.',
  two_factor_unavailable:
    'La verificación en dos pasos no está disponible ahora mismo',
  two_factor_expired:
    'Ese inicio de sesión ha caducado. Escribe otra vez tu contraseña.',
  two_factor_code_invalid:
    'Ese código no coincide. Compruébalo en la app y vuelve a intentarlo.',
  account_suspended: 'Esta cuenta está suspendida.',
  test_account_inactive: select({
    expired: 'La cuenta de prueba ha caducado',
    revoked: 'La cuenta de prueba se ha anulado',
  }),

  // ── The account signed in ──
  signed_out: 'Tu sesión ha caducado. Vuelve a iniciar sesión.',
  account_missing: 'Esa cuenta ya no existe',
  email_missing: 'Esta cuenta no tiene correo electrónico',
  email_unavailable: 'Ahora mismo no se pueden enviar correos',

  // ── Deleting it ──
  deletion_held_for_refund:
    'El reembolso de un paquete de créditos cancelado sigue en curso. Podrás eliminar tu cuenta cuando se complete.',
  deletion_held_for_mail:
    'Aún no ha salido el correo que confirma la cancelación de un paquete de créditos. Podrás eliminar tu cuenta después.',
  deletion_unavailable: 'Ahora mismo no se puede eliminar la cuenta',
''')

W(L + 'account-errors.messages.es.ts',
  "The account's errors",
  ['',
   'Our servers are Mercury Pitch here, as on the sheets that say it does not',
   'answer. The number in brackets is the server\'s: a singer can name it to us.'],
  'AccountErrorsMessages', 'account-errors', 'i18n:account-errors', '''\
  // ── Our servers did not answer ──
  noAnswer:
    'Mercury Pitch no responde. Comprueba la conexión y vuelve a intentarlo.',
  unreachable:
    'Desde esta red no se llega a Mercury Pitch. Lo que grabas se guarda en este dispositivo, pero tu racha no se actualiza.',

  // ── The session on this device ──
  suspended:
    'Esta cuenta está suspendida. Si crees que es un error, escríbenos.',
  sessionEnded:
    'Tu sesión ha caducado. Vuelve a iniciarla para ver todo lo que guarda tu cuenta.',
  notSignedIn: 'No has iniciado sesión',

  // ── Signing in ──
  signInFailed: 'No se ha podido iniciar sesión ({status})',
  codeNotSent: 'No se ha podido enviar el código',
  codeNotValid: 'Ese código no es válido',
  codeNotMatched: 'Ese código no coincide',

  // ── The address and the password ──
  resendFailed: 'No se ha podido reenviar el correo ({status})',
  resetNotSent: 'No se ha podido enviar el enlace ({status})',
  resetFailed: 'No se ha podido restablecer la contraseña ({status})',

  // ── The account's settings ──
  nameNotAllowed:
    'Ese nombre lleva una palabra que no permitimos. Prueba con otro.',
  deviceNotSignedOut: 'No se ha podido cerrar la sesión en ese dispositivo',
  newsNotOn: 'No se han podido activar las novedades por correo',
  newsNotOff: 'No se han podido desactivar las novedades por correo',
  deleteFailed: 'No se ha podido eliminar la cuenta ({status})',
''')

W(L + 'password-rules.messages.es.ts',
  "The rules for a new password",
  ['',
   'The words of the page\'s own hint (`passwordHint`,',
   'reset-password.messages.es.ts).'],
  'PasswordRulesMessages', 'password-rules', 'i18n:password-rules', '''\
  length: '{min}+ caracteres',
  letter: 'una letra',
  number: 'un número',
''')

W(M + 'singer-more.messages.es.ts',
  'The "..." beside a singer',
  [],
  'SingerMoreMessages', 'singer-more', 'i18n:singer-more', '''\
  moreAbout: 'Más sobre {name}',
''')

W(A + 'local-progress.messages.es.ts',
  "The practice left on the device",
  ['',
   'What was counted stands after a colon, so no article or verb has to agree',
   'with it: both forms of `stayed` are one text.'],
  'LocalProgressMessages', 'local-progress', 'i18n:local-progress', '''\
  title: 'Tu práctica anterior se ha quedado aquí',
  stayed: select({
    one: 'Esta cuenta se creó en otro dispositivo, así que empieza con su propio historial. Lo que practicaste aquí sigue en este dispositivo y a la vista: {progress}.',
    more: 'Esta cuenta se creó en otro dispositivo, así que empieza con su propio historial. Lo que practicaste aquí sigue en este dispositivo y a la vista: {progress}.',
  }),
  sessions: @@{n} sesión de práctica|{n} de sesiones de práctica|{n} sesiones de práctica@@,
  days: @@{n} día de El ascenso|{n} de días de El ascenso|{n} días de El ascenso@@,
  both: '{sessions} y {days}',
  nothing: 'tu práctica hasta ahora',
  record:
    'Lo que empieza vacío es el registro de la cuenta: tu racha, tus insignias, tus logros y tu calendario de práctica se guardaron aquí antes de iniciar sesión.',
  nothingDeleted:
    'No se ha eliminado nada. Cierra sesión y todo vuelve, tal como estaba.',
  byHand:
    'Pasar tu práctica a la cuenta es algo que aún hacemos a mano. Escríbenos y nos ocupamos.',
  ok: 'Entendido',
  ask: 'Escribir a Mercury Pitch',
''')
