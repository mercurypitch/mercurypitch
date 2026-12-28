// ============================================================
// Kviz na Eks starter deck (HR) — 8 Croatian party topics, 56 questions, 5 formats
// ============================================================
//
// Mixes multiple choice, 2 Lies & 1 Truth, closest estimate, accent-insensitive
// typed answers, and offline visual/image clues. Written blind for TV playtesting.

import { QUIZ_TOPICS_HR } from './topics'
import type { QuizDeck } from './types'

export const QUIZ_DECK_HR: QuizDeck = {
  id: 'hr-starter',
  locale: 'hr',
  title: 'Hrvatski party miks',
  topics: QUIZ_TOPICS_HR,
  questions: [
    // 1. Hrvatski apsurdi i zakoni (7)
    {
      id: 'q-aps-1',
      topicId: 'hr-apsurdi',
      kind: 'choice',
      prompt:
        'Koji hrvatski grad službeno nosi titulu "najmanjeg grada na svijetu"?',
      options: ['Grožnjan', 'Hum', 'Motovun', 'Nin'],
      correctIndex: 1,
      hints: [
        'Nalazi se u središnjoj Istri i ima samo dvije ulice.',
        'Ime ima samo tri slova i počinje na H.',
      ],
      explanation:
        'Hum u Istri ima oko 30 stanovnika i upisan je kao najmanji grad na svijetu.',
    },
    {
      id: 'q-aps-2',
      topicId: 'hr-apsurdi',
      kind: 'two_lies',
      prompt:
        'Dvije tvrdnje su izmišljene, a JEDNA je stvarna hrvatska činjenica. Koja je istinita?',
      options: [
        'U Hrvatskoj postoji službeni muzej posvećen isključivo prekinutim ljubavnim vezama.',
        'U Splitu je zakonom zabranjeno jesti sladoled na Peristilu nakon 22 sata.',
        'Zagreb ima više tramvajskih linija nego Beč i Prag zajedno.',
      ],
      correctIndex: 0,
      hints: [
        'Prava lokacija nalazi se na zagrebačkom Gornjem gradu.',
        'Izlošci uključuju sjekiru za namještaj, vjenčanicu i pisma bivših.',
      ],
      explanation:
        'Muzej prekinutih veza u Zagrebu osvojio je nagradu za najinovativniji europski muzej.',
    },
    {
      id: 'q-aps-3',
      topicId: 'hr-apsurdi',
      kind: 'choice',
      prompt:
        'Kako se zove tradicionalni "izbor gradonačelnika" koji se svake godine održava u Humu?',
      options: [
        'Biranje župana na leto dan urezivanjem u drveni štap',
        'Bacanje kamena s gradskih vrata',
        'Utrka magaraca oko zvonika',
        'Tko zadnji ostane na nogama uz bisku',
      ],
      correctIndex: 0,
      hints: [
        'Glasovi se ne pišu na papir, nego se režu nožem.',
        'Koristi se drvena palica zvana raboš.',
      ],
      explanation:
        'Stanovnici Huma svake godine biraju župana urezivanjem glasova u drveni štap raboš.',
    },
    {
      id: 'q-aps-4',
      topicId: 'hr-apsurdi',
      kind: 'type',
      prompt:
        'Koja hrvatska riječ za "besmisleno dug birokratski posao" ili osobu zaposlenu preko veze počinje na U?',
      accepted: ['uhljeb', 'uhljebi'],
      displayAnswer: 'Uhljeb',
      hints: [
        'U korijenu riječi krije se jedna osnovna namirnica iz pekare.',
        'Sinonim za vječni odmor na šalteru.',
      ],
      explanation:
        'Riječ "uhljeb" postala je jedna od najprepoznatljivijih modernih hrvatskih riječi.',
    },
    {
      id: 'q-aps-5',
      topicId: 'hr-apsurdi',
      kind: 'two_lies',
      prompt: 'Pronađi JEDNU istinitu tvrdnju o hrvatskim rekordima:',
      options: [
        'Najveća ikad napravljena kravata na svijetu bila je duga 808 metara i omotana oko pulske Arene.',
        'Hrvatska je jedina zemlja u EU u kojoj je zabranjeno voziti u japankama po autocesti.',
        'Prvi semafor u Europi postavljen je na Trgu bana Jelačića 1899.',
      ],
      correctIndex: 0,
      hints: [
        'Događaj iz 2003. godine gledao je cijeli svijet.',
        'Crvena tkanina težila je 800 kilograma oko rimskog amfiteatra.',
      ],
      explanation:
        'Kravata oko pulske Arene iz 2003. bila je duga 808 m i ušla je u Guinnessovu knjigu rekorda.',
    },
    {
      id: 'q-aps-6',
      topicId: 'hr-apsurdi',
      kind: 'choice',
      prompt:
        'Koja slavna ulica u Zagrebu je kraća od 50 metara, ali je jedna od najpoznatijih?',
      options: ['Ilica', 'Krvavi most', 'Savska cesta', 'Vukovarska'],
      correctIndex: 1,
      hints: [
        'Povezuje Tkalčićevu i Radićevu ulicu.',
        'Nekad je tu stvarno bio drveni most preko potoka Medveščaka.',
      ],
      explanation:
        'Krvavi most danas je kratka pješačka ulica nazvana po srednjovjekovnim sukobima Kaptola i Gradeca.',
    },
    {
      id: 'q-aps-7',
      topicId: 'hr-apsurdi',
      kind: 'choice',
      prompt: 'Što u starom zagrebačkom žargonu znači "špancirati se"?',
      options: [
        'Švercati se u tramvaju',
        'Lagano šetati bez žurbe',
        'Svađati se sa susjedom',
        'Popravljati bicikl',
      ],
      correctIndex: 1,
      hints: [
        'Varaždin po toj riječi ima svoj najpoznatiji ljetni festival.',
        'Dolazi iz njemačkog "spazieren".',
      ],
      explanation:
        'Špancirati znači lagano šetati i uživati, odakle dolazi i varaždinski Špancirfest.',
    },

    // 2. Hrana, piće i kafana (7)
    {
      id: 'q-hra-1',
      topicId: 'hrana-pice',
      kind: 'choice',
      prompt:
        'Koja legendarna hrvatska mješavina začina je nastala 1959. u Koprivnici pod vodstvom Zlate Bartl?',
      options: ['Fant', 'Vegeta', 'Ajvar', 'Kulenova seka'],
      correctIndex: 1,
      hints: [
        'Plava vrećica s nasmijanim kuharom koju ima svaka balkanska kuhinja.',
        'Izvozi se u više od 40 zemalja svijeta.',
      ],
      explanation:
        'Zlata Bartl, poznata kao "Teta Vegeta", stvorila je Vegetu u Podravkinom laboratoriju 1959.',
    },
    {
      id: 'q-hra-2',
      topicId: 'hrana-pice',
      kind: 'choice',
      prompt:
        'Što točno naručuješ u dalmatinskom kafiću kad kažeš "produžena s hladnim"?',
      options: [
        'Veliki čaj s ledom',
        'Duži espresso s hladnim mlijekom',
        'Gemišt u visokoj čaši',
        'Dvostruku tursku kavu i čašu vode',
      ],
      correctIndex: 1,
      hints: [
        'Riječ je o najčešćoj jutarnjoj kavi na terasama.',
        '"Hladno" se odnosi na mlijeko, ne na led.',
      ],
      explanation:
        'Produžena s hladnim je duži espresso s dodatkom hladnog mlijeka.',
    },
    {
      id: 'q-hra-3',
      topicId: 'hrana-pice',
      kind: 'type',
      prompt:
        'Kako se zove tradicionalni dubrovački kremasti desert od jaja i karamela, sličan crème brûléeu?',
      accepted: ['rozata', 'rožata', 'rozada'],
      displayAnswer: 'Rožata',
      hints: [
        'Ime je dobila po likeru od ruže (rozulinu).',
        'Počinje na R i ima 6 slova.',
      ],
      explanation:
        'Dubrovačka rožata svoj prepoznatljiv miris duguje likeru od latica ruže.',
    },
    {
      id: 'q-hra-4',
      topicId: 'hrana-pice',
      kind: 'two_lies',
      prompt: 'Koja je JEDINA istinita tvrdnja o hrani i piću u Hrvatskoj?',
      options: [
        'Bijeli tartuf težak 1,31 kg pronađen u Istri 1999. ušao je u Guinnessovu knjigu rekorda.',
        'Cedevita je izvorno izmišljena kao lijek protiv morske bolesti na trajektima.',
        'Paški sir smije se po zakonu raditi samo ako bura puše najmanje 100 km/h.',
      ],
      correctIndex: 0,
      hints: [
        'Pronašao ga je Giancarlo Zigante sa svojom kujicom Dianom kraj Buja.',
        'Riječ je o najskupljoj gljivi na svijetu.',
      ],
      explanation:
        'Ziganteov istarski bijeli tartuf od 1,31 kg godinama je držao Guinnessov svjetski rekord.',
    },
    {
      id: 'q-hra-5',
      topicId: 'hrana-pice',
      kind: 'choice',
      prompt: 'Što je u Slavoniji i Zagorju "škropec"?',
      options: [
        'Jako mali gemišt s puno mineralne, jedva kap vina',
        'Domaći čvarak pečen u mlijeku',
        'Prvi pljusak za vrijeme berbe',
        'Velika čaša čistog bijelog vina',
      ],
      correctIndex: 0,
      hints: [
        'Pije se kad moraš voziti ili si već na petom gemištu.',
        'Vina ima samo koliko da "poškropi" vodu.',
      ],
      explanation:
        'Škropec je lagani gemišt u kojem dominira mineralna voda s tek malo vina.',
    },
    {
      id: 'q-hra-6',
      topicId: 'hrana-pice',
      kind: 'choice',
      prompt: 'Od čega se radi istarska rakija biska?',
      options: [
        'Od smokava i rogača',
        'Od listova bijele imele',
        'Od divljeg pelina i meda',
        'Od zelenih oraha',
      ],
      correctIndex: 1,
      hints: [
        'Recept navodno potječe još od starih Kelta, a proslavio ju je Hum.',
        'Glavni sastojak je parazitska biljka pod kojom se ljudi ljube za Božić.',
      ],
      explanation:
        'Biska je tradicionalna istarska rakija od komovice, listova imele i ljekovitog bilja.',
    },
    {
      id: 'q-hra-7',
      topicId: 'hrana-pice',
      kind: 'type',
      prompt:
        'Kako se zove popularna splitska ili dalmatinska verzija pizze, zapravo pogača punjena slanim srdelama, lukom i rajčicom s otoka Visa?',
      accepted: [
        'komiska pogaca',
        'komiška pogača',
        'viska pogaca',
        'viška pogača',
      ],
      displayAnswer: 'Komiška pogača',
      hints: [
        'Nosi ime po ribarskom gradiću na zapadnoj strani otoka Visa.',
        'Dvije riječi: K... pogača (priznaje se i Viška).',
      ],
      explanation:
        'Komiška pogača (s rajčicom) i Viška pogača (bez rajčice) dva su vječna rivala otoka Visa.',
    },

    // 3. Jadran, otoci i gradovi (7)
    {
      id: 'q-jad-1',
      topicId: 'jadran',
      kind: 'choice',
      prompt:
        'Koji je hrvatski otok poznat kao "najsunčaniji otok" s prosječno više od 2.700 sunčanih sati godišnje?',
      options: ['Krk', 'Hvar', 'Korčula', 'Rab'],
      correctIndex: 1,
      hints: [
        'Poznat i po poljima lavande i noćnom životu.',
        'Ime ima samo 4 slova.',
      ],
      explanation:
        'Hvar godinama slovi za najsunčaniji hrvatski otok, čak je nekoć nudio besplatan boravak ako padne snijeg.',
    },
    {
      id: 'q-jad-2',
      topicId: 'jadran',
      kind: 'choice',
      prompt:
        'U kojem gradu se nalazi najstarije javno kazalište u Europi osnovano 1612. godine?',
      options: ['Dubrovnik', 'Zadar', 'Hvar', 'Šibenik'],
      correctIndex: 2,
      hints: [
        'Nalazi se na gornjem katu starog Arsenala.',
        'Na istom je otoku koji je najpoznatiji po suncu i lavandi.',
      ],
      explanation:
        'Hvarsko kazalište iz 1612. bilo je prvo komunalno kazalište u Europi otvoreno i pučanima i plemićima.',
    },
    {
      id: 'q-jad-3',
      topicId: 'jadran',
      kind: 'type',
      prompt:
        'Koji hrvatski grad ima "Pozdrav Suncu" i "Morske orgulje" na svojoj rivi?',
      accepted: ['zadar'],
      displayAnswer: 'Zadar',
      hints: [
        'Alfred Hitchcock je tamo navodno gledao najljepši zalazak sunca na svijetu.',
        'Sjedište je zadarske županije u sjevernoj Dalmaciji.',
      ],
      explanation:
        'Arhitekt Nikola Bašić projektirao je i Morske orgulje i Pozdrav Suncu na zadarskoj rivi.',
    },
    {
      id: 'q-jad-4',
      topicId: 'jadran',
      kind: 'two_lies',
      prompt: 'Jedna od ove tri tvrdnje o Jadranu je 100% ISTINITA. Koja?',
      options: [
        'Otok Galešnjak kod Pašmana prirodno ima gotovo savršen oblik srca.',
        'Na otoku Mljetu uopće nema cesta ni automobila, samo bicikli.',
        'Pelješki most je najviši most na svijetu iznad morske razine.',
      ],
      correctIndex: 0,
      hints: [
        'Svijet ga je otkrio 2009. preko Google Eartha pred Valentinovo.',
        'Zovu ga "Otok ljubavi".',
      ],
      explanation:
        'Galešnjak u Pašmanskom kanalu jedan je od rijetkih prirodnih otoka u obliku srca na svijetu.',
    },
    {
      id: 'q-jad-5',
      topicId: 'jadran',
      kind: 'choice',
      prompt:
        'Koji je naš otok najveći po površini (nakon najnovijih mjerenja izjednačen na samom vrhu s Krkom)?',
      options: ['Brač', 'Cres', 'Korčula', 'Dugi otok'],
      correctIndex: 1,
      hints: [
        'Dijeli površinu od oko 405,78 km² sa svojim susjedom u Kvarneru.',
        'Poznat je po bjeloglavim supovima i Vranskom jezeru na otoku.',
      ],
      explanation:
        'Cres i Krk imaju gotovo identičnu površinu (405,78 km²) i dijele prvo mjesto najvećih hrvatskih otoka.',
    },
    {
      id: 'q-jad-6',
      topicId: 'jadran',
      kind: 'choice',
      prompt:
        'Gdje se nalazi čuveni "Zlatni rat", plaža čiji vrh mijenja smjer ovisno o vjetru i valovima?',
      options: ['Bol na Braču', 'Makarska', 'Baška na Krku', 'Lopar na Rabu'],
      correctIndex: 0,
      hints: [
        'Nalazi se na južnoj strani najvećeg dalmatinskog otoka.',
        'Mjesto ima ime od samo tri slova.',
      ],
      explanation:
        'Zlatni rat u Bolu na otoku Braču najfotografiranija je plaža na Jadranu.',
    },
    {
      id: 'q-jad-7',
      topicId: 'jadran',
      kind: 'choice',
      prompt:
        'Koji je jedini hrvatski grad čiji se stari centar doslovno nalazi unutar antičke rimske carske palače?',
      options: ['Pula', 'Split', 'Trogir', 'Solin'],
      correctIndex: 1,
      hints: [
        'Car Dioklecijan ju je sagradio za svoju mirovinu oko 300. godine.',
        'U njoj su Peristil, Vestibul i Podrumi.',
      ],
      explanation:
        'Dioklecijanova palača čini živu povijesnu jezgru Splita u kojoj ljudi i danas stanuju.',
    },

    // 4. Glazba, film i trash (7)
    {
      id: 'q-pop-1',
      topicId: 'pop-muzika',
      kind: 'choice',
      prompt:
        'Koja je hrvatska grupa 1989. pobijedila na Eurosongu (tada za Jugoslaviju) s pjesmom "Rock Me"?',
      options: ['Novi fosili', 'Riva', 'Magazin', 'Tajči'],
      correctIndex: 1,
      hints: [
        'Grupa je bila iz Zadra, a pjevačica je Emilija Kokić.',
        'Ime benda je ista riječ kao šetnica uz more.',
      ],
      explanation:
        'Zadarska grupa Riva pobijedila je u Lausannei 1989. i dovela Eurosong 1990. u Zagreb.',
    },
    {
      id: 'q-pop-2',
      topicId: 'pop-muzika',
      kind: 'choice',
      prompt:
        'Koji je grad glumio "King’s Landing" (Kraljev Grudobran) u seriji Igra prijestolja?',
      options: ['Šibenik', 'Dubrovnik', 'Zadar', 'Rovinj'],
      correctIndex: 1,
      hints: [
        'Scena "Shame! Shame!" snimana je na čuvenim jezuitskim stubama.',
        'Zidine ovog grada svi prepoznaju na prvu.',
      ],
      explanation:
        'Dubrovnik je bio glavna lokacija za King’s Landing kroz većinu sezona Igre prijestolja.',
    },
    {
      id: 'q-pop-3',
      topicId: 'pop-muzika',
      kind: 'type',
      prompt:
        'Dovršite stih jednog od najvećih hrvatskih karaoke hitova: "Cesarica... cijeli život moje tvoje je, srce moje..." — tko pjeva Cesaricu?',
      accepted: ['oliver', 'oliver dragojevic', 'oliver dragojević'],
      displayAnswer: 'Oliver Dragojević',
      hints: [
        'Legendarni pjevač iz Vele Luke na Korčuli.',
        'Napisao ju je Gibonni za njega 1993.',
      ],
      explanation:
        'Cesarica u izvedbi Olivera Dragojevića osvojila je prve Porine za pjesmu godine i hit godine.',
    },
    {
      id: 'q-pop-4',
      topicId: 'pop-muzika',
      kind: 'choice',
      prompt:
        'Koji hrvatski izvođač je 2024. osvojio 2. mjesto na Eurosongu (i 1. mjesto publike!) s pjesmom "Rim Tim Tagi Dim"?',
      options: ['Let 3', 'Baby Lasagna', 'Damir Kedžo', 'Mia Dimšić'],
      correctIndex: 1,
      hints: [
        'Pravo ime mu je Marko Purišić i dolazi iz Umaga.',
        'U spotu i nastupu čipka i mačke su glavne zvijezde.',
      ],
      explanation:
        'Baby Lasagna je osvojio televoting diljem Europe i ostvario najbolji hrvatski rezultat od samostalnosti.',
    },
    {
      id: 'q-pop-5',
      topicId: 'pop-muzika',
      kind: 'two_lies',
      prompt:
        'Pronađi JEDNU istinitu tvrdnju iz hrvatske filmske i TV povijesti:',
      options: [
        'Dušan Vukotić je 1962. osvojio Oscara za crtani film "Surogat" — prvi neamerički animirani Oscar u povijesti.',
        'Film "Tko pjeva zlo ne misli" izvorno je sniman na engleskom za Hollywood.',
        'Profesor Baltazar je u originalu bio pas detektiv prije nego što su ga nacrtali kao izumitelja.',
      ],
      correctIndex: 0,
      hints: [
        'Film je trajao 10 minuta i došao je iz slavne Zagrebačke škole crtanog filma.',
        'Glavni junak napuhuje cijeli svoj svijet na plaži.',
      ],
      explanation:
        '"Surogat" Dušana Vukotića donio je 1962. prvog Oscara za animirani film izvan SAD-a.',
    },
    {
      id: 'q-pop-6',
      topicId: 'pop-muzika',
      kind: 'choice',
      prompt:
        'U kultnom filmu "Tko pjeva zlo ne misli", kako se zove šarmantni gospodin koji pjeva "Marijana" i zavodi gospođu Anu?',
      options: [
        'Gospodin Fulir',
        'Gospodin Franjo',
        'Gospodin Šafranek',
        'Gospodin Babić',
      ],
      correctIndex: 0,
      hints: [
        'Glumio ga je Relja Bašić.',
        'Prezime mu je postalo sinonim za uglađenog šarmera i lažljivca.',
      ],
      explanation:
        'Ernest Fulir (Relja Bašić) jedan je od najcitiranijih likova hrvatske kinematografije.',
    },
    {
      id: 'q-pop-7',
      topicId: 'pop-muzika',
      kind: 'choice',
      prompt:
        'Koji bend je na Eurosong 2023. došao u Liverpool s traktorom i pjesmom "Mama ŠČ!"?',
      options: ['Hladno pivo', 'Let 3', 'Psihomodo pop', 'Dubioza kolektiv'],
      correctIndex: 1,
      hints: [
        'Legendarni riječki rock provokatori s brkovima.',
        'Ime ima riječ od 3 slova i jedan broj.',
      ],
      explanation:
        'Riječki Let 3 osvojio je publiku diljem Europe upečatljivim nastupom s "Mama ŠČ!".',
    },

    // 5. Sport i navijačke legende (7)
    {
      id: 'q-spo-1',
      topicId: 'sport-drama',
      kind: 'choice',
      prompt:
        'Tko je 2001. osvojio Wimbledon s pozivnicom (wild card) kao 125. tenisač svijeta?',
      options: [
        'Marin Čilić',
        'Goran Ivanišević',
        'Ivan Ljubičić',
        'Borna Ćorić',
      ],
      correctIndex: 1,
      hints: [
        'Doček na splitskoj Rivi bio je jedan od najluđih u povijesti sporta.',
        'Jedini osvajač Wimbledona s pozivnicom ikad.',
      ],
      explanation:
        'Goran Ivanišević osvojio je Wimbledon 2001. u epskom petom setu protiv Patricka Raftera.',
    },
    {
      id: 'q-spo-2',
      topicId: 'sport-drama',
      kind: 'type',
      prompt:
        'Koji hrvatski nogometaš je 2018. osvojio Zlatnu loptu (Ballon d’Or) i prekinuo 10-godišnju dominaciju Messija i Ronalda?',
      accepted: ['luka modric', 'luka modrić', 'modric', 'modrić'],
      displayAnswer: 'Luka Modrić',
      hints: ['Kapetan Vatrenih i legenda Real Madrida.', 'Nosi broj 10.'],
      explanation:
        'Luka Modrić je 2018. objedinio Zlatnu loptu, FIFA The Best i UEFA nagradu za najboljeg igrača.',
    },
    {
      id: 'q-spo-3',
      topicId: 'sport-drama',
      kind: 'choice',
      prompt:
        'Koliko je olimpijskih medalja u alpskom skijanju osvojila Janica Kostelić?',
      options: [
        '4 (3 zlata, 1 srebro)',
        '6 (4 zlata, 2 srebra)',
        '5 (5 zlata)',
        '3 (2 zlata, 1 bronca)',
      ],
      correctIndex: 1,
      hints: [
        'U Salt Lake Cityju 2002. osvojila je sama četiri medalje, a u Torinu još dvije.',
        'Četiri su zlatne, dvije srebrne.',
      ],
      explanation:
        'Janica Kostelić osvojila je 4 olimpijska zlata i 2 srebra — najviše od svih skijašica u povijesti.',
    },
    {
      id: 'q-spo-4',
      topicId: 'sport-drama',
      kind: 'choice',
      prompt:
        'Protiv koje reprezentacije je Hrvatska igrala finale Svjetskog nogometnog prvenstva 2018. u Moskvi?',
      options: ['Engleske', 'Francuske', 'Argentine', 'Belgije'],
      correctIndex: 1,
      hints: [
        'Utakmica je završila 4:2, a Perišić i Mandžukić zabili su za Hrvatsku.',
        'Plavi dresovi i Kylian Mbappé.',
      ],
      explanation:
        'Hrvatska je 2018. osvojila povijesno srebro nakon finala protiv Francuske na Lužnjikiju.',
    },
    {
      id: 'q-spo-5',
      topicId: 'sport-drama',
      kind: 'two_lies',
      prompt: 'Pronađi JEDNU istinitu sportsku činjenicu:',
      options: [
        'Janica Kostelić je na Sljemenu 2006. odvozila gotovo cijelu drugu vožnju bez jednog štapa i rukavice i završila treća.',
        'Hrvatska nikad nije dobila utakmicu na penale na Svjetskim prvenstvima.',
        'Dražen Petrović je u NBA karijeri igrao isključivo za Chicago Bullse.',
      ],
      correctIndex: 0,
      hints: [
        'Bilo je to na njen rođendan, 5. siječnja, pred punim Sljemenom.',
        'Rukom je golom udarala kolce na minus temperaturi.',
      ],
      explanation:
        'Janica je na Sljemenu 2006. izgubila štap i rukavicu na samom startu, odvozila bez njih i uzela postolje.',
    },
    {
      id: 'q-spo-6',
      topicId: 'sport-drama',
      kind: 'choice',
      prompt: 'Koji je nadimak nosio košarkaški virtuoz Dražen Petrović?',
      options: [
        'Košarkaški Mozart',
        'Dalmatinski orao',
        'Čarobnjak iz Zagreba',
        'Profesor trice',
      ],
      correctIndex: 0,
      hints: [
        'Povezuje ga s jednim slavnim austrijskim skladateljem.',
        'Zbog elegancije i genijalnosti s loptom.',
      ],
      explanation:
        'Dražen Petrović dobio je nadimak "Košarkaški Mozart" zbog nevjerojatne tehnike i radne etike.',
    },
    {
      id: 'q-spo-7',
      topicId: 'sport-drama',
      kind: 'choice',
      prompt:
        'U kojem gradu se svake godine u kolovozu trči viteška igra Sinjska alka?',
      options: ['Knin', 'Sinj', 'Imotski', 'Trilj'],
      correctIndex: 1,
      hints: [
        'Odgovor se doslovno skriva u nazivu same igre.',
        'Cetinska krajina, pogodak "u sridu" donosi 3 punta.',
      ],
      explanation:
        'Sinjska alka trči se u Sinju od 1715. godine i pod zaštitom je UNESCO-a.',
    },

    // 6. Procjene i lude brojke (7 — ALL ESTIMATE!)
    {
      id: 'q-est-1',
      topicId: 'cijene-brojke',
      kind: 'estimate',
      prompt:
        'Koliko otoka, otočića i hridi ukupno ima hrvatski dio Jadrana (službena brojka)?',
      answer: 1244,
      unit: 'otoka',
      min: 100,
      max: 3000,
      hints: [
        'Često se govori "zemlja tisuću otoka", ali ih je zapravo nešto više od tisuću.',
        'Brojka je između 1.150 i 1.350.',
      ],
      explanation:
        'Hrvatski Jadran ima točno 1.244 otoka, otočića, hridi i grebena (od čega je ~50 stalno naseljeno).',
    },
    {
      id: 'q-est-2',
      topicId: 'cijene-brojke',
      kind: 'estimate',
      prompt: 'Koliko je metara dug Pelješki most?',
      answer: 2404,
      unit: 'm',
      min: 500,
      max: 6000,
      hints: [
        'Nešto više od 2 kilometra.',
        'Točno između 2.200 i 2.600 metara.',
      ],
      explanation:
        'Pelješki most dug je 2.404 metra i povezuje kopno kod Komarne s poluotokom Pelješcem.',
    },
    {
      id: 'q-est-3',
      topicId: 'cijene-brojke',
      kind: 'estimate',
      prompt:
        'Koje je godine Hrvatska službeno uvela euro i oprostila se od kune?',
      answer: 2023,
      unit: 'god.',
      min: 2010,
      max: 2026,
      hints: [
        'Dogodilo se na samu Novu godinu, nedavno.',
        'Bila je to ista godina kad je Hrvatska ušla u Schengen.',
      ],
      explanation:
        '1. siječnja 2023. euro je postao službena valuta (po fiksnom tečaju 7,53450 kn).',
    },
    {
      id: 'q-est-4',
      topicId: 'cijene-brojke',
      kind: 'estimate',
      prompt:
        'Koliko je metara visok najviši vrh Hrvatske, vrh Dinara (Sinjal)?',
      answer: 1831,
      unit: 'm',
      min: 800,
      max: 3000,
      hints: [
        'Nešto je ispod 2.000 metara.',
        'Između 1.750 i 1.900 metara nadmorske visine.',
      ],
      explanation: 'Sinjal na Dinari visok je točno 1.831 metar.',
    },
    {
      id: 'q-est-5',
      topicId: 'cijene-brojke',
      kind: 'estimate',
      prompt:
        'Koliko otprilike kilometara ima autocestom A1 od Zagreba (Lučko) do Splita (Dugopolje)?',
      answer: 380,
      unit: 'km',
      min: 150,
      max: 700,
      hints: [
        'Prosječna vožnja traje oko 3 i pol do 4 sata bez gužve kod Svetog Roka.',
        'Između 350 i 420 kilometara.',
      ],
      explanation:
        'Dionica A1 od Lučkog do izlaza Dugopolje za Split iznosi oko 380 km.',
    },
    {
      id: 'q-est-6',
      topicId: 'cijene-brojke',
      kind: 'estimate',
      prompt: 'Koliko ukupno jezera čini Nacionalni park Plitvička jezera?',
      answer: 16,
      unit: 'jezera',
      min: 4,
      max: 50,
      hints: [
        'Dijele se na 12 Gornjih i 4 Donja jezera.',
        'Broj je između 12 i 20.',
      ],
      explanation:
        'Plitvice čini točno 16 kaskadno povezanih jezera (12 Gornjih i 4 Donja).',
    },
    {
      id: 'q-est-7',
      topicId: 'cijene-brojke',
      kind: 'estimate',
      prompt:
        'Koliko je sekundi dugačka najkraća vožnja uspinjačom na svijetu — zagrebačkom uspinjačom?',
      answer: 64,
      unit: 'sek.',
      min: 15,
      max: 240,
      hints: [
        'Pruga je duga svega 66 metara — jedva jedna minuta vožnje.',
        'Između 55 i 75 sekundi.',
      ],
      explanation:
        'Zagrebačka uspinjača prelazi svojih 66 metara za točno 64 sekunde.',
    },

    // 7. Izumi i tko je prvi (7)
    {
      id: 'q-izu-1',
      topicId: 'izumi-svijet',
      kind: 'type',
      prompt:
        'Koji je genij rođen u Smiljanu u Lici 1856. podario svijetu izmjeničnu struju i indukcijski motor?',
      accepted: ['nikola tesla', 'tesla'],
      displayAnswer: 'Nikola Tesla',
      hints: [
        'Danas po njemu nosi ime najpoznatiji proizvođač električnih automobila.',
        'Njegov lik bio je i na kovanicama hrvatskog eura.',
      ],
      explanation:
        'Nikola Tesla rođen je u Smiljanu 1856., a njegovi patenti izmjenične struje pokreću moderni svijet.',
    },
    {
      id: 'q-izu-2',
      topicId: 'izumi-svijet',
      kind: 'choice',
      prompt: 'Što je 1906. u Zagrebu izumio Slavoljub Penkala?',
      options: [
        'Mehaničku olovku i nalivpero s čvrstom tintom',
        'Prvu električnu žarulju',
        'Padobran s pravokutnim krilom',
        'Prvi radijski odašiljač',
      ],
      correctIndex: 0,
      hints: [
        'Njegovo prezime i danas u govoru koristimo za kemijsku olovku.',
        'Tvornica TOZ u Zagrebu desetljećima je čuvala tu tradiciju.',
      ],
      explanation:
        'Slavoljub Penkala patentirao je mehaničku olovku (penkalu) 1906., a imao je preko 80 izuma.',
    },
    {
      id: 'q-izu-3',
      topicId: 'izumi-svijet',
      kind: 'choice',
      prompt:
        'Tko je još 1595. nacrtao i navodno osobno isprobao prvi funkcionalni padobran (Homo Volans)?',
      options: [
        'Ruđer Bošković',
        'Faust Vrančić',
        'Ivan Vučetić',
        'Marin Getaldić',
      ],
      correctIndex: 1,
      hints: [
        'Rođen je u Šibeniku, a na otoku Prviću ima svoj muzej.',
        'Ime mu dijeli s poznatim Goetheovim likom.',
      ],
      explanation:
        'Šibenčanin Faust Vrančić objavio je crtež "Letećeg čovjeka" u svom djelu Machinae Novae.',
    },
    {
      id: 'q-izu-4',
      topicId: 'izumi-svijet',
      kind: 'choice',
      prompt:
        'Koji je Hvaranin u Argentini krajem 19. stoljeća izumio moderni sustav identifikacije otiscima prstiju (daktiloskopiju)?',
      options: [
        'Ivan Vučetić',
        'Andrija Mohorovičić',
        'Josip Belušić',
        'Franjo Hanaman',
      ],
      correctIndex: 0,
      hints: [
        'Policija diljem svijeta preuzela je njegovu metodu za rješavanje prvog ubojstva pomoću otiska.',
        'Prezime mu počinje na V.',
      ],
      explanation:
        'Ivan Vučetić (Juan Vucetich), rođen na Hvaru, razvio je daktiloskopiju 1891. u Argentini.',
    },
    {
      id: 'q-izu-5',
      topicId: 'izumi-svijet',
      kind: 'choice',
      prompt:
        'Koji poznati antibiotik širokog spektra su 1980. u Zagrebu (u Plivi) otkrili hrvatski znanstvenici?',
      options: ['Penicilin', 'Sumamed (azitromicin)', 'Aspirin', 'Ibuprofen'],
      correctIndex: 1,
      hints: [
        'Pije se samo 3 dana po jedna tableta i zna ga svaka kućna ljekarna.',
        'Počinje na S.',
      ],
      explanation:
        'Plivin istraživački tim (Đokić, Kobrehel, Radobolja, Tamburašev) patentirao je azitromicin / Sumamed 1980.',
    },
    {
      id: 'q-izu-6',
      topicId: 'izumi-svijet',
      kind: 'two_lies',
      prompt: 'Jedna od ove tri tvrdnje o izumima je ISTINITA. Koja?',
      options: [
        'Hidroelektrana Jaruga na Krki proradila je samo dva dana nakon one na Nijagarinim slapovima 1895.',
        'Prvi moderni mobitel sklopljen je u Rijeci 1978. za brodogradilište.',
        'MP3 format dobio je ime po tri programera iz Osijeka.',
      ],
      correctIndex: 0,
      hints: [
        'Šibenik je zahvaljujući tome dobio javnu električnu rasvjetu prije mnogih svjetskih metropola.',
        'Bila je to druga izmjenična hidroelektrana na svijetu.',
      ],
      explanation:
        'HE Jaruga na rijeci Krki pustila je izmjeničnu struju u Šibenik 28. kolovoza 1895.',
    },
    {
      id: 'q-izu-7',
      topicId: 'izumi-svijet',
      kind: 'choice',
      prompt:
        'Iz kojeg je hrvatskog grada bila prva tvornica torpeda na svijetu u 19. stoljeću?',
      options: ['Rijeka', 'Split', 'Dubrovnik', 'Pula'],
      correctIndex: 0,
      hints: [
        'Tamo je Ivan Lupis razvio ideju koju je usavršio Robert Whitehead.',
        'Kvarnerski lučki grad.',
      ],
      explanation:
        'U Rijeci je 1866. nastao prvi samohodni torpedo, a lansirna rampa stoji i danas.',
    },

    // 8. Vizualna i likovna runda (7 — ALL IMAGE / VISUAL!)
    {
      id: 'q-vis-1',
      topicId: 'vizualno',
      kind: 'image',
      visualId: 'vis-island-brac',
      prompt:
        'Prepoznaj ovaj hrvatski otok po njegovoj karakterističnoj silueti i poznatom špicu na jugu!',
      options: [
        { label: 'Brač' },
        { label: 'Hvar' },
        { label: 'Krk' },
        { label: 'Vis' },
      ],
      correctIndex: 0,
      hints: [
        'Crveni špic na dnu predstavlja najpoznatiju plažu u Hrvatskoj.',
        'Ime ima 4 slova i poznato je po bijelom kamenu.',
      ],
      explanation:
        'Silueta prikazuje otok Brač s istaknutim rtom Zlatni rat u Bolu.',
    },
    {
      id: 'q-vis-2',
      topicId: 'vizualno',
      kind: 'image',
      visualId: 'vis-island-pag',
      prompt:
        'Ovaj duguljasti, razvedeni otok poznat je po čipki, siru, soli i "mjesečevoj površini". Koji je?',
      options: [
        { label: 'Korčula' },
        { label: 'Pag' },
        { label: 'Mljet' },
        { label: 'Rab' },
      ],
      correctIndex: 1,
      hints: [
        'Na njemu se nalazi i poznata party plaža Zrće.',
        'Ime ima samo tri slova.',
      ],
      explanation: 'Otok Pag ima jednu od najrazvedenijih obala na Jadranu.',
    },
    {
      id: 'q-vis-3',
      topicId: 'vizualno',
      kind: 'image',
      visualId: 'vis-arena',
      prompt:
        'Koji poznati spomenik u Hrvatskoj prikazuje ova silueta (jedini rimski amfiteatar s potpuno sačuvana sva 4 tornja)?',
      options: [
        { label: 'Dioklecijanova palača' },
        { label: 'Pulska Arena' },
        { label: 'Dubrovačke zidine' },
        { label: 'Crkva sv. Donata' },
      ],
      correctIndex: 1,
      hints: [
        'Nalazi se u najvećem istarskom gradu.',
        'U njemu se ljeti održava čuveni filmski festival i koncerti.',
      ],
      explanation:
        'Pulska Arena šesti je najveći rimski amfiteatar na svijetu i najpoznatiji simbol Pule.',
    },
    {
      id: 'q-vis-4',
      topicId: 'vizualno',
      kind: 'image',
      visualId: 'vis-cravat',
      prompt:
        'Ovaj modni predmet dobio je ime po Hrvatima ("à la croate") u 17. stoljeću u Francuskoj. Kada se obilježava Dan kravate?',
      options: [
        { label: '18. listopada' },
        { label: '1. svibnja' },
        { label: '30. svibnja' },
        { label: '14. veljače' },
      ],
      correctIndex: 0,
      hints: [
        'Obilježava se u jesen, u listopadu.',
        'Na taj dan 2003. omotana je velika kravata oko pulske Arene.',
      ],
      explanation:
        '18. listopada obilježava se Svjetski dan kravate u čast instalacije oko pulske Arene.',
    },
    {
      id: 'q-vis-5',
      topicId: 'vizualno',
      kind: 'image',
      visualId: 'vis-trams',
      prompt:
        'Osim Zagreba, koji je JEDINI drugi grad u Hrvatskoj koji danas ima tramvajski promet?',
      options: [
        { label: 'Rijeka' },
        { label: 'Split' },
        { label: 'Osijek' },
        { label: 'Varaždin' },
      ],
      correctIndex: 2,
      hints: [
        'Nalazi se na istoku Hrvatske, na rijeci Dravi.',
        'Njegov konjski tramvaj krenuo je čak 1884., prije zagrebačkog!',
      ],
      explanation:
        'Osijek je jedini drugi hrvatski grad s tramvajem (i to s tradicijom još od 1884.).',
    },
    {
      id: 'q-vis-6',
      topicId: 'vizualno',
      kind: 'image',
      visualId: 'vis-sea-organ',
      prompt:
        'Na slici su kamene stepenice koje sviraju glazbu pomoću morskih valova. Koliko cijevi (svirala) imaju Morske orgulje u Zadru?',
      options: [
        { label: '12 cijevi' },
        { label: '35 cijevi' },
        { label: '88 cijevi' },
        { label: '100 cijevi' },
      ],
      correctIndex: 1,
      hints: [
        'Ima ih znatno manje od tipki na klaviru (88).',
        'Raspoređene su u 7 skupina po 5 cijevi.',
      ],
      explanation:
        'Morske orgulje imaju 35 polietilenskih cijevi ugođenih u dalmatinske klapske akorde.',
    },
    {
      id: 'q-vis-7',
      topicId: 'vizualno',
      kind: 'image',
      prompt:
        'Koji lik iz naše igre Kviz na Eks ima moto "Zna odgovor, ali mu je svejedno"? Odaberi sliku!',
      options: [
        {
          label: 'Ljuti Feferon',
          imageUrl: '/games/build/art/quiz/ljuti-feferon.webp',
        },
        {
          label: 'Kiseli Krastavac',
          imageUrl: '/games/build/art/quiz/kiseli-krastavac.webp',
        },
        {
          label: 'Slatki Muljator',
          imageUrl: '/games/build/art/quiz/slatki-muljator.webp',
        },
        {
          label: 'Hladni Špricer',
          imageUrl: '/games/build/art/quiz/hladni-spricer.webp',
        },
      ],
      correctIndex: 1,
      hints: [
        'Na portretu mu iznad glave lebdi mali kišni oblačić.',
        'U ruci drži vilicu s jednim zelenim povrćem.',
      ],
      explanation:
        'Kiseli Krastavac je naš dežurni melankolični mudrac iz ekipe okusa.',
    },
  ],
}
