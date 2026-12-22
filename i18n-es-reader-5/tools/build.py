#!/usr/bin/env python3
"""Builds ../findings.json and ../FINDINGS.md from the findings below.

Every `now` is taken from list.md, never typed here. The script stops when a
fragment is not in its text exactly once, a key and form comes twice, a
placeholder is lost or added, a proposal is over its budget, or a line of the
money table is no text of the list. check.py then compares findings.json with
the catalogs on disk.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
HOME = os.path.dirname(HERE)
sys.path.insert(0, HOME)
import rows  # noqa: E402

NB = '\u00a0'
S = 'i18n:'
R = rows.rows(os.path.join(HOME, 'list.md'))
ES, EN, BUD, ROOTS = {}, {}, {}, {}
for surface, key, en, es, budget in R:
    ES[(surface, key)] = es.replace('⍽', NB)
    EN[(surface, key)] = en.replace('⍽', NB)
    root = (surface, key.split('.', 1)[0])
    ROOTS.setdefault(root, []).append(key)
    if budget:
        # Printed on the first form of a message; the other forms share it.
        BUD.setdefault(root, int(budget))


def full(text):
    return ('full', text)


def rep(*pairs):
    return ('rep', pairs)


DEVICES = ('phone', 'iPad', 'tablet')


def devices(key, *changes):
    return [(f'{key}.{d}', c) for d, c in zip(DEVICES, changes)]


# (severity, why, [ (surface, [ (key.form, change) ], note, form shown) ])
F = []


def add(severity, why, *messages):
    F.append((severity, why, messages))
    return len(F)


# ── must ─────────────────────────────────────────────────────────────────
ACCOUNT = add(
    'must',
    'LEGAL, on the Delete account screen: `la` takes the last noun before it, `tu cuenta`, so the row says that deleting the '
    'account does not cancel the account. With the noun said, `La cobran`, which opens the line under it, has its noun too.',
    ('cloud-group', [('deleteLabel', full('Eliminar tu cuenta no cancela la suscripción'))], 'its slot wraps'))

TABLET = add(
    'must',
    'On a tablet `ella` takes `esta tableta`: everything made on the tablet would be deleted. The noun is said in all three, so '
    'that they stay one sentence.',
    ('karaoke-song-card', devices('deleteText', *[rep(('a partir de ella', 'a partir de la canción'))] * 3), '', 'tablet'))

REMOVE = add(
    'must',
    'One tap deletes the song and its sound, with no question. The glossary says `eliminar` for a song and keeps `Quitar` for '
    'what stays in the library; Storage, the Piano and the studio say `Eliminar`.',
    ('karaoke-room', devices('removeFrom', full('Eliminar de este teléfono'), full('Eliminar de este iPad'),
                             full('Eliminar de esta tableta')),
     'the notice whose button is `Quitar` keeps it: the sound is already gone there'))

LIVES = add(
    'must',
    'The song goes to our server and is saved here afterwards. `Se queda en este teléfono` is what the app says of a voice or a '
    'take that never leaves the phone, and "then" is lost.',
    ('karaoke-songs-cloud', devices(
        'importWithCloud',
        rep(('y la canción se queda en este teléfono', 'y después la canción se guarda en este teléfono')),
        rep(('y la canción se queda en este iPad', 'y después la canción se guarda en este iPad')),
        rep(('y la canción se queda en esta tableta', 'y después la canción se guarda en esta tableta'))), '', 'phone'))

STREAM = add(
    'must',
    '`Transmitir` is to send: the line promises that nothing is sent, and the next one sends the audio to our server. '
    '"Streamed" is music played from the internet.',
    ('karaoke-room-cloud', [('nothingStreamed', full('La app no reproduce música de internet ni la descarga por ti.'))]),
    ('karaoke-guide', [('nothingStreamed', full('Nada se reproduce desde internet ni se descarga.'))]))

FINDER = add(
    'must',
    'A bare verb is the order too (4.5): over the list of songs it tells the singer to search it, and it is Merc who listens for '
    'them. The other lines of the sheet name him.',
    ('karaoke-find', [('listeningFor', full('Merc busca entre estas'))]))

LEARNS = add(
    'must',
    'In a guide full of orders, `Aprende cada canción con notas` is one more: "learn each song with notes". It is Mercury Sing '
    'that learns and knows the songs (4.5: say who does it).',
    ('karaoke-guide', [('findsSong', rep((
        'Aprende cada canción con notas mientras Mercury Sing está abierto',
        'Mercury Sing aprende cada canción que tiene notas mientras está abierto')))]),
    ('karaoke-room-cloud', [('findsYourSong', rep((
        'Conoce cada canción que separas en el estudio, salvo que lo desactives en Ajustes. También aprende cada canción con '
        'notas mientras Mercury Sing está abierto',
        'Mercury Sing conoce cada canción que separas en el estudio, salvo que lo desactives en Ajustes, y también aprende cada '
        'canción que tiene notas mientras está abierto')))]))

STUDIO = add(
    'must',
    'Under `O elígela en el estudio` it is an order, "go back to the Karaoke room", and there is nothing to do: the studio closes '
    'by itself and the room opens with the song.',
    ('karaoke-guide', [('inTheStudioText', full('La canción se abre en la sala Karaoke para que la cantes.'))]))

NOUNS = add(
    'must',
    'A noun left out takes the last one before it (section 8). On this sheet, `¿Cuál es tu voz?`, that is the voice: the singer '
    'reads "another voice, to try a different one" and "back to the original voice". In `kept` it is the voice that was changed, '
    'in `noMelodyHere` the song that cannot be found. The noun is the key, or the melody.',
    ('key-shift', [('voiceFitsOwn', rep(('para probar una distinta', 'para probar una tonalidad distinta')))]),
    ('key-shift', [('voiceFits', rep(('para probar una distinta', 'para probar una tonalidad distinta')))]),
    ('key-shift', [('backToOriginal', full('Restablecer tonalidad'))], '`Volver a la tonalidad original` is 30'),
    ('key-shift', [('keptOwn', rep(('Mientras tanto la has cambiado', 'Mientras tanto has cambiado la tonalidad')))]),
    ('key-shift', [('kept', rep(('Mientras tanto la has cambiado', 'Mientras tanto has cambiado la tonalidad')))]),
    ('key-shift', [('noMelodyHere', full(
        'En este dispositivo no se puede encontrar la melodía de la canción, y «Buscar mi tonalidad» la necesita. Ajusta la '
        'tonalidad con − y +.'))]))

KEYS = add(
    'must',
    'Only a screen reader says it, and aloud `más o menos` is "more or less": "more or less to bring it closer or take it '
    'away". The two keys are not told.',
    ('guitar-3d', [('viewKeys', rep(('más o menos para acercarla o alejarla',
                                     'la tecla más para acercarla, la tecla menos para alejarla')))]))

LANES = add(
    'must',
    '`A tu ritmo` is "at your own pace", as four texts of the Ear Lab use it: the line promises an answer at your own pace. The '
    'lanes show whether you play in time, `a tiempo` in the glossary.',
    ('practice-view', [('lanes', full('Carriles de tono en directo que muestran si vas a tiempo'))]))

# ── should ───────────────────────────────────────────────────────────────
TERMS = add(
    'should',
    'MONEY. For a singer without an account it comes right after `… para tener 1 canción gratis al mes`: it is read, and heard, as '
    'the free song that renews until you cancel it. The English has the same gap; here `la` fills it with the wrong noun.',
    ('cloud-offer', [('terms', full(
        'La suscripción se renueva cada mes hasta que la canceles. Puedes cancelarla cuando quieras en Ajustes.'))],
     'two lines, as now'))

BACK = add(
    'should',
    'The songs of the month are used up and this one waits until there are more. `Tus próximas canciones` reads as the next '
    'ones that the singer will import.',
    ('karaoke-queue-cloud', [('waitingSongs', full('Esperando a que vuelvas a tener canciones'))]))

SOON = add(
    'should',
    'What is still to come takes the subjunctive after `en cuanto`, as in the other five messages of the app that have it '
    '(`en cuanto se autorice`). Now it is a rule about songs in general, not what happens to this one.',
    ('karaoke-queue-cloud', [('onItsWayText', rep(('Aparece entre tus canciones en cuanto se puede cantar',
                                                   'Aparecerá entre tus canciones en cuanto se pueda cantar')))]))

FULL = add(
    'should',
    '`Esperan` says how many are waiting, the English how many can.',
    ('karaoke-queue-cloud', [('queueFullText', rep(('Como máximo esperan 15 canciones a la vez',
                                                    'Pueden esperar hasta 15 canciones a la vez')))]))

MOMENT = add(
    'should',
    'Time ahead is `dentro de` (section 5: `dentro de 3 días`), and four other messages of the app already say `Vuelve a '
    'intentarlo dentro de un momento` (`karaoke-room`, `unreadable`).',
    ('cloud-group', [('manageFailed', rep(('en un momento', 'dentro de un momento')))]),
    ('cloud-offer', [('purchaseFailed', rep(('en un momento', 'dentro de un momento')))]),
    ('cloud-offer', [('songsComing', rep(('en un momento', 'dentro de un momento')))]),
    ('karaoke-songs-cloud', [('restoreFailed', rep(('en un momento', 'dentro de un momento')))]),
    ('karaoke-queue-cloud', [('busy', rep(('en un minuto', 'dentro de un minuto')))]))

FOLLOW = add(
    'should',
    'A subscription does not follow anybody in Spanish: `te siguen a un teléfono nuevo` is "follow you to a new phone" word for '
    'word. The promise stays the same: with an account you keep both.',
    ('cloud-offer', devices(
        'keepWithAccount',
        full('Guárdalas con una cuenta: así conservas la suscripción y las canciones si cambias de teléfono.'),
        full('Guárdalas con una cuenta: así conservas la suscripción y las canciones si cambias de iPad.'),
        full('Guárdalas con una cuenta: así conservas la suscripción y las canciones si cambias de tableta.')), '', 'phone'))

SIGNUP = add(
    'should',
    'It is a button, so an infinitive (4.5). The two conditions and the one song stay.',
    ('cloud-offer', [('freeAccount', full('Crear una cuenta y confirmar tu correo para tener 1 canción gratis al mes'))]))

HELD = add(
    'should',
    'The last noun before `traerla` is `otra cuenta`: it offers to bring the other account here. What moves is the '
    'subscription.',
    ('cloud-offer', [('heldElsewhere', rep(('para traerla aquí', 'para traer la suscripción aquí')))]))

LEFT = add(
    'should',
    '`Canciones para ella` reads as "songs for her". What is short is a song of the month to separate this one.',
    ('karaoke-import-cloud', [('noneLeft', full('No te quedan canciones para separarla'))]))

ALL = add(
    'should',
    'Of a deletion, say what goes: the group\'s own songs ("its songs"), and every one ("All songs").',
    ('karaoke-studio', [('deleteGroupAndSongs', full('Eliminar el grupo y sus canciones'))]),
    ('karaoke-studio', [('allDeleted', full('Se han eliminado todas las canciones'))]))

FIRST = add(
    'should',
    'The only `yo` of the app outside Merc\'s own lines, and nobody has been named: the room is speaking.',
    ('key-shift', [('finding', rep(('Primero busco', 'Primero se busca')))]))

BARE = add(
    'should',
    'The bare verb again (4.5): `Reproduce` and `Convierte` are orders as well. The heading over them, `Qué hace la sala '
    'Karaoke`, softens it.',
    ('karaoke-guide', [('playsExamples', rep(('Reproduce {examples}', 'La sala reproduce {examples}')))]),
    ('karaoke-room-cloud', [('turnsSong', rep(('Convierte {song}', 'La sala convierte {song}')))]))

LRC = add(
    'should',
    '`Sigue la canción` is also the order "follow the song", and it does not say what a .lrc has that a .txt has not: the times. '
    '`Letra sincronizada` is the room\'s own word for it.',
    ('add-lyrics', [('chooseFileHint', full('.lrc: letra sincronizada · .txt: solo la letra'))]))

LOADED = add(
    'should',
    '`Puntúa «Melody»` is an order too (4.5), and `Cargada: {song}. Se puntúa…` is 47 of 45 and 58 of 55. The name of the song '
    'stands there because it is loaded, so it can open the line.',
    ('midi-picker-status', [
        ('loaded.one', full('{song}: se puntúa «{track}» ({n} nota)')),
        ('loaded.many', full('{song}: se puntúa «{track}» ({n} notas)')),
        ('loaded.other', full('{song}: se puntúa «{track}» ({n} notas)'))]),
    ('midi-picker-status', [('loadedWithBacking', full('{song}: se puntúa «{track}» ({notes}) + {backing}'))]))

CHOICE = add(
    'should',
    'What was not saved is the choice of a track. `Pista no guardada` says that the music was lost.',
    ('midi-picker-status', [('trackNotSaved', full('No se ha guardado la elección de pista: {reason}'))]))

PICK = add(
    'should',
    'It stands on the button that opens the songs, while none is chosen: an infinitive (4.5), like the same button of the Sing '
    'room (`Elegir canción`) and its own name to a screen reader (`Elegir una canción`).',
    ('piano-room', [('pickSong', full('Elegir una canción'))]),
    ('midi-picker-status', [('selectSong', full('Elegir una canción…'))]))

QUOTES = add(
    'should',
    'A button that a sentence names stands in `« »`, as in every other sentence of the app that names one of its own.',
    ('karaoke-stage', [('musicStopped', rep(('Toca Reproducir', 'Toca «Reproducir»')))]))

MATCH = add(
    'should',
    '`La` has only `la sala Karaoke` before it: the room plays itself. The English names the match.',
    ('karaoke-guide', [('backToRoomText', full('La sala Karaoke reproduce la canción, lista para cantar.'))]))

# ── could ────────────────────────────────────────────────────────────────
ELSEWHERE = add(
    'could',
    'The line also stands under `1 canción en tus otros dispositivos`, where `suenan` and `las separaste` speak of several. '
    'The English has the same slip.',
    ('karaoke-studio', devices(
        'elsewhereText',
        *[rep((', así que solo suenan donde las separaste.', ': solo suena en el dispositivo donde se separó.'))] * 3), '', 'phone'))

LAST = add(
    'could',
    'Alone on its row, before `perfecto` or `fallo`, `Última` does not say of what, and there is room for it.',
    ('guitar-3d', [('last', full('Última nota'))]))

ORIGINAL = add(
    'could',
    'The last noun before `la original` is `la canción`: "the song plays in the original one".',
    ('karaoke-stage', [('keyUnavailable', rep(('suena en la original', 'suena en su tonalidad original')))]))

NUMBERS = {name: value for name, value in list(globals().items()) if name.isupper() and isinstance(value, int)}

# ── Money, the server, deletion: every line read, with a verdict ─────────
# exact    says what the English says
# effect   not word for word; what it promises is the same (the remark says how)
# wording  the facts are right, a finding changes the words
# no       it does not say what the English says, or can be read as something else
MONEY = [
    ('cloud-group', 'Cloud in Settings and on the Delete account screen', [
        ('deleteTitle', 'exact', ''),
        ('deleteLabel', 'no', 'reads "does not cancel the account": finding @ACCOUNT@'),
        ('deleteLine', 'exact', ''),
        ('manage', 'exact', ''),
        ('manageFailed', 'wording', 'finding @MOMENT@'),
        ('seePlan', 'exact', ''),
    ]),
    ('cloud-offer', 'the sheet that sells the subscription', [
        ('perMonth', 'exact', ''),
        ('carryOver', 'exact', ''),
        ('terms', 'wording', 'every condition is there; does not say what renews, nor does the English: finding @TERMS@'),
        ('freeAccount', 'wording', 'both conditions are there; a button: finding @SIGNUP@'),
        ('staysFree', 'exact', ''),
        ('roomRuns', 'exact', ''),
        ('roomWarmUp', 'exact', ''),
        ('roomOpens', 'exact', ''),
        ('pickDetail', 'exact', ''),
        ('split', 'effect', '"Our servers" is one server here, as in every Spanish line'),
        ('singDetail', 'exact', ''),
        ('askingPrice', 'exact', ''),
        ('priceFailed', 'exact', ''),
        ('notAvailable', 'exact', ''),
        ('subscribe', 'exact', ''),
        ('subscribing', 'exact', ''),
        ('waiting', 'exact', ''),
        ('stillWaiting', 'exact', ''),
        ('pending', 'exact', ''),
        ('purchaseFailed', 'wording', 'finding @MOMENT@'),
        ('heldElsewhere', 'wording', 'offers to bring "the other account" here: finding @HELD@'),
        ('restorePurchase', 'exact', 'the App Store\'s own words'),
        ('restoring', 'exact', ''),
        ('subscribed', 'exact', ''),
        ('songsHere', 'exact', ''),
        ('songsComing', 'wording', 'finding @MOMENT@'),
        ('songsLate', 'exact', ''),
        ('keepWithAccount', 'wording', 'the same promise: finding @FOLLOW@'),
    ]),
    ('karaoke-songs-cloud', 'the songs of the month, and the subscription\'s state', [
        ('perMonth', 'exact', ''),
        ('chipOfMonth', 'exact', ''),
        ('chip', 'exact', ''),
        ('chipFree', 'exact', ''),
        ('importWithCloud', 'no', 'the song "stays on this phone" while the server has it: finding @LIVES@'),
        ('importFiles', 'exact', ''),
        ('usesOfMonth', 'exact', ''),
        ('uses', 'exact', ''),
        ('leftAfter', 'exact', ''),
        ('collectOne', 'effect', '"within about a day" is "before a day passes": a little stricter, on the safe side'),
        ('collectMore', 'effect', 'the same'),
        ('rowOfMonth', 'exact', ''),
        ('rowOfMonthLeft', 'exact', ''),
        ('row', 'exact', ''),
        ('rowLeft', 'exact', ''),
        ('rowNone', 'exact', ''),
        ('usedUp', 'exact', ''),
        ('usedUpUntil', 'exact', ''),
        ('nextFree', 'exact', ''),
        ('confirmEmail', 'exact', ''),
        ('notSubscribed', 'exact', ''),
        ('subscribed', 'exact', ''),
        ('renews', 'exact', ''),
        ('restored', 'exact', ''),
        ('nothingToRestore', 'exact', ''),
        ('purchasesUnavailable', 'exact', ''),
        ('restoreFailed', 'wording', 'finding @MOMENT@'),
        ('carried', 'exact', ''),
    ]),
    ('free-taste-cloud', 'the free runs of Merc\'s rooms', [
        ('runs', 'exact', ''),
        ('runsLeft', 'exact', ''),
        ('runsUsed', 'exact', ''),
        ('warmUp', 'exact', ''),
        ('warmUpUsed', 'exact', ''),
    ]),
    ('karaoke-import-cloud', 'the question before a song is sent', [
        ('separateOne', 'exact', ''),
        ('separateMore', 'exact', ''),
        ('sends', 'exact', ''),
        ('keepOpenOne', 'exact', '`en pantalla` for "open": what the sending needs'),
        ('keepOpenMore', 'exact', ''),
        ('keepOpenMinutes', 'exact', ''),
        ('carriesOn', 'exact', ''),
        ('leftOut', 'exact', ''),
        ('noneLeft', 'wording', 'finding @LEFT@'),
        ('usedUp', 'exact', ''),
        ('stillPlay', 'effect', '"still play" is "you can go on singing them"'),
    ]),
    ('karaoke-queue-cloud', 'the queue: what was used, sent, kept', [
        ('emptyText', 'exact', '"Nothing was used" is `No se ha usado ninguna canción.` here and in the nine that follow'),
        ('notASongText', 'exact', ''),
        ('tooBigText', 'exact', ''),
        ('tooLongText', 'exact', ''),
        ('noRoomText', 'exact', ''),
        ('noRoomForCopyText', 'exact', ''),
        ('alreadyYoursText', 'exact', ''),
        ('notSent', 'exact', ''),
        ('onItsWayText', 'wording', 'the money sentence is exact, the other changes: finding @SOON@'),
        ('queueFullText', 'wording', 'the money sentence is exact, the other changes: finding @FULL@'),
        ('notSeparated', 'effect', '"It was given back" is `No se te descuenta`, the glossary\'s own row'),
        ('againUses', 'exact', ''),
        ('waitingSongs', 'wording', 'does not say that the songs of the month are used up: finding @BACK@'),
        ('waitingSubscribe', 'exact', ''),
        ('waitingTurn', 'exact', ''),
        ('waitingNetwork', 'exact', ''),
        ('sending', 'exact', ''),
        ('sendingAgain', 'exact', ''),
        ('sendingAgainClosed', 'exact', ''),
        ('keepOpen', 'exact', ''),
        ('busy', 'wording', 'finding @MOMENT@'),
        ('queued', 'exact', ''),
        ('separating', 'exact', ''),
        ('saving', 'exact', ''),
        ('expired', 'exact', ''),
        ('storageFull', 'exact', ''),
        ('notSaved', 'exact', ''),
        ('copyGone', 'exact', ''),
        ('subscribe', 'exact', ''),
        ('remove', 'exact', 'what goes is the row of the queue'),
    ]),
    ('karaoke-room-cloud', 'the guide\'s words on importing, and a song that is gone', [
        ('nothingStreamed', 'no', 'says that nothing is sent: finding @STREAM@'),
        ('youSupply', 'exact', ''),
        ('pickFromFilesText', 'effect', '"A sheet says what they use" is "before you start you see how many songs of the month '
                                        'they use"'),
        ('tapSeparateText', 'exact', ''),
        ('onServer', 'exact', ''),
        ('downloadAgain', 'effect', '"again" is left out for room; the line beside it says it'),
        ('importAgain', 'exact', ''),
    ]),
    ('karaoke-guide', 'the guide of a build without Cloud', [
        ('nothingStreamed', 'no', 'finding @STREAM@'),
        ('playOffline', 'exact', ''),
    ]),
    ('karaoke-room', 'the room and its songs', [
        ('removeFrom', 'no', 'it deletes the song, and says that it takes it off: finding @REMOVE@'),
        ('gone', 'exact', ''),
        ('remove', 'exact', 'the sound is already gone; what goes is the row'),
        ('lyricsStay', 'exact', ''),
        ('pickerCaption', 'exact', ''),
        ('examplesNote', 'exact', ''),
    ]),
    ('karaoke-song-card', 'a song\'s card in the studio', [
        ('deleteSong', 'exact', ''),
        ('deleteTitle', 'exact', ''),
        ('deleteText', 'no', 'exact on a phone and an iPad; on a tablet, everything made "from the tablet" goes: finding @TABLET@'),
        ('delete', 'exact', ''),
        ('deleteCard', 'exact', ''),
        ('notFullyDeleted', 'effect', '"after a reload" is "when you open the app again"'),
        ('leaveGroup', 'exact', ''),
        ('groupNotLeft', 'exact', ''),
        ('waiting', 'exact', ''),
    ]),
    ('karaoke-studio', 'the studio: all songs, and groups', [
        ('deleteAllTip', 'exact', ''),
        ('deleteAllTitle', 'exact', ''),
        ('deleteAllText', 'exact', ''),
        ('deleteAll', 'exact', ''),
        ('allDeleted', 'wording', 'loses "All": finding @ALL@'),
        ('deleteGroup', 'exact', ''),
        ('deleteGroupAndSongs', 'wording', 'loses "its": finding @ALL@'),
        ('deleteGroupTitle', 'exact', ''),
        ('emptyGroupGoes', 'exact', ''),
        ('groupSongsGo', 'exact', ''),
        ('cannotUndo', 'exact', ''),
        ('deletingGroup', 'exact', ''),
        ('groupNotDeleted', 'exact', ''),
        ('elsewhere', 'exact', ''),
        ('elsewhereText', 'wording', 'speaks of several where there is one: finding @ELSEWHERE@'),
    ]),
    ('karaoke-studio-cloud', 'the original of a song in work', [
        ('lookingText', 'exact', ''),
        ('kept', 'exact', ''),
        ('keptText', 'exact', ''),
        ('gone', 'exact', ''),
        ('goneText', 'exact', ''),
    ]),
    ('karaoke-playlists', 'playlists', [
        ('delete', 'exact', ''),
        ('deleteTitle', 'exact', ''),
        ('deleteText', 'exact', ''),
        ('remove', 'exact', ''),
    ]),
    ('karaoke-score', 'the recording of a take', [
        ('replayHeading', 'exact', ''),
        ('replayPreparing', 'exact', ''),
        ('replayReady', 'effect', '"until you keep it" is "until you decide so"'),
        ('replayKeeping', 'exact', ''),
        ('replayKept', 'exact', ''),
        ('replayNotKept', 'exact', ''),
        ('replayEmpty', 'exact', ''),
        ('takeKept', 'exact', ''),
    ]),
    ('karaoke-stage', 'a song whose files are gone', [
        ('stemsLost', 'exact', ''),
    ]),
    ('piano-room', 'the Piano', [
        ('songNotRemoved', 'exact', ''),
        ('backingNotSaved', 'exact', ''),
    ]),
    ('piano-project-import', 'the Piano\'s import', [
        ('invalid', 'exact', ''),
        ('noRoom', 'exact', ''),
        ('notSaved', 'exact', ''),
    ]),
    ('guitar-modes', 'the Guitar', [
        ('clearNotes', 'exact', ''),
    ]),
    ('guitar-tools', 'the riff recorder', [
        ('clear', 'exact', ''),
    ]),
    ('review-access-cloud', 'the store\'s reviewers', [
        ('granted', 'exact', ''),
        ('already', 'exact', ''),
        ('usedUp', 'exact', ''),
        ('notAvailable', 'exact', ''),
    ]),
    ('confirm-dialog', 'the question before a deletion', [
        ('delete', 'exact', ''),
        ('typePhrase', 'exact', ''),
    ]),
]

# ── Checks ───────────────────────────────────────────────────────────────
PLACE = re.compile(r'\{\w+\}')
problems, seen, objects, table = [], {}, [], []
for number, (severity, why, messages) in enumerate(F, 1):
    for index, message in enumerate(messages):
        surface = S + message[0]
        forms = message[1]
        note = message[2] if len(message) > 2 else ''
        shown = message[3] if len(message) > 3 else None
        cells = []
        for keyform, (kind, value) in forms:
            where = (surface, keyform)
            if where not in ES:
                problems.append(f'{number}: no such text {where}')
                continue
            now = ES[where]
            if kind == 'full':
                new = value.replace('⍽', NB)
            else:
                new = now
                for old, fresh in value:
                    old, fresh = old.replace('⍽', NB), fresh.replace('⍽', NB)
                    if new.count(old) != 1:
                        problems.append(f'{number}: {where} has {new.count(old)} times {old!r}')
                    new = new.replace(old, fresh)
            if new == now:
                problems.append(f'{number}: {where} does not change')
            if where in seen:
                problems.append(f'{number}: {where} comes twice, also in {seen[where]}')
            seen[where] = number
            if sorted(PLACE.findall(now)) != sorted(PLACE.findall(new)):
                problems.append(f'{number}: {where} placeholders {PLACE.findall(now)} -> {PLACE.findall(new)}')
            key, _, form = keyform.partition('.')
            budget = BUD.get((surface, key))
            if budget is not None and len(new) > budget:
                problems.append(f'{number}: {where} is {len(new)} of {budget}: {new}')
            if re.search(r'[–—"“”\'⍽]|\.\.\.|  ', new):
                problems.append(f'{number}: {where} punctuation: {new}')
            if re.search(r'(?<!' + NB + r')%', new):
                problems.append(f'{number}: {where} percent without its no-break space: {new}')
            if now.endswith('.') != new.endswith('.') or now.endswith('…') != new.endswith('…'):
                problems.append(f'{number}: {where} ends another way: {new}')
            objects.append({'surface': surface, 'key': key, 'form': form, 'now': now, 'new': new, 'severity': severity})
            cells.append((key, form, EN[where], now, new, budget, kind, value))
        # Every form of a message that changes, or the reason why not.
        given = {k for k, _ in forms}
        for keyform in ROOTS[(surface, forms[0][0].split('.', 1)[0])]:
            if keyform not in given:
                problems.append(f'{number}: {surface} {keyform} is a form that does not change')
        table.append((number, len(messages), index, severity, surface, cells, note, shown, why))

order = {'must': 0, 'should': 1, 'could': 2}
if [order[f[0]] for f in F] != sorted(order[f[0]] for f in F):
    problems.append('severities out of order')

KINDS = {'exact': 'exact', 'effect': 'exact in effect', 'wording': 'right, badly put', 'no': '**not exact**'}
money_seen = set()
for surface, _, lines_ in MONEY:
    for key, kind, remark in lines_:
        root = (S + surface, key)
        if root not in ROOTS:
            problems.append(f'money: no such text {root}')
            continue
        if root in money_seen:
            problems.append(f'money: twice {root}')
        money_seen.add(root)
        numbers = {n for (s_, k_), n in seen.items() if s_ == root[0] and k_.split('.', 1)[0] == key}
        told = {NUMBERS[m] for m in re.findall(r'@(\w+)@', remark)}
        if numbers != told:
            problems.append(f'money: {root} has findings {numbers}, the verdict names {told}')
        if (kind in ('wording', 'no')) != bool(numbers):
            problems.append(f'money: {root} is {kind} with findings {numbers}')
if problems:
    print('\n'.join(problems))
    sys.exit(1)

with open(os.path.join(HOME, 'findings.json'), 'w', encoding='utf-8') as out:
    json.dump(objects, out, ensure_ascii=False, indent=2)
    out.write('\n')


# ── The table ────────────────────────────────────────────────────────────
def show(text):
    return text.replace(NB, '⍽').replace('|', '\\|')


def clip(text, part, before=28, after=28):
    """A long text around the fragment that changes."""
    at = text.index(part)
    start, end = max(0, at - before), min(len(text), at + len(part) + after)
    while start > 0 and text[start - 1] != ' ':
        start -= 1
    while end < len(text) and text[end] != ' ':
        end += 1
    return ('… ' if start > 0 else '') + text[start:end].strip() + (' …' if end < len(text) else '')


LONG = 110
# The English of the long texts, by hand: the sentence that the change is in.
ENGLISH = {
    ('karaoke-songs-cloud', 'importWithCloud'): '… Our server separates the voice from the music, and the song then lives on this phone. …',
    ('karaoke-guide', 'findsSong'): '… It learns each song with notes while Mercury Sing is open in the Karaoke room.',
    ('karaoke-room-cloud', 'findsYourSong'): '… It knows each song you separate in the studio, unless you turn that off in Settings. It also learns each song with notes while Mercury Sing is open in the Karaoke room.',
    ('karaoke-guide', 'playsExamples'): 'It plays {examples} as karaoke tracks: each one has its vocals and its backing as separate stems, …',
    ('karaoke-room-cloud', 'turnsSong'): 'It turns {song} into a karaoke track: the vocals and the backing are split into separate stems, …',
}
for (surface, key), text in ENGLISH.items():
    whole = EN[(S + surface, ROOTS[(S + surface, key)][0])]
    for part in text.split('…'):
        if part.strip() and part.strip() not in whole:
            sys.exit(f'the English of {surface}/{key} is not in the list: {part}')


def merged(pairs):
    """Forms that say the same, on one line: [("one", text), …]."""
    out = []
    for form, text in pairs:
        for entry in out:
            if entry[1] == text:
                entry[0].append(form)
                break
        else:
            out.append([[form], text])
    if len(out) == 1:
        return out[0][1]
    return '<br>'.join(', '.join(f'`{f}`' for f in forms) + ': ' + text for forms, text in out)


def bold(cell):
    if '<br>' not in cell:
        return f'**{cell}**'
    return '<br>'.join(
        re.sub(r'^((?:`[^`]+`(?:, )?)+: )?(.*)$', lambda m: (m.group(1) or '') + '**' + m.group(2) + '**', part)
        for part in cell.split('<br>'))


lines = []
for number, count, index, severity, surface, cells, note, shown, why in table:
    label = str(number) + (chr(ord('a') + index) if count > 1 else '')
    key = cells[0][0]
    forms = [c[1] for c in cells if c[1]]
    where = f'`{surface}`<br>`{key}`' + ((': ' + ', '.join(f'`{f}`' for f in forms)) if forms else '')
    view = [c for c in cells if c[1] == shown] if shown else cells
    english = ENGLISH.get((surface[5:], key))
    if english is None:
        # A Spanish form that English has not: the English `other` stands for it.
        english = merged([(c[1], show(c[2])) for c in view if c[2]])
    long = len(view[0][3]) > LONG and view[0][6] == 'rep'
    if long:
        _, _, _, now, new, budget, _, pairs = view[0]
        now_cell = '<br>'.join(show(clip(now, old.replace('⍽', NB))) for old, _ in pairs)
        new_cell = '<br>'.join(show(clip(new, fresh.replace('⍽', NB))) for _, fresh in pairs)
    else:
        now_cell = merged([(c[1], show(c[3])) for c in view])
        new_cell = merged([(c[1], show(c[4])) for c in view])
    lengths = []
    for c in cells:
        size = f'{len(c[4])} of {c[5]}' if c[5] is not None else f'{len(c[4])}{" in all" if long else ""}, no budget'
        if size not in lengths:
            lengths.append(size)
    new_cell = bold(new_cell)
    if len(lengths) > 1 and all(x.endswith(', no budget') for x in lengths):
        lengths = [x.removesuffix(', no budget') for x in lengths[:-1]] + lengths[-1:]
    if shown:
        note = (f'this is `{shown}`; the same change in the other two' + (f'; {note}' if note else ''))
    new_cell += '<br>(' + ' / '.join(lengths) + (f'; {note}' if note else '') + ')'
    reason = why if index == 0 else 'as above'
    lines.append(f'| {label} | {severity} | {where} | {english} | {now_cell} | {new_cell} | {reason} |')

# ── The money table ──────────────────────────────────────────────────────
PREFER = ('phone', 'other', 'more', 'store', 'halfMinute')


def one_form(texts, root):
    keys = ROOTS[root]
    if len(keys) == 1:
        return keys[0], ''
    for form in PREFER:
        if f'{root[1]}.{form}' in keys:
            return f'{root[1]}.{form}', form
    sys.exit(f'no form to show of {root}')


def fill(text):
    return re.sub(r'@(\w+)@', lambda m: str(NUMBERS[m.group(1)]), text)


money, counts, money_texts = [], {k: 0 for k in KINDS}, 0
for surface, what, lines_ in MONEY:
    money.append(f'\n**`{S}{surface}`**, {what}\n')
    money.append('| Key | English | Spanish on disk | Verdict |')
    money.append('| --- | --- | --- | --- |')
    for key, kind, remark in lines_:
        root = (S + surface, key)
        at, form = one_form(ES, root)
        counts[kind] += 1
        money_texts += len(ROOTS[root])
        verdict = KINDS[kind] + (': ' + fill(remark) if remark else '')
        name = f'`{key}`' + (f' (`{form}`, 1 of {len(ROOTS[root])})' if form else '')
        money.append(f'| {name} | {show(EN[(S + surface, at)])} | {show(ES[(S + surface, at)])} | {verdict} |')
money_total = sum(counts.values())

tally, per = {}, {}
for severity, _, _ in F:
    tally[severity] = tally.get(severity, 0) + 1
for o in objects:
    per[o['severity']] = per.get(o['severity'], 0) + 1

surfaces = []
for surface, *_rest in R:
    if surface not in surfaces:
        surfaces.append(surface)
touched = [s for s in surfaces if any(o['surface'] == s for o in objects)]
clean = [s for s in surfaces if s not in touched]
texts = {s: sum(1 for r in R if r[0] == s) for s in surfaces}

NUMBERS.update({'MONEYLINES': money_total, 'EXACT': counts['exact'], 'EFFECT': counts['effect'], 'WORDING': counts['wording'],
                'NOT': counts['no'], 'FINDINGS': len(F), 'MUST': tally['must'], 'SHOULD': tally['should'], 'COULD': tally['could'],
                'CHANGED': len(objects), 'MUSTTEXTS': per['must'], 'SHOULDTEXTS': per['should'], 'COULDTEXTS': per['could'],
                'TOTAL': f'{len(R):,}', 'SURFACES': len(surfaces), 'TOUCHED': len(touched), 'CLEAN': len(clean)})

read = f"""
- **With a finding ({len(touched)}):** {', '.join(f'`{s[5:]}` ({texts[s]})' for s in touched)}.
- **Nothing to change ({len(clean)}):** {', '.join(f'`{s[5:]}` ({texts[s]})' for s in clean)}.
"""

page = open(os.path.join(HERE, 'page.md'), encoding='utf-8').read()
page = fill(page)
for name, block in (('TABLE', '\n'.join(lines)), ('MONEY', '\n'.join(money).strip()), ('SURFACES', read.strip())):
    if page.count(f'<!-- {name} -->') != 1:
        sys.exit(f'page.md has no place for {name}')
    page = page.replace(f'<!-- {name} -->', block)
with open(os.path.join(HOME, 'FINDINGS.md'), 'w', encoding='utf-8') as f:
    f.write(page)

print(len(F), tally, len(objects), per)
print(len(surfaces), len(touched), len(clean), sum(texts.values()))
print('money lines', money_total, counts, 'texts', money_texts)
for o in objects:
    k = (o['surface'], o['key'])
    print(f"{o['severity']:6} {len(o['now']):4} -> {len(o['new']):4} of {BUD.get(k, '-')}  {o['surface'][5:]}/{o['key']}{'.' + o['form'] if o['form'] else ''}")
