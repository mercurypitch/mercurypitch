// ============================================================
// What counts where, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WhatCountsMessages } from './what-counts.messages'

export const MESSAGES = registerCatalog('i18n:what-counts.hr', {
  title: 'Što se ubraja i\u00a0gdje',
  lede: 'Sve što otpjevaš i\u00a0za što dobiješ rezultat zove se krug. Postoje četiri vrste krugova: broje se zajedno, a\u00a0po boji ih svugdje\u00a0prepoznaješ.',

  ranked: 'Za\u00a0tablicu',
  notRanked: 'Bez rangiranja',

  // ── The four chapters ──
  compared: 'Zašto neki krugovi ne idu na\u00a0tablicu',
  comparedText:
    'Tablica ima smisla samo ako svi pjevaju isto. Kod slobodnog pjevanja melodiju biraš ti, a\u00a0vježbu ponavljaš koliko god želiš, pa se rezultati različitih osoba ne mogu usporediti. Rezultat je tu za tebe, ali se i\u00a0ti krugovi ubrajaju u\u00a0tvoj niz, značke i\u00a0ukupne\u00a0brojeve.',
  counted: 'Gdje se broje tvoji\u00a0krugovi',
  countedText:
    'Uz prijavu se tvoji krugovi broje za cijeli račun, sa svih uređaja na kojima se prijaviš. Bez prijave aplikacija i\u00a0svaki preglednik broje zasebno. Prijava ih\u00a0povezuje.',
  published: 'Objavljivanje ne dodaje\u00a0krug',
  publishedText:
    'Rezultati u\u00a0zajednici su kopije dovršenih krugova, a\u00a0melodije su one koje dijeliš s\u00a0drugima. Kad netko objavi ili pogleda rezultat, to nikome ne dodaje krug u\u00a0povijest vježbanja. Objavljeni rezultati i\u00a0melodije broje se odvojeno od tvojih\u00a0krugova.',
  trend: 'Kad nema linije kretanja\u00a0rezultata',
  trendText:
    'Linija se crta samo iz krugova u\u00a0kojima je spremljena visina svakog tona, pa joj može trebati još nekoliko krugova. Broj krugova na to ne čeka: svaki otpjevani krug je u\u00a0njemu.',
} satisfies Translation<WhatCountsMessages>)
