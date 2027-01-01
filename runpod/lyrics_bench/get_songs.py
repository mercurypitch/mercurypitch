"""Downloads the benchmark's songs and lays them out as the other scripts read them: python get_songs.py DATA

JamendoLyrics at one fixed revision (its annotations are MIT), the 22 songs whose own licence has no non-commercial clause.
DATA then holds songs.json (id, language, licence and the benchmark's three marks) and, for every song, by its row in the benchmark's list:
jlNN.mp3, jlNN.txt (lyrics by line), jlNN.words.txt (one word a line), jlNN.words.csv (true start and end of each) and jlNN.lines.csv.

`separate.py` adds the voices. The full mix for the aligners is the same mp3 as 16 kHz mono:
  ffmpeg -i DATA/jlNN.mp3 -ac 1 -ar 16000 MIX/jlNN.flac
"""
import csv, io, json, sys, urllib.parse, urllib.request
from pathlib import Path

BASE = 'https://huggingface.co/datasets/jamendolyrics/jamendolyrics/resolve/de188c963fd4539bc769b3feb83582e5a9595e36/'
LANG = dict(English='en', French='fr', Spanish='es', German='de')


def get(path):
    with urllib.request.urlopen(BASE + urllib.parse.quote(path), timeout=120) as f: return f.read()


def chosen(table):
    """(row in the list, the row itself) of the songs the bench may use."""
    return [(i, r) for i, r in enumerate(csv.DictReader(io.StringIO(table))) if 'NC' not in r['LicenseType']]


def entry(i, r):
    return dict(id=f'jl{i:02d}', lang=LANG[r['Language']], genre=r['Genre'], licence=r['LicenseType'].replace('CC', '').strip(),
                overlap=r['LyricOverlap'] == 'true', poly=r['Polyphonic'] == 'true', nonlex=r['NonLexical'] == 'true')


def main(out):
    out = Path(out); out.mkdir(parents=True, exist_ok=True); table = get('JamendoLyrics.csv').decode(); songs = chosen(table)
    for i, r in songs:
        name, lang = r['Filepath'].removesuffix('.mp3'), LANG[r['Language']]
        for end, path in {'.mp3': f'subsets/{lang}/mp3/{name}.mp3', '.txt': f'lyrics/{name}.txt', '.words.txt': f'lyrics/{name}.words.txt',
                          '.words.csv': f'annotations/words/{name}.csv', '.lines.csv': f'annotations/lines/{name}.csv'}.items():
            f = out / f'jl{i:02d}{end}'
            if not f.exists(): f.write_bytes(get(path))
        print(f'jl{i:02d}', flush=True)
    (out / 'songs.json').write_text(json.dumps([entry(i, r) for i, r in songs], indent=1))


if __name__ == '__main__': main(sys.argv[1])
