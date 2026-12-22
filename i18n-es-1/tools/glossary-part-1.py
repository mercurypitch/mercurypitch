"""The glossary's additions with the first Spanish catalogs. Run once."""
from pathlib import Path

p = Path('/home/user/wt/i18n-es-1/docs/i18n/glossary-es.md')
lines = p.read_text(encoding='utf-8').split('\n')

def at(prefix):
    hits = [i for i, l in enumerate(lines) if l.startswith(prefix)]
    assert len(hits) == 1, (prefix, len(hits))
    return hits[0]

def after(prefix, *rows):
    i = at(prefix)
    lines[i + 1:i + 1] = rows

def swap(prefix, old, new):
    i = at(prefix)
    assert old in lines[i], (prefix, old)
    lines[i] = lines[i].replace(old, new)

# 3.5 Other names: the three noise settings
after('| Room noise ',
      '| Quiet, Home, Noisy (the noise settings) | Silencioso, En casa, Ruidoso | 10 | not measured: their screen has not moved yet | Each names the place. A sentence quotes them: `«Ruidoso»`. | `Tranquilo` (banned in section 9), `Casa` (the tonic) |')

# 4.2 Singing and music
swap('| example (Merc sings it first) ', '`Merc la canta primero`',
     '`Merc la canta primero`, of a line; on a card that names none, `Merc canta primero`')
after('| the demo (a room showing itself) ',
      '| Not like this; Like this (a demo) | `Así no`; `Así sí` | The pill over the wrong take, then over the right one. | `Mal`, `Bien` (a grade) |')
after('| melody; a line to sing ',
      '| the vowels to sing | `«aaa»`, `«uuu»` | Written as a Spanish speaker reads them. | `«ahh»`, `«ooo»` (another vowel in Spanish) |')
after('| an entry; come in (First note) ',
      '| read a song (to listen through it for its entries) | `analizar`: `Analizando la canción` | The app does it, not the singer. | `leer` (to read its score), `escanear` |',
      '| sit out; left out (a song, of the rounds) | `quedarse fuera`; before its reason, `Fuera:` | `Fuera: no tiene voz que analizar` | `excluida` |')
after('| lamp (a light on a room\'s stage) ',
      '| the band of light (First note\'s) | `la franja de luz` | `banda` is the band that plays. | `banda de luz` |')

# 4.3 Results
after('| accuracy ',
      '| the accuracy tier (Settings) | `nivel de precisión` | The same three levels as the exercises. | `grado` |')

# 4.4 Account, settings and the phone
after('| track, stem ',
      '| split (a song, into voice and band) | `separar`; `separada` | `Primero separa una canción en la sala Karaoke` | `dividir`, `partir` |')
after('| TV ',
      '| tabs (the bar at the bottom) | `pestañas` | Its spoken name; the labels are in 3.2. | |')

# 4.5 Buttons
after('| Not now ',
      '| Watch; Watch again (a demo) | `Ver`; `Ver otra vez` | `Mirar` |',
      '| Try it (after a demo) | `Probar` | `Inténtalo` |')

# 7 Quotation marks
i = at('| Quotation marks ')
assert lines[i].count('ooo') == 3, lines[i]
lines[i] = lines[i].replace('ooo', 'uuu')

p.write_text('\n'.join(lines), encoding='utf-8')
