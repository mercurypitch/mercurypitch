// ============================================================
// The Legends: each one's title and its line, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// A title is a line for a poster, by what is sung, so it may open with an
// article. A song's name and the rest have a comma between them: a title
// also stands before a colon, or behind one. A piece has the title Italy
// knows it by (`Astro del ciel`), and the others keep their own. What is sung
// stands in its own language. A hyphen that opens or closes a syllable has a
// word joiner behind it, so that no line breaks there.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LegendsMessages } from './legends.messages'

export const MESSAGES = registerCatalog('i18n:legends.it', {
  // ── The queue ──
  // The long note, and a night that stands still. `Calare` is a singer's word
  // for going flat. `La nota E`: the letter alone would read as "and".
  'Hold the Night': 'La notte sospesa',
  'Hold the Night: line':
    'Il primo verso di “Astro del ciel” di Gruber (1818). Un piccolo giro da G a\u00a0A e ritorno, poi la nota\u00a0E, lunga. Tienila stabile mentre si spegne, senza calare.',
  // Italy knows the tune as a waltz from the cinema, and no Burns Night.
  'Old Acquaintance': 'Vecchie amicizie',
  'Old Acquaintance: line':
    'Il 25\u00a0gennaio la Scozia festeggia il suo poeta Robert Burns, e la canzone che chiude la serata è “Auld Lang Syne” (in Italia “Il valzer delle candele”). Sali con un salto di quarta fino a “auld”, tieni\u00a0F per tutto “acquain-\u2060”, raggiungi\u00a0A su “-\u2060tance” e fai dondolare la voce tra G e\u00a0F fino a “forgot”.',
  // The first line of the aria, but for its bird: `uccello` makes Italy
  // laugh.
  'The Rebel Bird': 'L’amore ribelle',
  'The Rebel Bird: line':
    'L’habanera della “Carmen” (Bizet, 1875) scende per semitoni da D a\u00a0A su “L’amour est un oiseau rebelle”. Metti ogni semitono al suo posto, invece di scivolare dall’uno all’altro. È scritta un’ottava più giù rispetto allo spartito, così la maggior parte delle voci ci arriva.',
  'The Pipes Are Calling': 'Il richiamo delle\u00a0cornamuse',
  'The Pipes Are Calling: line':
    '“Danny Boy”, sulla melodia di “Londonderry Air”, giusto in tempo per San Patrizio. La frase sale fino a\u00a0B sul secondo “the pipes”, poi cade di un’ottava fino a “calling”. Tieni piena la nota più alta e stabile la più bassa.',

  // ── The rotation before it ──
  'The Impossible Note: Vincerò': 'Vincerò, la\u00a0nota\u00a0impossibile',
  // `Vale il prezzo del biglietto` is what Italy says of the one thing worth
  // coming for.
  'The Impossible Note: Vincerò: line':
    'Tieni\u00a0B4 su “Vincerò”, l’acuto svettante di Puccini: la nota del tenore che da sola vale il prezzo del biglietto. Segui la salita e arrivaci con un suono pulito.',
  'The Long Calm': 'Un lungo respiro',
  'The Long Calm: line':
    'L’“Ave Maria” di Schubert si apre quasi immobile. Sali per note vicine e tieni stabile la più alta: un solo fiato, una sola frase senza interruzioni.',
  'The Full Sweep': 'Andata e ritorno',
  'The Full Sweep: line':
    'Sali di un’ottava e torna giù su una sola vocale. L’arco di “Amazing Grace” vuole lo stesso timbro uniforme nelle note gravi e in quelle acute.',
  // In one go, on one breath.
  'The Run': 'Tutto d’un fiato',
  'The Run: line':
    'La discesa di “Greensleeves” per note vicine, cantata come un’unica frase legata. Ogni nota arriva dritta al suo posto: niente scivolate dall’una all’altra.',
  'The Deep End': 'Acque profonde',
  'The Deep End: line':
    'La discesa di “Swing Low”, giù fino a una nota tenuta, G3. Tieni viva la voce mentre scende: leggera sì, soffiata no.',

  // ── Two that no script holds, and that come back on the dev server ──
  'Danny Boy: The Soaring Line': 'Danny Boy, fino\u00a0in\u00a0cima',
  'Danny Boy: The Soaring Line: line':
    'Sali con “Londonderry Air” fino al culmine: qui a reggere tutto è il controllo del fiato, qualunque sia la tua estensione.',
  'Amazing Grace: Pure Control': 'Amazing Grace, puro\u00a0controllo',
  // Without the English's "any key that suits your voice": a Legend is sung at
  // the pitch it is written at (legend-take.ts).
  'Amazing Grace: Pure Control: line':
    'Non c’è melodia che perdoni di più: canta il primo verso con voce fluida e stabile.',
} satisfies Translation<LegendsMessages>)
