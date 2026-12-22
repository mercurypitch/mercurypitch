"""settle-picker.py <premium-exercises-pseudo.test.tsx>: Cloud 1 and Shared 4 each take their words off this test's list; together nothing is left on it."""
import re,sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
blocks=re.findall(r'<<<<<<< [^\n]*\n.*?>>>>>>> [^\n]*\n',s,flags=re.S)
assert len(blocks)==3,len(blocks)
s=s.replace(blocks[0],"""// long-note-entry.messages.ts, ear-rooms.cloud.messages.ts for the Premium
// tag, and free-taste.cloud.messages.ts for the free taste's line), and
// name each room as the shell titles it (exercise-names.ts), so a page in
// the pseudo-language shows none of it in plain English. Here the shell's
// titles are a copy object of the test's, as the app's are
// (screen-titles.messages.ts; the app's own test reads those), a card's
// level is named by exercise-level.messages.ts, and the Warm-up's dots by
// warm-up-days.messages.ts.
""")
s=s.replace(blocks[1]+'\n','')
s=s.replace(blocks[2],"""    const tastes = within(sheet).getAllByTestId('sing-exercise-taste')
    expect(tastes).toHaveLength(9)
    expect(
      tastes.filter((line) => !PSEUDO.test(line.textContent ?? '')),
    ).toEqual([])
    expect(plainEnglish(sheet)).toEqual([])
""")
assert 'WEEK_SAID' not in s and 'TASTE' not in s, 'a name is left'
open(p,'w',encoding='utf-8').write(s); print('settled')
