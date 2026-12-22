"""write_catalog(path, title, notes, imports, type, source, id, body, opts): one Spanish catalog in the shared shape.
In a body, `@@one|many|other@@` becomes a plural with those three forms."""
import re
HEAD='''// ============================================================
// {title}, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
'''
def q(s):
    return "'" + s.replace("\\u00a0","\0").replace("\\","\\\\").replace("'","\\'").replace("\0","\\u00a0") + "'"
def plurals(body):
    def one(m):
        a,b,c=m.group(1).split('|')
        return "plural({ one: %s, many: %s, other: %s })"%(q(a),q(b),q(c))
    return re.sub(r'@@(.+?)@@',one,body,flags=re.S)
def write_catalog(path,title,notes,typ,src,id,body,same=()):
    body=plurals(body)
    used=[f for f in ('ordinal','plural','registerCatalog','select') if f=='registerCatalog' or re.search(r'\b%s\('%f,body)]
    s=HEAD.replace('{title}',title)+''.join('// '+n+'\n' if n else '//\n' for n in notes)
    s+=f"\nimport type {{ Translation }} from '@/lib/i18n/copy'\nimport {{ {', '.join(used)} }} from '@/lib/i18n/copy'\nimport type {{ {typ} }} from './{src}.messages'\n\n"
    opts=', { sameAsEnglish: [%s] }'%', '.join("'%s'"%k for k in same) if same else ''
    s+=f"export const MESSAGES = registerCatalog('{id}.es', {{\n{body}}} satisfies Translation<{typ}>{opts})\n"
    open(path,'w',encoding='utf-8').write(s)
