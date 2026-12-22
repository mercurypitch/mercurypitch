# glossary-rows.py <worktree>: the glossary rows of the eleventh Spanish, first half. A cell keeps its column's width.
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


# 4.4, the account
after('approve (a sign-in', ['the session ended ("Unauthorized")', '`Tu sesión ha caducado`', 'Then what to do: `Vuelve a iniciar sesión`.', '`No autorizado`'])
after('the session ended', ['suspended (an account)', '`suspendida`: `Esta cuenta está suspendida`', '', '`bloqueada` (a singer one blocks)'])
after('suspended (an account)', ['testing account', '`cuenta de prueba`', '', ''])
after('password; link', ['CAPTCHA', '`el CAPTCHA`', 'As Spanish sites write it.', ''])
after('20 songs a month', ['credit pack; refund', '`paquete de créditos`; `reembolso`', '', '`devolución`'])
after('offline  ', ['our servers (they do not answer)', '`Mercury Pitch no responde`', 'Where one of them splits a song, it is `nuestro servidor`.', '`nuestros servidores`'])

# 4.4, two devices
after('device; iPad; tablet', ['computer; a device named in a line', '`ordenador`; `el iPhone`, `la tableta Android`', 'A device takes its article: `Conexión lista con el iPhone`.', '`computadora`'])
after('sync  ', ['sync session; sync code', '`sesión de sincronización`; `código de sincronización`', '', ''])
after('transfer (songs', ['pack (a song, to send it); its package', '`empaquetar`: `Empaquetando «{title}»`; `el paquete`', 'What it holds is `una parte`, or the `pista` by its name.', ''])
after('pack (a song', ['the sending, the receiving device', '`el dispositivo que envía`; `el que recibe`', 'Both read the same line, so `este dispositivo` would be wrong on one.', ''])
after('the sending, the', ['encode (audio)', '`codificar`; `codificación`', '', ''])
after('encode (audio)', ['relay server', '`servidor intermedio`', 'What stands between two devices that cannot meet.', '`repetidor`'])
after('relay server', ['fingerprint (of a song, to know it by)', '`huella digital`', 'A voice has a `huella vocal`.', ''])

# 4.4, the TV
after('Stage, Lyrics, Mirror', ['Next line; Paused; Ready to sing (on the TV)', '`Siguiente verso`; `En pausa`; `Todo listo para cantar`', 'One line of the lyrics is `un verso`.', '`línea` (of a drawing)'])
open(P, 'w', encoding='utf-8').write('\n'.join(L))
