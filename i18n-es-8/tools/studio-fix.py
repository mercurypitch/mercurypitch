"""studio-fix.py: the Spanish of the lines the studio's phone fix adds and changes.
Run once in /home/user/wt/i18n-es-8, after it stands on a main that has that fix.
From then on karaoke-3.py is older than the catalogs: never run it again."""
def sub(path, pairs):
    s = open(path, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:90])
        s = s.replace(a, b)
    open(path, 'w', encoding='utf-8').write(s)
sub('src/components/karaoke-studio.messages.es.ts', [
    ("  noSongs: 'Aún no hay canciones',\n",
     "  noSongs: 'Aún no hay canciones',\n"
     "  noSongsInGroup: 'Este grupo aún no tiene canciones',\n"
     "  noSongsInGroupText:\n"
     "    'Para añadir una, abre «Ver más» en la tarjeta de la canción y elige este grupo.',\n"),
    ("  groupName: ", "  groupName: "),
])
s = open('src/components/karaoke-studio.messages.es.ts', encoding='utf-8').read()
import re
m = re.search(r"  groupName: '[^']*',\n", s)
assert m
s = s[:m.end()] + "  saveGroup: 'Guardar',\n" + s[m.end():]
open('src/components/karaoke-studio.messages.es.ts', 'w', encoding='utf-8').write(s)
sub('src/components/karaoke-playlists.messages.es.ts', [
    ("deleteTitle: 'Eliminar lista'", "deleteTitle: '¿Eliminar la lista?'"),
    ("  unknownGroup: ", "  unknownSong: 'Canción desconocida',\n  unknownGroup: "),
    ("pickHint: 'toca un grupo", "pickHint: 'Toca un grupo"),
    ("addingInto: 'se añaden a: {group}'", "addingInto: 'Se añaden a: {group}'"),
])
