// ============================================================
// Bez Filtera personas — 34 comedic stereotypes with Voice-Twin portraits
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
      'Shvati svaku sitnicu osobno i pitaj publiku "Jeste vi čuli što je ovo reklo?"',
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
  {
    id: 'pirat',
    name: 'Kapetan Gusar',
    enName: 'Pirate Captain',
    tagline: 'Sve rješava bačvom ruma, topovima i hodanjem po dasci',
    speechTips: [
      'Zovi protivnika "kopneni štakore" i prijeti bacanjem u more ako ne prihvati tvoj stav.',
      'Usporedi svaku modernu stvar s olujom na Karibima i tvojom starom posadom.',
    ],
    accent: '#ffb84d',
    image: '/games/build/art/debate/pirat.webp',
  },
  {
    id: 'vampir',
    name: 'Aristokratski Vampir',
    enName: '400-Year-Old Vampire',
    tagline: 'Živi 400 godina i duboko ga vrijeđa dnevno svjetlo i češnjak',
    speechTips: [
      'Spomeni da si sličnu raspravu već vodio u Beču 1742. i da su smrtnici previše nestrpljivi.',
      'Govori snobovski, polako i usput se žali na češnjak, sunce i slabu kvalitetu današnje krvi.',
    ],
    accent: '#ff6b8b',
    image: '/games/build/art/debate/vampir.webp',
  },
  {
    id: 'detektiv',
    name: 'Noir Detektiv',
    enName: '1940s Noir Detective',
    tagline: 'Kiša pada na pločnik, a protivnikova priča ima previše rupa',
    speechTips: [
      'Prepričavaj raspravu kao mračni monolog iz starog krimića pun metafora o kiši i dimu.',
      'Optuži protivnika da laže bez alibija i da se motivi nikad ne poklapaju.',
    ],
    accent: '#7aa7ff',
    image: '/games/build/art/debate/detektiv.webp',
  },
  {
    id: 'kralj',
    name: 'Srednjovjekovni Kralj',
    enName: 'Medieval Monarch',
    tagline: 'Govori u kraljevskoj množini i šalje protivnike u tamnicu',
    speechTips: [
      'Govori o sebi isključivo s "Mi" i obraćaj se publici kao "dragi podanici".',
      'Proglasi protivnikov argument veleizdajom i zaprijeti dizanjem poreza na žito.',
    ],
    accent: '#ffd166',
    image: '/games/build/art/debate/kralj.webp',
  },
  {
    id: 'robot',
    name: 'Kvarni AI Bot',
    enName: 'Glitching AI Bot',
    tagline: 'Pokušava zvučati kao pravi čovjek ali mu povremeno zapne softver',
    speechTips: [
      'Govori robotski precizno, povremeno ponovi slog i ubaci "greška 404" ili "učitavam ljudsku emociju".',
      'Naglašavaj koliko ti, kao potpuno normalan biološki čovjek, voliš disati kisik.',
    ],
    accent: '#5ce1e6',
    image: '/games/build/art/debate/robot.webp',
  },
  {
    id: 'hipi',
    name: "Hipi iz '69.",
    enName: 'Cosmic Free Spirit',
    tagline: 'Mir, ljubav, svemirska energija i nula žurbe oko bilo čega',
    speechTips: [
      'Govori razvučeno i opušteno, zovi protivnika "brate" ili "dušo" i reci mu da spusti ego.',
      'Objasni da su pravila izmišljotina sustava i da svi samo trebamo grliti drveće i svirati gitaru.',
    ],
    accent: '#a3f06a',
    image: '/games/build/art/debate/hipi.webp',
  },
  {
    id: 'kum',
    name: 'Kum iz Filma',
    enName: 'Old-School Mafia Don',
    tagline: 'Nudi argument koji publika jednostavno ne može odbiti',
    speechTips: [
      'Govori hrapavo, tiho i autoritativno, naglašavajući "poštovanje" i "obitelj".',
      'Poruči protivniku da je ovo stvar časti i da bi bila šteta da izgubi ovu rundu.',
    ],
    accent: '#e0a96d',
    image: '/games/build/art/debate/kum.webp',
  },
  {
    id: 'sportas',
    name: 'Sportska Zvijezda',
    enName: 'Post-Match Athlete',
    tagline: 'Ostavlja srce na terenu i daje 110 posto u svakoj rečenici',
    speechTips: [
      'Ubaci sportske klišeje: "lopta je okrugla", "čestitam protivniku na fer borbi", "idemo tekmu po tekmu".',
      'Zadihano odgovaraj kao u miks-zoni nakon utakmice i zahvali treneru i navijačima.',
    ],
    accent: '#4cc9f0',
    image: '/games/build/art/debate/sportas.webp',
  },
  {
    id: 'chef',
    name: 'Ljutiti TV Chef',
    enName: 'Screaming TV Chef',
    tagline: 'Protivnikov argument je sirov, bljutav i bez imalo začina',
    speechTips: [
      'Ocjenjuj protivnikov stav kao katastrofalno jelo: "Ovo je sirovo, nema soli, gasi pećnicu".',
      'Zahtijevaj standarde, svježe sastojke i izbaci protivnika iz svoje kuhinje.',
    ],
    accent: '#ff6b4a',
    image: '/games/build/art/debate/chef.webp',
  },
  {
    id: 'psiholog',
    name: 'Psihoanalitičar',
    enName: 'Freudian Psychoanalyst',
    tagline: 'Sve u ovoj raspravi očito potječe iz protivnikovog djetinjstva',
    speechTips: [
      'Klimaj glavom s razumijevanjem i pitaj protivnika: "A zašto te to zapravo toliko boli?"',
      'Proglasi protivnikov stav klasičnom projekcijom i obrambenim mehanizmom.',
    ],
    accent: '#b497ff',
    image: '/games/build/art/debate/psiholog.webp',
  },
  {
    id: 'agent',
    name: 'Tajni Agent 007',
    enName: 'Paranoid Secret Agent',
    tagline:
      'Soba je ozvučena, a ova rasprava je pitanje nacionalne sigurnosti',
    speechTips: [
      'Osvrći se sumnjičavo po sobi, šapći u zamišljeni rukav i zovi temu "operacija".',
      'Reci da su pravi podaci povjerljivi i da bi morao eliminirati publiku kad bi rekao sve.',
    ],
    accent: '#90c2ff',
    image: '/games/build/art/debate/agent.webp',
  },
  {
    id: 'vanzemaljac',
    name: 'Vanzemaljac u Maski',
    enName: 'Undercover Alien',
    tagline:
      'Obožava ljudske aktivnosti poput hranjenja i stajanja na dvije noge',
    speechTips: [
      'Opisuj najobičnije ljudske navike kao fascinantne zemaljske rituale koje si proučio iz priručnika.',
      'Slučajno spomeni matični brod ili tri želuca, pa se brzo ispravi da si "običan susjed".',
    ],
    accent: '#64f5a8',
    image: '/games/build/art/debate/vanzemaljac.webp',
  },
  {
    id: 'crypto',
    name: 'Crypto Guru',
    enName: 'Hustle Crypto Bro',
    tagline: 'Budi se u 4 ujutro, ide u ledenu kupku i prodaje svoj tečaj',
    speechTips: [
      'Ubacuj fraze "10x mindset", "pasivni prihod", "izlaz iz matrice" i reci da protivnik razmišlja siromašno.',
      'Na kraju argumenta pozovi publiku da klikne link u opisu za tvoj ekskluzivni seminar.',
    ],
    accent: '#f7c948',
    image: '/games/build/art/debate/crypto.webp',
  },
  {
    id: 'znanstvenik',
    name: 'Ludi Znanstvenik',
    enName: 'Mad Scientist',
    tagline:
      'Odbili su mu rad na akademiji ali njegov laser će sve promijeniti',
    speechTips: [
      'Smij se manijakalno dok objašnjavaš kako si to već testirao u svom tajnom laboratoriju.',
      'Reci da će ti se smijati danas, ali kad dobiješ Nobela bit će prekasno za isprike.',
    ],
    accent: '#c7f464',
    image: '/games/build/art/debate/znanstvenik.webp',
  },
  {
    id: 'pjesnik',
    name: 'Beznadni Pjesnik',
    enName: 'Melodramatic Poet',
    tagline: 'Uzdah nad sudbinom, mjesečina i tragedija oko obične sitnice',
    speechTips: [
      'Govori pretjerano patetično i poetično, ubaci bar jednu lošu rimu usred argumenta.',
      'Uzdahni za prolaznošću života i pitaj publiku ima li u ovom hladnom svijetu još duše.',
    ],
    accent: '#f3a6d8',
    image: '/games/build/art/debate/pjesnik.webp',
  },
  {
    id: 'trener',
    name: 'Agresivni Fitness Trener',
    enName: 'Yelling Gym Coach',
    tagline:
      'Nema izgovora, nema boli, samo disciplina i još dvadeset sklekova',
    speechTips: [
      'Viči motivacijski kao da vodiš trening u 6 ujutro i prozovi protivnika da preskače dan za noge.',
      'Svaku poantu poveži s proteinima, disciplinom i izlaskom iz zone komfora.',
    ],
    accent: '#ff8a3d',
    image: '/games/build/art/debate/trener.webp',
  },
  {
    id: 'turist',
    name: 'Izgubljeni Turist',
    enName: 'Over-Enthusiastic Tourist',
    tagline: 'Sve mu je čudesno, nosi kartu naopako i pita gdje je stari grad',
    speechTips: [
      'Oduševljavaj se najbanalnijim detaljima teme kao da si prvi put došao u ovu zemlju.',
      'Usput pitaj publiku preporuku za autentičan restoran i čudi se lokalnim cijenama.',
    ],
    accent: '#63e6be',
    image: '/games/build/art/debate/turist.webp',
  },
  {
    id: 'sudac',
    name: 'Strogi Sudac',
    enName: 'Strict Courtroom Judge',
    tagline:
      'Tišina u sudnici, prigovor odbijen, protivnik plaća sudske troškove',
    speechTips: [
      'Lupaj zamišljenim čekićem po stolu i viči "Red u sudnici" ili "Prigovor se odbija".',
      'Tretiraj publiku kao porotu, a protivnika kao osobu s tankim dokazima pred presudom.',
    ],
    accent: '#d8b4fe',
    image: '/games/build/art/debate/sudac.webp',
  },
  {
    id: 'gamer',
    name: 'Tiltani Gamer',
    enName: 'Raging Pro Gamer',
    tagline: 'Kriv je lag, protivnik je čisti NPC i ovaj argument treba nerf',
    speechTips: [
      'Koristi gejmerski žargon (lag, NPC, nerf, skill issue, GG) za potpuno obične životne teme.',
      'Optuži protivnika da vara ili da igra na najlakšoj težini i traži revanš.',
    ],
    accent: '#74c0fc',
    image: '/games/build/art/debate/gamer.webp',
  },
  {
    id: 'baka',
    name: 'Baka koja te Hrani',
    enName: 'Feeding Grandma',
    tagline: 'Svi ste mi nekako smršavili, prvo pojedi juhu pa ćemo pričati',
    speechTips: [
      'Prekini vlastitu rečenicu da komentiraš kako protivnik izgleda blijedo i gladno.',
      'Nudi publici sarmu, kolače i toplu potkošulju jer vani puše, a argument završi mudrom poslovicom.',
    ],
    accent: '#ffc078',
    image: '/games/build/art/debate/baka.webp',
  },
  {
    id: 'taksist',
    name: 'Taksist koji Sve Zna',
    enName: 'Know-It-All Cab Driver',
    tagline: 'Vozio je jučer jednog ministra i zna pravu istinu iz prve ruke',
    speechTips: [
      'Počni s "Slušaj, vozio sam ti ja prošli tjedan jednog čovjeka iz struke..." i ispričaj nevjerojatnu priču.',
      'Komentiraj gužvu u gradu, cijenu goriva i kako bi ti riješio cijelu državu za petnaest minuta.',
    ],
    accent: '#ffd43b',
    image: '/games/build/art/debate/taksist.webp',
  },
  {
    id: 'komicar',
    name: 'Stand-up Komičar',
    enName: 'Sweating Stand-Up Comic',
    tagline:
      'Jeste ikad primijetili kako je ova tema čudna? Hvala, divna ste publika',
    speechTips: [
      'Ponašaj se kao da držiš mikrofon na pozornici, pitaj publiku "Ima li koga iz prvog reda?"',
      'Kad kažeš poantu, zastani za pljesak i komentiraj "Okej, teška publika večeras".',
    ],
    accent: '#ff8787',
    image: '/games/build/art/debate/komicar.webp',
  },
  {
    id: 'astrolog',
    name: 'Astrolog',
    enName: 'Horoscope Guru',
    tagline: 'Retrogradni Merkur i protivnikov podznak sve jasno objašnjavaju',
    speechTips: [
      'Odmah pogodi krivi horoskopski znak protivniku i reci "Tipični Škorpion, odmah se vidi".',
      'Opravdaj svoj stav položajem planeta, punim Mjesecom i energijom tjedna.',
    ],
    accent: '#c084fc',
    image: '/games/build/art/debate/astrolog.webp',
  },
  {
    id: 'monah',
    name: 'Zen Monah',
    enName: 'Smug Zen Monk',
    tagline:
      'Govori u mirnim zagonetkama o bambusu dok tiho vrijeđa protivnika',
    speechTips: [
      'Govori nevjerojatno polako i smireno, izmišljajući drevne izreke o rijeci, kamenu i čaju.',
      'Sa smiješkom reci da protivnikova buka samo otkriva praznu šalicu mudrosti.',
    ],
    accent: '#8ce99a',
    image: '/games/build/art/debate/monah.webp',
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
