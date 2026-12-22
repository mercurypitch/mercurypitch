# glossary.py <worktree>: the glossary rows the second read of Progress, the Leagues and Legend asks for. A cell keeps its column's width.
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
# one Legend among several, and the names of badges in a sentence
i = [k for k, l in enumerate(L) if l == '- A kept name never takes a plural: `dos ligas`, `dos melodías de Legend`.']
assert len(i) == 1
L[i[0]:i[0] + 1] = ['- A kept name never takes a plural: `dos ligas`, `dos melodías de Legend`. One Legend among several is',
                    '  `una melodía de Legend`, never `una Legend`; `esta Legend` and `ninguna Legend` have no article and stay.']
change("a badge's or an achievement's name", 2, 'What was done, not who did it, so that nobody is given a gender.', 'What was done, not who, so nobody is given a gender. In a sentence it stands in « ».')
change('public boards', 2, 'The two say the same words, as in English.', 'The two say the same words. Turning it off names it too: `desactiva «Mostrar …»`.')
change("practice path; an account's act", 2, '', 'A total is not an act: `De las acciones de la cuenta se muestra el total.`')
after("practice path; an account's act", ['the 13-week view (the weeks the page draws)', '`estas 13 semanas`; a past week in its own sheet, `esa semana`', 'The sheet says of a week long past what happened in it.', '`a la vista`, `en esta vista`'])
after('the 13-week view', ['earlier scoring', '`sistema de puntuación anterior`', 'It is the way of scoring that is old, not the score.', '`puntuación antigua`'])
after("what a Legend asks for", ['ends in 3 days (a Legend, by itself)', '`Acaba dentro de 3 días`', '`Termina` opens an order: `Termina tu primer reto`.', '`Termina en 3 días`'])
change('Capitals  ', 1, 'Kept names keep their capitals', 'Kept names keep theirs')
change('Capitals  ', 1, 'Song titles take sentence case.', 'Spanish song titles take sentence case.')
open(P, 'w', encoding='utf-8').write('\n'.join(L))
