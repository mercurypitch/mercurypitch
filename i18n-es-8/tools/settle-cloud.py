"""settle-cloud.py <bundle-languages.test.mjs>: the conflict between Karaoke 3's and Cloud 1's rows, both kept."""
import re,sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
blocks=re.findall(r'<<<<<<< [^\n]*\n.*?>>>>>>> [^\n]*\n',s,flags=re.S)
assert len(blocks)==2,len(blocks)
s=s.replace(blocks[0],"""        file: 'src/lib/free-taste.cloud.messages.ts',
        id: 'i18n:free-taste-cloud',
      },
      {
        file: 'src/lib/karaoke-studio.cloud.messages.ts',
        id: 'i18n:karaoke-studio-cloud',
""")
s=s.replace(blocks[1],"""        "Cloud's messages are filed under KARAOKE_IMPORT in KARAOKE_STAGE_2 (12 surfaces in *.cloud.messages.ts)",
""")
open(p,'w',encoding='utf-8').write(s); print('settled')
