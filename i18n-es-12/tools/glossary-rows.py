# glossary-rows.py <worktree>: the glossary rows of the twelfth Spanish. A cell keeps its column's width.
import re, sys
P = sys.argv[1] + '/docs/i18n/glossary-es.md'
L = open(P, encoding='utf-8').read().split('\n')
def cells(line): return [c.strip() for c in line.strip().strip('|').split(' | ')]
def widths(i):
    while not re.match(r'^\| -+', L[i]): i -= 1
    return [len(c) for c in L[i].strip().strip('|').split('|')]
def row(i, c):
    w = [x - 2 for x in widths(i)]
    over = [(a, len(b), a - len(b)) for a, b in zip(w, c) if len(b) > a]
    if over: print('WIDER THAN ITS COLUMN', c[0], over)
    return '| ' + ' | '.join(b.ljust(a) for a, b in zip(w, c)) + ' |'
def find(first):
    hits = [i for i, l in enumerate(L) if l.startswith('| ' + first)]
    assert len(hits) == 1, (first, hits); return hits[0]
def change(first, col, old, new):
    i = find(first); c = cells(L[i])
    while len(c) < len(widths(i)): c.append('')
    assert old == '' and c[col] == '' or old in c[col] and old != '', (first, c[col])
    c[col] = new if old == '' else c[col].replace(old, new); L[i] = row(i, c)
def after(first, c): i = find(first); L.insert(i + 1, row(i, c))
def lines(old, new):
    n = len(old); hits = [i for i in range(len(L)) if L[i:i + n] == old]
    assert len(hits) == 1, (old[0], hits); L[hits[0]:hits[0] + n] = new


# 4.2, singing
after('breath; breathe', ['rest the voice; a break (from singing)', '`descansar la voz`; `el descanso`', 'A rest between two notes is a `silencio`.', '`pausa` (it stops a sound)'])
after('melody; a line to sing', ['a scale, by its name (a melody to sing)', '`Escala de C mayor`, `Escala cromática`, `Pentatónica de C`, `D dórico`', 'A shorter one adds its length: `(8 tiempos)`.', ''])
after('lamp (a light on', ['lamp, bench, console (seen in a room\'s picture)', '`lámpara`, `banco de trabajo`, `mesa de mezclas`', 'The things themselves, in the line under the picture\'s name.', ''])

# 4.4, the app
after('system components', ['Dark; Light; Time of day (appearances)', '`Oscuro`; `Claro`; `Según la hora`', "The website's: `Medianoche`, `Bosque`, `Océano`, `Cyberpunk`, `Rosa`, `Ámbar`, `Pizarra`.", ''])
after('app review; review code', ['Application Error (the app broke)', '`Error en la app`', 'Its line blames nobody: `Ha ocurrido un error inesperado`.', '`fallo` (a missed answer)'])
after('Application Error', ['log; Developer Console', '`registro`; `Consola de desarrollo`', 'What the app noted down, for the people who mend it.', ''])

# 4.5, buttons
after('Ask support', ['Report Bug; View Logs', '`Informar del error`; `Ver registro`', '`Reportar`; `Denunciar` (a singer)'])
after('Report Bug', ['Reload App; Reset App Data', '`Reiniciar la app`; `Borrar los datos de la app`', '`Recargar` (a page)'])
after('Share  ', ['Copy; Copy all; Copied', '`Copiar`; `Copiar todo`; `Copiado`', ''])
after('Clear finished', ['Clear (a list)', '`Vaciar`', '`Limpiar`'])
after('Next; Back', ['Skip to main content', '`Ir al contenido principal`', '`Saltar` (Leap\'s verb)'])
after('Allow  ', ['Enable; Disable (the mic)', '`Activar el micrófono`; `Desactivar el micrófono`', '`Habilitar`'])
open(P, 'w', encoding='utf-8').write('\n'.join(L))
