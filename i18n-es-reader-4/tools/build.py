#!/usr/bin/env python3
"""Builds ../findings.json and ../FINDINGS.md from the findings below.

Every `now` is taken from list.md, never typed here. The script stops when a
fragment is not in its text exactly once, a key and form comes twice, a
placeholder is lost or added, or a proposal is over its budget.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
HOME = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from q import MINE  # noqa: E402

NB = '\u00a0'
R = MINE
S = 'i18n:'
ES, EN, BUD, ROOTS = {}, {}, {}, {}
for line, surface, key, en, es, budget in R:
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


# (severity, why, [ (surface, [ (key.form, change) ], note) ])
F = []


def add(severity, why, *messages):
    F.append((severity, why, messages))
    return len(F)


# ── must ─────────────────────────────────────────────────────────────────
CONSENT = add(
    'must',
    'The singer agrees here to a public name, so it has to be exact: `cuando se cierra` takes the podium for its subject and '
    'loses "after it closes" (how long the name stays), and Account has no `clasificaciones públicas` to turn off, only the '
    'switch `Mostrar mi nombre en público`, which the button under this text and `notRanked` call by its name.',
    ('legend-room', [
        ('consentBody', rep(('cuando se cierra. Puedes volver a desactivar las clasificaciones públicas',
                             'una vez cerrada. Puedes desactivar «Mostrar mi nombre en público»'))),
    ], 'shorter than now, on a sheet that is full'))

COVER = add(
    'must',
    'It tells the singer that the account holds nothing; the English says only that nothing is available, and the line also '
    'stands when the account\'s activity could not be read and for a singer with no account.',
    ('progress-record', [
        ('pathsCover.none', full('En estas 13 semanas no aparece ninguna práctica puntuada, y no hay disponible ninguna acción registrada de la cuenta.')),
    ]))

add('must',
    'When the history cannot be read, every portrait says that there is no history, while the panel over the map says '
    '`Historial no disponible`.',
    ('constellation', [
        ('state.error', full('No disponible')),
    ], '`Historial no disponible` is 23'))

add('must',
    '`Aún cuentan un poco más` reads as "are still worth a bit more", just when the singer decides whether to try once more.',
    ('legend-room', [
        ('takesStillCount', full('Se está cerrando: los intentos aún cuentan, pero por poco tiempo')),
    ]))

DELIVERY = add(
    'must',
    '`Abre` and `guarda` are the same words as the orders (glossary 4.5), right above the button `Crear y compartir`; it is the '
    'app that opens the menu or saves the file.',
    ('progress-share', [
        ('delivery', full('Se abre el menú para compartir si está disponible; si no, se guarda un PNG.')),
    ]))

WEEKLY = add(
    'must',
    'The row on Legend: never called `semanal`. One Legend runs for one to eight weeks, so nothing starts again each week, and '
    'the Progress page calls this same kind of run `Intento en Legend`.',
    ('run-kinds', [
        ('pill.weekly', full('Legend')),
    ]),
    ('run-kinds', [
        ('blurb.weekly', full('Canta en Legend la misma melodía que todo el mundo. Hay clasificación, y empieza de cero cuando cambia la melodía.')),
    ], 'the English says "week" too: see "Seen on the way"'))

UNA = add(
    'must',
    'The row on Legend: bare, never with an article (`Legend completada`, `Haz 5 intentos en Legend`).',
    ('badges', [
        ('First Voice: line', full('Primer puesto en la clasificación de Legend')),
    ]),
    ('badges', [
        ('Second Voice: line', full('Segundo puesto en la clasificación de Legend')),
    ]),
    ('badges', [
        ('Third Voice: line', full('Tercer puesto en la clasificación de Legend')),
    ]),
    ('badges', [
        ('First Voice: how', full('Queda en el primer puesto cuando se cierre la clasificación de Legend')),
    ]),
    ('badges', [
        ('Second Voice: how', full('Queda en el segundo puesto cuando se cierre la clasificación de Legend')),
    ]),
    ('badges', [
        ('Third Voice: how', full('Queda en el tercer puesto cuando se cierre la clasificación de Legend')),
    ]))

add('must',
    'Two rows: what a Legend asks for is `te pide`, never `objetivo` alone, and a percent in a sentence takes its article; the '
    'lines beside these already say `Legend te pide un 80 %`.',
    ('legend-result', [
        ('line.completed', full('{score}⍽% en «{title}» (Legend te pedía un {target}⍽%). Ese intento ya está en la clasificación.')),
    ], '`beat-founder` and `attempted` stay'),
    ('legend-room', [
        ('beatFounder', full('Has superado a Founder: tu mejor marca es un {best}⍽%')),
    ]))

add('must',
    '`Toma` is the Sing room\'s word (one go at a Legend is an `intento`), and `esa toma` points at one that the sentence has '
    'not named.',
    ('progress-record', [
        ('momentReason.challenge-traced', full('Es el último reto o intento en Legend registrado, con su línea de tono guardada.')),
    ], 'the other reasons stay, but for finding GROWTH'))

ENDS = add(
    'must',
    'The row on time ahead gives `dentro de 3 días`, as the Leagues screen counts down (`El próximo corte es dentro de…`); '
    '`acaba` is the app\'s word for what ends by itself (`La nota acaba si respiras`), where `Termina` is its order '
    '(`Termina tu primer reto`).',
    ('legend-card', [
        ('endsIn', full('Acaba dentro de {time}')),
    ], 'at its longest, `dentro de menos de una hora`, 224 px: the More sheet\'s row has 230 on a 360 px phone, where '
       '`Termina` would make it 234 and lose its end'))

add('must',
    'The row on Karaoke: the capital is the room\'s, and what one sings is `karaoke`, as in `Canta 10 canciones de karaoke` and '
    '`Puntuación de karaoke`; these four are the only texts of the app that write the activity with a capital.',
    ('progress-record', [
        ('pathAct.song_completed', full('Interpretaciones de karaoke')),
        ('pathAct.karaoke_scored', full('Rondas de karaoke puntuadas')),
    ], 'the other five stay'),
    ('progress-record', [
        ('pathLastAct.song_completed', full('Lo último que consta en tu cuenta: interpretaciones de karaoke.')),
        ('pathLastAct.karaoke_scored', full('Lo último que consta en tu cuenta: rondas de karaoke puntuadas.')),
    ], 'the other five stay'))

add('must',
    'The row on song gives `canción` and avoids `tema`; alone on a tile, `Lista de temas` is also a syllabus.',
    ('achievements', [
        ('Set List', full('Lista de canciones')),
    ]))

# ── should ───────────────────────────────────────────────────────────────
WEEK = add(
    'should',
    'They stand in the sheet of a week already past (`Del 25 may al 31 may`), and a screen reader says the first at every quiet '
    'bar: there `esta semana` is the current one. The pin of the same card already says `Hito conseguido esa semana`.',
    ('progress-record', [
        ('weekQuiet', full('No hay ninguna práctica puntuada registrada en esa semana.')),
    ]),
    ('progress-record', [
        ('weekNotLoaded', full('No aparece ninguna ronda puntuada de esa semana en el historial cargado.')),
    ]),
    ('progress-page', [
        ('weekRead', full('Los datos de esa semana solo salen del historial cargado.')),
    ], '`solo` before its verb, as section 8 asks'),
    ('progress-page', [
        ('weekKindsList', full('Tipos de ronda de esa semana')),
    ]))

EARLIER = add(
    'should',
    'Beside a large `63%` it reads as an old score; it is the way of scoring that is old, and the line under it goes on to '
    'speak of `La última puntuación`.',
    ('progress-record', [
        ('threadEarlier', full('{name} (sistema de puntuación anterior)')),
    ]))

add('should',
    'After `Historial de la cuenta ·`, `Lista para…` is first read as the noun, a list; its opposite on the same row says `no '
    'permite una comparación justa`.',
    ('progress-record', [
        ('runReady', full('Permite una comparación justa')),
    ]))

ACTS = add(
    'should',
    'Word for word from the English: an action is not a total, and it does not show a minimum. This is the card\'s heading, in '
    'its largest letters.',
    ('progress-record', [
        ('pathsCover.acts', full('De las acciones de la cuenta se muestra el total registrado; en estas 13 semanas no aparece ningún camino puntuado.')),
        ('pathsCover.acts-loaded', full('De las acciones de la cuenta se muestra el mínimo hallado en el historial cargado; en estas 13 semanas no aparece ningún camino puntuado.')),
        ('pathsCover.both', full('Los caminos de práctica puntuada abarcan 13 semanas; de las acciones de la cuenta se muestra el total registrado.')),
        ('pathsCover.both-loaded', full('Los caminos de práctica puntuada abarcan 13 semanas; de las acciones de la cuenta se muestra el mínimo hallado en el historial cargado.')),
    ], f'`runs` stays; `none` is finding {COVER}'))

add('should',
    'What a screen reader says of the card comes out as `Bronce nivel de la insignia` or `30 racha más larga registrada`: in '
    'Spanish the value cannot stand before its noun like that. The sheet under the card lists the words first, too.',
    ('progress-card', [
        ('figure', full('{label}: {value}')),
    ]))

QUOTES = add(
    'should',
    'The names are whole phrases, so the sentence runs into them: `Has conseguido A toda velocidad`, `Ya van dos días ya forma '
    'parte de tu registro`.',
    ('progress-moment', [
        ('unlocked', full('Has conseguido «{name}»')),
    ]),
    ('progress-record', [
        ('momentMilestone', full('«{name}» ya forma parte de tu registro.')),
    ]))

VIEW = add(
    'should',
    '`A la vista` is said of what is about to come (`vacaciones a la vista`); the line counts the active weeks among the '
    'thirteen drawn over it.',
    ('progress-record', [
        ('rhythmWeeks.one', full('{n} semana activa de las últimas 13.')),
        ('rhythmWeeks.other', full('{n} semanas activas de las últimas 13.')),
        ('rhythmWeeks.many', full('{n} de semanas activas de las últimas 13.')),
    ]))

DAYS = add(
    'should',
    '`En esta vista` is the English "view", and does not say which days are counted: those of the 13 weeks, as the lines around '
    'it do (`pathsCover`, `historyCount`: `en estas 13 semanas`).',
    ('progress-record', [
        ('pathDays.one', full('{n} día activo en estas 13 semanas')),
        ('pathDays.other', full('{n} días activos en estas 13 semanas')),
        ('pathDays.many', full('{n} de días activos en estas 13 semanas')),
    ]))

add('should',
    '`Sube la parte alta de cada liga` says that the top part itself rises; once signed in, the same screen says it with '
    '`Suben un peldaño los 10 primeros puestos`, the glossary\'s words.',
    ('leagues', [
        ('inviteBody', rep(('sube la parte alta de cada liga', 'los primeros puestos de cada liga suben un peldaño'))),
    ]))

add('should',
    '`Siguen en tu camino` is also "are still in your way", and nobody says `son aquí un misterio`; the line over the title '
    'calls the path `recorrido`.',
    ('constellation', [
        ('lede', rep(('siguen en tu camino. Las demás son aquí un misterio', 'se quedan en tu recorrido. Aquí, las demás siguen siendo un misterio'))),
    ]))

add('should',
    '`Espera por eso` and `está en el número` are the English word for word, and `solo` goes before its verb (section 8).',
    ('what-counts', [
        ('trendText', rep(('se dibuja solo con las rondas', 'solo se dibuja con las rondas'),
                          ('nunca espera por eso: si la ronda se ha hecho, está en el número', 'no depende de eso: si has hecho la ronda, está contada'))),
    ]))

add('should',
    '`Llevar` needs a place to take a thing to, and in this order freedom may be what carried the voice; `cantar a la libertad` '
    'is what one says in Spain.',
    ('legend-epithets', [
        ('epithet.paul-robeson', full('La voz que cantó a la libertad')),
    ]))

# ── could ────────────────────────────────────────────────────────────────
add('could',
    '`Pts` is a plural: where one measure of a voice moved by a single point beside a larger change, the card to share reads `+1 '
    'pts`. The row says "as in English", and the English has `pt` for one.',
    ('progress-share', [
        ('points.one', full('{n}⍽pt')),
    ], '`other` and `many` stay'))

ONE = add(
    'could',
    'With one place the lines open like an order (4.5), and `Sube a Skyvox 1 puesto` reads as climbing one place. Nobody sees '
    'them yet: today\'s rungs move 10 or 15.',
    ('leagues', [
        ('topMove.one', full('{n} puesto sube un peldaño: el primero con puntos.')),
    ], '`other` and `many` stay, here and below'),
    ('leagues', [
        ('topMoveTo.one', full('{n} puesto sube a {rung}: el primero con puntos.')),
    ]),
    ('leagues', [
        ('bottomDrop.one', full('{n} puesto baja un peldaño: el último.')),
    ]),
    ('leagues', [
        ('bottomDropTo.one', full('{n} puesto baja a {rung}: el último.')),
    ]))

add('could',
    '`Última precisión` alone is "the last precision"; over them on the same card stands `Último rango medido`.',
    ('progress-record', [
        ('latestAccuracy', full('Última precisión medida')),
    ]),
    ('progress-record', [
        ('latestSteadiness', full('Última estabilidad medida')),
    ]))

add('could',
    'Now it can be read as measured "beside your practice history"; two commas put the phrase with `poner`.',
    ('progress-record', [
        ('voiceNoneText', full('Una lectura guardada de Voice Mirror puede poner, junto a tu historial de práctica, el rango, la precisión y la estabilidad que ha medido.')),
    ]))

GROWTH = add(
    'could',
    '`Comparten campos medidos` and `supera el umbral` are the database\'s words, in the line that tells the singer why this '
    'moment is on top.',
    ('progress-record', [
        ('momentReason.voiceprint-growth', full('La primera huella vocal guardada y la última se pueden comparar, y al menos una medida ha cambiado lo suficiente para mostrarse.')),
    ]))

add('could',
    '`Con el tiempo` is "eventually"; the English says that runs far apart in time can be compared.',
    ('run-kinds', [
        ('blurb.exercise', rep(('entre sí con el tiempo', 'entre sí a lo largo del tiempo'))),
    ]))

add('could',
    '`Práctica de bronce` reads together; the glossary\'s phrase is `insignia de bronce`.',
    ('badges', [
        ('All Star: line', full('Todas las insignias de bronce de práctica, conseguidas')),
    ]),
    ('badges', [
        ('All Star: how', full('Consigue todas las insignias de bronce de práctica')),
    ]))

add('could',
    '`Las prácticas` are a student\'s placements; the tag over this line says `Práctica`, and the note at the door `la práctica '
    'nunca se registra`.',
    ('legend-room', [
        ('practiceStays', full('La práctica no entra en la clasificación.')),
    ]))

add('could',
    'On a map that runs `De grave a agudo`, `los tipos de voz de abajo` are also the low voices.',
    ('constellation', [
        ('rangeNone', rep(('Los tipos de voz de abajo', 'Los tipos de voz del mapa'))),
    ]))

add('could',
    '`La de {singer}` is that singer\'s voiceprint, and there is none: the constellation says of every famous voice that its '
    'type is `no un rango medido`.',
    ('progress-record', [
        ('voiceTwinTitle', full('Tu última huella vocal coincide en parte con la voz de {singer}.')),
    ]))

add('could',
    '`2 interpretaciones registradas · total registrado` says it twice.',
    ('progress-record', [
        ('pathOverall', full('{count} · en total')),
    ]))

# ── Checks ───────────────────────────────────────────────────────────────
PLACE = re.compile(r'\{\w+\}')
problems, seen, objects, table = [], {}, [], []
for number, (severity, why, messages) in enumerate(F, 1):
    for index, message in enumerate(messages):
        surface = S + message[0]
        forms = message[1]
        note = message[2] if len(message) > 2 else ''
        note = note.replace('GROWTH', str(GROWTH))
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
            objects.append({'surface': surface, 'key': key, 'form': form, 'now': now, 'new': new, 'severity': severity})
            cells.append((key, form, EN[where], now, new, budget, kind, value))
        table.append((number, len(messages), index, severity, surface, cells, note, why))

order = {'must': 0, 'should': 1, 'could': 2}
if [order[f[0]] for f in F] != sorted(order[f[0]] for f in F):
    problems.append('severities out of order')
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
    ('legend-room', 'consentBody'): '… and keeps them on its podium after it closes. You can turn public boards off again on the Account screen at any time, …',
    ('leagues', 'inviteBody'): '… Practice earns points through the week, and every Monday the top of each league moves up.',
    ('constellation', 'lede'): '… Your newest saved match glows now; earlier matches stay in your path. Everyone else remains a mystery here.',
    ('what-counts', 'trendText'): 'The trend line is drawn only from runs that kept note-by-note pitch detail, … The count is never held back by that: if a run happened, it is in the number.',
    ('run-kinds', 'blurb.exercise'): '… Fixed material, so your own runs are comparable with each other over time.',
}
for (surface, key), text in ENGLISH.items():
    whole = EN[(S + surface, key)]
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


lines = []
for number, count, index, severity, surface, cells, note, why in table:
    label = str(number) + (chr(ord('a') + index) if count > 1 else '')
    key = cells[0][0]
    forms = [c[1] for c in cells if c[1]]
    where = f'`{surface}`<br>`{key}`' + ((': ' + ', '.join(f'`{f}`' for f in forms)) if forms else '')
    english = ENGLISH.get((surface[5:], key + ('.' + forms[0] if forms else '')))
    if english is None:
        # A Spanish form that English has not: the English `other` stands for it.
        pairs = [(c[1], show(c[2])) for c in cells if c[2]]
        if not pairs:
            root = (surface, key)
            other = next(k for k in ROOTS[root] if k.endswith('.other'))
            pairs = [('other', show(EN[(surface, other)]))]
        english = merged(pairs)
    long = len(cells[0][3]) > LONG and cells[0][6] == 'rep'
    if long:
        _, _, _, now, new, budget, _, pairs = cells[0]
        now_cell = '<br>'.join(show(clip(now, old.replace('⍽', NB))) for old, _ in pairs)
        new_cell = '<br>'.join(show(clip(new, fresh.replace('⍽', NB))) for _, fresh in pairs)
    else:
        now_cell = merged([(c[1], show(c[3])) for c in cells])
        new_cell = merged([(c[1], show(c[4])) for c in cells])
    lengths = []
    for c in cells:
        size = f'{len(c[4])} of {c[5]}' if c[5] is not None else f'{len(c[4])}{" in all" if long else ""}, no budget'
        if size not in lengths:
            lengths.append(size)
    new_cell = f'**{new_cell}**' if '<br>' not in new_cell else '<br>'.join(
        re.sub(r'^((?:`[^`]+`(?:, )?)+: )?(.*)$', lambda m: (m.group(1) or '') + '**' + m.group(2) + '**', part)
        for part in new_cell.split('<br>'))
    if len(lengths) > 1 and all(x.endswith(', no budget') for x in lengths):
        lengths = [x.removesuffix(', no budget') for x in lengths[:-1]] + lengths[-1:]
    new_cell += '<br>(' + ' / '.join(lengths) + (f'; {note}' if note else '') + ')'
    reason = why if index == 0 else 'as above'
    lines.append(f'| {label} | {severity} | {where} | {english} | {now_cell} | {new_cell} | {reason} |')

tally, per = {}, {}
for severity, _, _ in F:
    tally[severity] = tally.get(severity, 0) + 1
for o in objects:
    per[o['severity']] = per.get(o['severity'], 0) + 1

surfaces = []
for _, surface, *_rest in R:
    if surface not in surfaces:
        surfaces.append(surface)
touched = [s for s in surfaces if any(o['surface'] == s for o in objects)]
clean = [s for s in surfaces if s not in touched]
texts = {s: sum(1 for r in R if r[1] == s) for s in surfaces}

NUMBERS = {'CONSENT': CONSENT, 'COVER': COVER, 'DELIVERY': DELIVERY, 'WEEKLY': WEEKLY, 'UNA': UNA, 'WEEK': WEEK,
           'EARLIER': EARLIER, 'ACTS': ACTS, 'QUOTES': QUOTES, 'ENDS': ENDS, 'VIEW': VIEW, 'DAYS': DAYS, 'ONE': ONE, 'GROWTH': GROWTH}
parts = open(os.path.join(HERE, 'after-table.md'), encoding='utf-8').read()
parts = re.sub(r'@(\w+)@', lambda m: str(NUMBERS[m.group(1)]), parts)

head = f"""# The Spanish of Progress, the Leagues, Legend, the constellation, badges and achievements, read a second time

{len(F)} findings: **{tally['must']} must, {tally['should']} should, {tally['could']} could**. They change {len(objects)} texts of {len(R)} ({per['must']}, {per['should']} and {per['could']}), each one an object in
`findings.json`. What a badge or an achievement asks for is the same task and the same number as in English in all 78 of
them. What is public and what is kept is said exactly, but for two texts: the consent to a public name (finding {CONSENT}) and
what the account is said to hold (finding {COVER}).

`⍽` is a no-break space (a real U+00A0 in `findings.json`). A length is the whole text's, placeholders counted as written, set
against the slot's budget. Of a long text the table shows only the part that changes; `findings.json` has it whole. A letter
({WEEKLY}a, {WEEKLY}b) marks the messages of one finding.

| # | Severity | Surface and key | English | Spanish now | Spanish proposed (length and budget) | Why |
| --- | --- | --- | --- | --- | --- | --- |
"""

read = f"""
- **With a finding ({len(touched)}):** {', '.join(f'`{s[5:]}` ({texts[s]})' for s in touched)}.
- **Nothing to change ({len(clean)}):** {', '.join(f'`{s[5:]}` ({texts[s]})' for s in clean)}.
"""

out = head + '\n'.join(lines) + '\n\n' + parts.replace('<!-- SURFACES -->', read.strip())
with open(os.path.join(HOME, 'FINDINGS.md'), 'w', encoding='utf-8') as f:
    f.write(out)

print(len(F), tally, len(objects), per)
print(len(surfaces), len(touched), len(clean), sum(texts.values()))
for o in objects:
    k = (o['surface'], o['key'])
    print(f"{o['severity']:6} {len(o['now']):4} -> {len(o['new']):4} of {BUD.get(k, '-')}  {o['surface'][5:]}/{o['key']}{'.' + o['form'] if o['form'] else ''}")
