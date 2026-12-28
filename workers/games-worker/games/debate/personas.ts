// ============================================================
// Bez Filtera personas — 10 comedic stereotypes with Voice-Twin portraits
// ============================================================

import type { DebatePersona, DebatePersonaId } from './types'

export const DEBATE_PERSONAS: readonly DebatePersona[] = [
  {
    id: 'tajkun',
    name: 'Tajkun',
    enName: 'The Billionaire',
    tagline: 'Sve rješava jahtom, firmom na Cipru i sitnišem',
    speechTips: [
      'Spomeni kolika je to sića za tvoj budžet i kako si to riješio u Monaku.',
      'Obrati se protivniku kao da radi u tvojoj firmi na minimalcu.',
    ],
    accent: '#ffd9a0',
    image: '/games/build/art/debate/tajkun.webp',
  },
  {
    id: 'svorc',
    name: 'Švorc',
    enName: 'Chronically Broke',
    tagline: 'Računa život u burecima, akcijama i minusima',
    speechTips: [
      'Preračunaj svaku stvar u broj bureka ili dana do plaće.',
      'Žali se na cijene, stanarinu i činjenicu da si došao tramvajem bez karte.',
    ],
    accent: '#63f2dc',
    image: '/games/build/art/debate/svorc.webp',
  },
  {
    id: 'sveznalica',
    name: 'Sveznalica',
    enName: 'The Smartass',
    tagline: 'Zapravo, jedno istraživanje iz 2014. dokazuje suprotno',
    speechTips: [
      'Počni rečenice sa "Zapravo..." i izmisli preciznu statistiku na dvije decimale.',
      'Ispravljaj protivnikov rječnik i uzdiši kao da predaješ vrtiću.',
    ],
    accent: '#58a6ff',
    image: '/games/build/art/debate/sveznalica.webp',
  },
  {
    id: 'kratki-fitilj',
    name: 'Kratki Fitilj',
    enName: 'Short Fuse',
    tagline: 'Svaka bezazlena tema mu je osobna uvreda',
    speechTips: [
      'Kreni mirno prve tri sekunde, a onda pukni kao da ti je protivnik ogrebao auto.',
      'Shvati svaku sitnicu osobno i pitaj publiku "Jeste vi čuli što je ovo reklo?!"',
    ],
    accent: '#ff7a1f',
    image: '/games/build/art/debate/kratki-fitilj.webp',
  },
  {
    id: 'cudak',
    name: 'Čudak iz Podruma',
    enName: 'Creepy Basement Guy',
    tagline: 'Neugodno pristojan i sumnjivo precizan oko lopata',
    speechTips: [
      'Govori jezivo tiho, pristojno i presigurno, kao da imaš vrlo čudan hobi.',
      'Usput spomeni podrum, zvučnu izolaciju ili koliko je lako nestati bez traga.',
    ],
    accent: '#3fd46a',
    image: '/games/build/art/debate/cudak.webp',
  },
  {
    id: 'teoreticar',
    name: 'Teoretičar Zavjere',
    enName: 'Conspiracy Uncle',
    tagline: 'Sve je povezano, 5G i masoni: pametnom dosta',
    speechTips: [
      'Poveži temu s tajnim centrima moći, čipovima i velikim korporacijama.',
      'Završi ključnu rečenicu sa "Probudite se" ili "Pametnom dosta".',
    ],
    accent: '#b8f04a',
    image: '/games/build/art/debate/teoreticar.webp',
  },
  {
    id: 'uhljeb',
    name: 'Uhljeb sa Šaltera',
    enName: 'Desk Bureaucrat',
    tagline: 'Fali ti jedan papir, a pauza počinje za dvije minute',
    speechTips: [
      'Traži od protivnika ovjerenu potvrdu, pečat i zahtjev u tri primjerka.',
      'Gledaj na sat i podsjeti sve da sustav ne radi i da dođu u utorak od 9 do 11.',
    ],
    accent: '#9d86ff',
    image: '/games/build/art/debate/uhljeb.webp',
  },
  {
    id: 'influencer',
    name: 'Lifestyle Guru',
    enName: 'Wellness Influencer',
    tagline: 'Toksična pozitiva, manifestiranje i niske vibracije',
    speechTips: [
      'Ubaci engleske fraze (vibe, mindset, manifestiraj) i optuži drugu stranu za toksičnu energiju.',
      'Ponašaj se kao da snimaš story za pratitelje i zahvali "svojim ljudima".',
    ],
    accent: '#ff6bb0',
    image: '/games/build/art/debate/influencer.webp',
  },
  {
    id: 'drama-kraljica',
    name: 'Drama Kraljica',
    enName: 'Soap-Opera Diva',
    tagline: 'Izdaja, suze i životna tragedija oko svake sitnice',
    speechTips: [
      'Tretiraj temu kao kraj svijeta i najveću izdaju u povijesti ove sobe.',
      'Drži se za čelo, dramatično uzdahni i optuži protivnika da ti je slomio srce.',
    ],
    accent: '#ff9a9a',
    image: '/games/build/art/debate/drama-kraljica.webp',
  },
  {
    id: 'stric',
    name: "Stric iz '91",
    enName: 'Back-in-My-Day Uncle',
    tagline: 'U moje vrijeme se znalo reda, a danas su svi mekani',
    speechTips: [
      'Kreni sa "Slušaj ti mene mali..." i objasni kako se to nekad rješavalo bez filozofije.',
      'Usporedi sve s vremenom kad nije bilo mobitela, a ljudi su pješačili 10 km uzbrdo.',
    ],
    accent: '#f5b841',
    image: '/games/build/art/debate/stric.webp',
  },
]

export const PERSONA_BY_ID: Record<DebatePersonaId, DebatePersona> =
  DEBATE_PERSONAS.reduce(
    (acc, persona) => {
      acc[persona.id] = persona
      return acc
    },
    {} as Record<DebatePersonaId, DebatePersona>,
  )

export const ALL_PERSONA_IDS: readonly DebatePersonaId[] = DEBATE_PERSONAS.map(
  (p) => p.id,
)
