// ============================================================
// Kviz na Eks starter deck (HR) — 11 topics, 154 questions, 5 formats & 6 presets
// ============================================================
//
// Mixes multiple choice, 2 Lies & 1 Truth, closest estimate, accent-insensitive
// typed answers, and offline visual clues (regular + harder Croatian pack).

import { QUIZ_QUESTIONS_HR_HARD } from './content-hr-hard'
import { QUIZ_TOPICS_HR } from './topics'
import type { QuizDeck } from './types'

export const QUIZ_DECK_HR: QuizDeck = {
  id: 'hr-starter',
  locale: 'hr',
  title: 'Hrvatski i svjetski party miks',
  topics: QUIZ_TOPICS_HR,
  questions: [
    // 1. Hrvatski apsurdi i zakoni (7)
    {
      id: 'q-aps-1',
      topicId: 'hr-apsurdi',
      kind: 'choice',
      tags: ['croatia', 'guinness', 'party'],
      prompt:
        'Koji hrvatski grad službeno nosi titulu najmanjeg grada na svijetu?',
      options: ['Grožnjan', 'Hum', 'Motovun', 'Nin'],
      correctIndex: 1,
      hints: [
        'Nalazi se u središnjoj Istri i ima samo dvije ulice.',
        'Ime ima tri slova i počinje na H.',
      ],
      explanation:
        'Hum u Istri ima oko 30 stanovnika i upisan je kao najmanji grad na svijetu.',
    },
    {
      id: 'q-aps-2',
      topicId: 'hr-apsurdi',
      kind: 'two_lies',
      tags: ['croatia', 'party'],
      prompt:
        'Dvije tvrdnje su izmišljene, a jedna je stvarna hrvatska činjenica. Koja?',
      options: [
        'U Hrvatskoj postoji službeni muzej posvećen isključivo prekinutim ljubavnim vezama.',
        'U Splitu je zakonom zabranjeno jesti sladoled na Peristilu nakon 22 sata.',
        'Zagreb ima više tramvajskih linija nego Beč i Prag zajedno.',
      ],
      correctIndex: 0,
      hints: [
        'Prava lokacija nalazi se na zagrebačkom Gornjem gradu.',
        'Među izlošcima su sjekira za namještaj, vjenčanica i pisma bivših.',
      ],
      explanation:
        'Muzej prekinutih veza u Zagrebu osvojio je nagradu za najinovativniji europski muzej.',
    },
    {
      id: 'q-aps-3',
      topicId: 'hr-apsurdi',
      kind: 'choice',
      tags: ['croatia', 'party'],
      prompt: 'Kako se u Humu svake godine bira gradonačelnik, odnosno župan?',
      options: [
        'Urezivanjem glasova nožem u drveni štap',
        'Bacanjem kamena s gradskih vrata',
        'Utrkom magaraca oko zvonika',
        'Tko zadnji ostane na nogama uz bisku',
      ],
      correctIndex: 0,
      hints: [
        'Glasovi se ne pišu na papir, nego se režu u drvo.',
        'Koristi se drvena palica zvana raboš.',
      ],
      explanation:
        'Stanovnici Huma svake godine biraju župana na leto dan urezivanjem glasova u drveni štap raboš.',
    },
    {
      id: 'q-aps-4',
      topicId: 'hr-apsurdi',
      kind: 'type',
      tags: ['croatia', 'party'],
      prompt:
        'Kako se u hrvatskom žargonu zove osoba zaposlena preko veze u javnoj službi (riječ počinje na U)?',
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
      tags: ['croatia', 'guinness', 'party'],
      prompt: 'Koja je jedina istinita tvrdnja o hrvatskim rekordima?',
      options: [
        'Najveća kravata na svijetu bila je duga 808 metara i omotana oko pulske Arene.',
        'Hrvatska je jedina zemlja u EU u kojoj je zabranjeno voziti u japankama po autocesti.',
        'Prvi semafor u Europi postavljen je na Trgu bana Jelačića 1899.',
      ],
      correctIndex: 0,
      hints: [
        'Događaj iz 2003. godine obišao je svjetske medije.',
        'Crvena tkanina težila je 800 kilograma oko rimskog amfiteatra.',
      ],
      explanation:
        'Kravata oko pulske Arene iz 2003. bila je duga 808 metara i ušla je u Guinnessovu knjigu rekorda.',
    },
    {
      id: 'q-aps-6',
      topicId: 'hr-apsurdi',
      kind: 'choice',
      tags: ['croatia'],
      prompt: 'Koja poznata ulica u Zagrebu je kraća od 50 metara?',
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
      tags: ['croatia'],
      prompt: 'Što u starom zagrebačkom govoru znači "špancirati se"?',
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
      tags: ['croatia'],
      prompt:
        'Koja poznata mješavina začina je nastala 1959. u Koprivnici pod vodstvom Zlate Bartl?',
      options: ['Fant', 'Vegeta', 'Ajvar', 'Kulenova seka'],
      correctIndex: 1,
      hints: [
        'Plava vrećica s nasmijanim kuharom koju ima skoro svaka domaća kuhinja.',
        'Izvozi se u više od 40 zemalja svijeta.',
      ],
      explanation:
        'Zlata Bartl, poznata kao Teta Vegeta, stvorila je Vegetu u Podravkinom laboratoriju 1959.',
    },
    {
      id: 'q-hra-2',
      topicId: 'hrana-pice',
      kind: 'choice',
      tags: ['croatia', 'party'],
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
        'Riječ "hladno" odnosi se na mlijeko, ne na led.',
      ],
      explanation:
        'Produžena s hladnim je duži espresso s dodatkom hladnog mlijeka.',
    },
    {
      id: 'q-hra-3',
      topicId: 'hrana-pice',
      kind: 'type',
      tags: ['croatia'],
      prompt:
        'Kako se zove tradicionalni dubrovački desert od jaja i karamela, sličan crème brûléeu?',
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
      tags: ['croatia', 'guinness', 'party'],
      prompt: 'Koja je jedina istinita tvrdnja o hrani i piću u Hrvatskoj?',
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
      tags: ['croatia', 'party'],
      prompt: 'Što je u Slavoniji i Zagorju "škropec"?',
      options: [
        'Lagani gemišt s puno mineralne i jedva malo vina',
        'Domaći čvarak pečen u mlijeku',
        'Prvi pljusak za vrijeme berbe',
        'Velika čaša čistog bijelog vina',
      ],
      correctIndex: 0,
      hints: [
        'Pije se kad moraš voziti ili si već na petom gemištu.',
        'Vina ima samo toliko da malo "poškropi" vodu.',
      ],
      explanation:
        'Škropec je lagani gemišt u kojem dominira mineralna voda s tek malo vina.',
    },
    {
      id: 'q-hra-6',
      topicId: 'hrana-pice',
      kind: 'choice',
      tags: ['croatia', 'party'],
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
        'Glavni sastojak je biljka pod kojom se ljudi ljube za Božić.',
      ],
      explanation:
        'Biska je tradicionalna istarska rakija od komovice, listova bijele imele i ljekovitog bilja.',
    },
    {
      id: 'q-hra-7',
      topicId: 'hrana-pice',
      kind: 'type',
      tags: ['croatia'],
      prompt:
        'Kako se zove poznata pogača s otoka Visa punjena slanim srdelama, lukom i rajčicom?',
      accepted: [
        'komiska pogaca',
        'komiška pogača',
        'viska pogaca',
        'viška pogača',
      ],
      displayAnswer: 'Komiška pogača',
      hints: [
        'Nosi ime po ribarskom gradiću na zapadnoj strani otoka Visa.',
        'Dvije riječi: K... pogača (priznaje se i varijanta na V).',
      ],
      explanation:
        'Komiška pogača s rajčicom i Viška pogača bez rajčice dva su vječna rivala otoka Visa.',
    },

    // 3. Jadran, otoci i gradovi (7)
    {
      id: 'q-jad-1',
      topicId: 'jadran',
      kind: 'choice',
      tags: ['croatia'],
      prompt:
        'Koji je hrvatski otok poznat kao najsunčaniji otok s prosječno više od 2.700 sunčanih sati godišnje?',
      options: ['Krk', 'Hvar', 'Korčula', 'Rab'],
      correctIndex: 1,
      hints: [
        'Poznat i po poljima lavande i noćnom životu.',
        'Ime ima samo četiri slova.',
      ],
      explanation:
        'Hvar godinama slovi za najsunčaniji hrvatski otok, a nekad je nudio besplatan boravak ako padne snijeg.',
    },
    {
      id: 'q-jad-2',
      topicId: 'jadran',
      kind: 'choice',
      tags: ['croatia', 'history'],
      prompt:
        'U kojem se gradu nalazi najstarije javno kazalište u Europi osnovano 1612. godine?',
      options: ['Dubrovnik', 'Zadar', 'Hvar', 'Šibenik'],
      correctIndex: 2,
      hints: [
        'Nalazi se na gornjem katu starog Arsenala.',
        'Na istom je otoku poznatom po suncu i lavandi.',
      ],
      explanation:
        'Hvarsko kazalište iz 1612. bilo je prvo komunalno kazalište u Europi otvoreno i pučanima i plemićima.',
    },
    {
      id: 'q-jad-3',
      topicId: 'jadran',
      kind: 'type',
      tags: ['croatia'],
      prompt:
        'Koji hrvatski grad na svojoj rivi ima Pozdrav Suncu i Morske orgulje?',
      accepted: ['zadar'],
      displayAnswer: 'Zadar',
      hints: [
        'Alfred Hitchcock je tamo navodno gledao najljepši zalazak sunca na svijetu.',
        'Sjedište je županije u sjevernoj Dalmaciji.',
      ],
      explanation:
        'Arhitekt Nikola Bašić projektirao je i Morske orgulje i Pozdrav Suncu na zadarskoj rivi.',
    },
    {
      id: 'q-jad-4',
      topicId: 'jadran',
      kind: 'two_lies',
      tags: ['croatia', 'party'],
      prompt: 'Jedna od ove tri tvrdnje o Jadranu je stvarna. Koja?',
      options: [
        'Otok Galešnjak kod Pašmana prirodno ima gotovo savršen oblik srca.',
        'Na otoku Mljetu uopće nema cesta ni automobila, samo bicikli.',
        'Pelješki most je najviši most na svijetu iznad morske razine.',
      ],
      correctIndex: 0,
      hints: [
        'Svijet ga je otkrio 2009. preko Google Eartha pred Valentinovo.',
        'Zovu ga Otok ljubavi.',
      ],
      explanation:
        'Galešnjak u Pašmanskom kanalu jedan je od rijetkih prirodnih otoka u obliku srca na svijetu.',
    },
    {
      id: 'q-jad-5',
      topicId: 'jadran',
      kind: 'choice',
      tags: ['croatia'],
      prompt:
        'Koji je hrvatski otok najveći po površini, gotovo izjednačen na vrhu s Krkom?',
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
      tags: ['croatia'],
      prompt:
        'Gdje se nalazi čuveni Zlatni rat, plaža čiji vrh mijenja smjer ovisno o vjetru i valovima?',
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
      tags: ['croatia', 'history'],
      prompt:
        'Koji je jedini hrvatski grad čiji se stari centar doslovno nalazi unutar rimske carske palače?',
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
      tags: ['croatia'],
      prompt:
        'Koja je hrvatska grupa 1989. pobijedila na Eurosongu s pjesmom "Rock Me"?',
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
      tags: ['croatia', 'world'],
      prompt:
        'Koji je grad glumio King’s Landing (Kraljev Grudobran) u seriji Igra prijestolja?',
      options: ['Šibenik', 'Dubrovnik', 'Zadar', 'Rovinj'],
      correctIndex: 1,
      hints: [
        'Scena "Shame, shame" snimana je na čuvenim jezuitskim stubama.',
        'Zidine ovog grada svi prepoznaju na prvu.',
      ],
      explanation:
        'Dubrovnik je bio glavna lokacija za King’s Landing kroz većinu sezona Igre prijestolja.',
    },
    {
      id: 'q-pop-3',
      topicId: 'pop-muzika',
      kind: 'type',
      tags: ['croatia', 'party'],
      prompt:
        'Tko pjeva legendarnu dalmatinsku baladu "Cesarica" ("Cijeli život moje tvoje je...")?',
      accepted: ['oliver', 'oliver dragojevic', 'oliver dragojević'],
      displayAnswer: 'Oliver Dragojević',
      hints: [
        'Čuveni pjevač iz Vele Luke na Korčuli.',
        'Pjesmu je za njega napisao Gibonni 1993.',
      ],
      explanation:
        'Cesarica u izvedbi Olivera Dragojevića osvojila je prve Porine za pjesmu godine i hit godine.',
    },
    {
      id: 'q-pop-4',
      topicId: 'pop-muzika',
      kind: 'choice',
      tags: ['croatia', 'party'],
      prompt:
        'Koji je hrvatski izvođač 2024. osvojio drugo mjesto na Eurosongu i prvo mjesto publike s pjesmom "Rim Tim Tagi Dim"?',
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
      tags: ['croatia', 'history', 'party'],
      prompt:
        'Koja je jedina istinita tvrdnja iz hrvatske filmske i TV povijesti?',
      options: [
        'Dušan Vukotić je 1962. osvojio Oscara za crtani film "Surogat", prvog neameričkog animiranog Oscara u povijesti.',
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
      tags: ['croatia'],
      prompt:
        'U filmu "Tko pjeva zlo ne misli", kako se zove uglađeni gospodin koji pjeva "Marijana" i zavodi gospođu Anu?',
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
      tags: ['croatia', 'party'],
      prompt:
        'Koji je bend na Eurosong 2023. u Liverpool došao s traktorom i pjesmom "Mama ŠČ"?',
      options: ['Hladno pivo', 'Let 3', 'Psihomodo pop', 'Dubioza kolektiv'],
      correctIndex: 1,
      hints: [
        'Poznati riječki rock provokatori s brkovima.',
        'Ime ima riječ od tri slova i jedan broj.',
      ],
      explanation:
        'Riječki Let 3 osvojio je publiku diljem Europe upečatljivim nastupom s pjesmom "Mama ŠČ".',
    },

    // 5. Sport i navijačke legende (7)
    {
      id: 'q-spo-1',
      topicId: 'sport-drama',
      kind: 'choice',
      tags: ['croatia'],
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
        'Goran Ivanišević osvojio je Wimbledon 2001. u petom setu protiv Patricka Raftera.',
    },
    {
      id: 'q-spo-2',
      topicId: 'sport-drama',
      kind: 'type',
      tags: ['croatia'],
      prompt:
        'Koji je hrvatski nogometaš 2018. osvojio Zlatnu loptu i prekinuo desetogodišnju dominaciju Messija i Ronalda?',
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
      tags: ['croatia'],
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
        'Janica Kostelić osvojila je 4 olimpijska zlata i 2 srebra, najviše od svih skijašica u povijesti.',
    },
    {
      id: 'q-spo-4',
      topicId: 'sport-drama',
      kind: 'choice',
      tags: ['croatia'],
      prompt:
        'Protiv koje je reprezentacije Hrvatska igrala finale Svjetskog nogometnog prvenstva 2018. u Moskvi?',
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
      tags: ['croatia', 'party'],
      prompt: 'Koja je jedina istinita sportska činjenica?',
      options: [
        'Janica Kostelić je na Sljemenu 2006. odvozila gotovo cijelu drugu vožnju bez jednog štapa i rukavice i završila treća.',
        'Hrvatska nikad nije dobila utakmicu na penale na Svjetskim prvenstvima.',
        'Dražen Petrović je u NBA karijeri igrao isključivo za Chicago Bullse.',
      ],
      correctIndex: 0,
      hints: [
        'Bilo je to na njen rođendan, 5. siječnja, pred punim Sljemenom.',
        'Golom rukom je udarala kolce na minus temperaturi.',
      ],
      explanation:
        'Janica je na Sljemenu 2006. izgubila štap i rukavicu na samom startu, odvozila bez njih i uzela postolje.',
    },
    {
      id: 'q-spo-6',
      topicId: 'sport-drama',
      kind: 'choice',
      tags: ['croatia'],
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
        'Dobio ga je zbog elegancije i osjećaja za igru.',
      ],
      explanation:
        'Dražen Petrović dobio je nadimak "Košarkaški Mozart" zbog nevjerojatne tehnike i radne etike.',
    },
    {
      id: 'q-spo-7',
      topicId: 'sport-drama',
      kind: 'choice',
      tags: ['croatia'],
      prompt:
        'U kojem se gradu svake godine u kolovozu trči viteška igra Sinjska alka?',
      options: ['Knin', 'Sinj', 'Imotski', 'Trilj'],
      correctIndex: 1,
      hints: [
        'Odgovor se doslovno skriva u nazivu same igre.',
        'Cetinska krajina, pogodak "u sridu" donosi 3 punta.',
      ],
      explanation:
        'Sinjska alka trči se u Sinju od 1715. godine i pod zaštitom je UNESCO-a.',
    },

    // 6. Procjene i lude brojke (7 — ALL ESTIMATE)
    {
      id: 'q-est-1',
      topicId: 'cijene-brojke',
      kind: 'estimate',
      tags: ['croatia', 'party'],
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
        'Hrvatski Jadran ima točno 1.244 otoka, otočića, hridi i grebena, od čega je pedesetak stalno naseljeno.',
    },
    {
      id: 'q-est-2',
      topicId: 'cijene-brojke',
      kind: 'estimate',
      tags: ['croatia', 'party'],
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
      tags: ['croatia', 'party'],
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
        'Prvog siječnja 2023. euro je postao službena valuta po fiksnom tečaju 7,53450 kn.',
    },
    {
      id: 'q-est-4',
      topicId: 'cijene-brojke',
      kind: 'estimate',
      tags: ['croatia', 'party'],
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
      tags: ['croatia', 'party'],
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
      tags: ['croatia', 'party'],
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
        'Plitvice čini točno 16 kaskadno povezanih jezera: 12 Gornjih i 4 Donja.',
    },
    {
      id: 'q-est-7',
      topicId: 'cijene-brojke',
      kind: 'estimate',
      tags: ['croatia', 'guinness', 'party'],
      prompt:
        'Koliko sekundi traje vožnja zagrebačkom uspinjačom, jednom od najkraćih na svijetu?',
      answer: 64,
      unit: 'sek.',
      min: 15,
      max: 240,
      hints: [
        'Pruga ima svega 66 metara, jedva nešto više od minute vožnje.',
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
      tags: ['croatia', 'history'],
      prompt:
        'Koji je izumitelj rođen u Smiljanu u Lici 1856. podario svijetu izmjeničnu struju i indukcijski motor?',
      accepted: ['nikola tesla', 'tesla'],
      displayAnswer: 'Nikola Tesla',
      hints: [
        'Danas po njemu nosi ime najpoznatiji proizvođač električnih automobila.',
        'Njegov lik nalazi se i na hrvatskim kovanicama eura.',
      ],
      explanation:
        'Nikola Tesla rođen je u Smiljanu 1856., a njegovi patenti izmjenične struje pokreću moderni svijet.',
    },
    {
      id: 'q-izu-2',
      topicId: 'izumi-svijet',
      kind: 'choice',
      tags: ['croatia', 'history'],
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
        'Slavoljub Penkala patentirao je mehaničku olovku 1906., a ukupno je imao preko 80 izuma.',
    },
    {
      id: 'q-izu-3',
      topicId: 'izumi-svijet',
      kind: 'choice',
      tags: ['croatia', 'history'],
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
        'Ime dijeli s poznatim Goetheovim likom.',
      ],
      explanation:
        'Šibenčanin Faust Vrančić objavio je crtež "Letećeg čovjeka" u svom djelu Machinae Novae.',
    },
    {
      id: 'q-izu-4',
      topicId: 'izumi-svijet',
      kind: 'choice',
      tags: ['croatia', 'history'],
      prompt:
        'Koji je Hvaranin u Argentini krajem 19. stoljeća izumio moderni sustav identifikacije otiscima prstiju?',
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
      tags: ['croatia', 'history'],
      prompt:
        'Koji poznati antibiotik širokog spektra su 1980. u zagrebačkoj Plivi otkrili hrvatski znanstvenici?',
      options: ['Penicilin', 'Sumamed (azitromicin)', 'Aspirin', 'Ibuprofen'],
      correctIndex: 1,
      hints: [
        'Pije se samo tri dana po jedna tableta i zna ga svaka kućna ljekarna.',
        'Počinje na S.',
      ],
      explanation:
        'Plivin istraživački tim (Đokić, Kobrehel, Radobolja, Tamburašev) patentirao je azitromicin 1980.',
    },
    {
      id: 'q-izu-6',
      topicId: 'izumi-svijet',
      kind: 'two_lies',
      tags: ['croatia', 'history', 'party'],
      prompt: 'Koja je jedina istinita tvrdnja o hrvatskim izumima?',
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
      tags: ['croatia', 'history'],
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

    // 8. Vizualna i likovna runda (11 — ALL IMAGE / VISUAL)
    {
      id: 'q-vis-1',
      topicId: 'vizualno',
      kind: 'image',
      tags: ['croatia'],
      visualId: 'vis-island-brac',
      prompt:
        'Koji je ovo hrvatski otok s prepoznatljivim špicem na južnoj strani?',
      options: [
        { label: 'Brač' },
        { label: 'Hvar' },
        { label: 'Krk' },
        { label: 'Vis' },
      ],
      correctIndex: 0,
      hints: [
        'Bijeli špic na južnoj obali predstavlja najpoznatiju plažu u Hrvatskoj.',
        'Ime ima 4 slova i otok je poznat po bijelom kamenu.',
      ],
      explanation:
        'Slika prikazuje otok Brač s istaknutim rtom Zlatni rat u Bolu.',
    },
    {
      id: 'q-vis-2',
      topicId: 'vizualno',
      kind: 'image',
      tags: ['croatia'],
      visualId: 'vis-island-pag',
      prompt:
        'Ovaj duguljasti, razvedeni otok poznat je po čipki, siru, soli i kamenitom krajoliku. Koji je?',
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
      tags: ['croatia', 'history'],
      visualId: 'vis-arena',
      prompt:
        'Koji hrvatski spomenik prikazuje ova fotografija, jedini rimski amfiteatar s potpuno sačuvana sva četiri tornja?',
      options: [
        { label: 'Dioklecijanova palača' },
        { label: 'Pulska Arena' },
        { label: 'Dubrovačke zidine' },
        { label: 'Crkva sv. Donata' },
      ],
      correctIndex: 1,
      hints: [
        'Nalazi se u najvećem istarskom gradu.',
        'U njemu se ljeti održavaju filmski festival i koncerti.',
      ],
      explanation:
        'Pulska Arena šesti je najveći rimski amfiteatar na svijetu i najpoznatiji simbol Pule.',
    },
    {
      id: 'q-vis-4',
      topicId: 'vizualno',
      kind: 'image',
      tags: ['croatia', 'history'],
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
      tags: ['croatia'],
      visualId: 'vis-trams',
      prompt:
        'Osim Zagreba, koji je jedini drugi grad u Hrvatskoj koji danas ima tramvajski promet?',
      options: [
        { label: 'Rijeka' },
        { label: 'Split' },
        { label: 'Osijek' },
        { label: 'Varaždin' },
      ],
      correctIndex: 2,
      hints: [
        'Nalazi se na istoku Hrvatske, na rijeci Dravi.',
        'Njegov konjski tramvaj krenuo je još 1884., prije zagrebačkog.',
      ],
      explanation:
        'Osijek je jedini drugi hrvatski grad s tramvajem, s tradicijom još od 1884.',
    },
    {
      id: 'q-vis-6',
      topicId: 'vizualno',
      kind: 'image',
      tags: ['croatia'],
      visualId: 'vis-sea-organ',
      prompt:
        'Na slici su kamene stepenice koje sviraju glazbu pomoću morskih valova. Koliko cijevi imaju Morske orgulje u Zadru?',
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
      tags: ['party'],
      prompt:
        'Koji lik iz igre Kviz na Eks ima moto "Zna odgovor, ali mu je svejedno"?',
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
        'Kiseli Krastavac je dežurni melankolični mudrac iz ekipe okusa.',
    },
    {
      id: 'q-vis-8',
      topicId: 'vizualno',
      kind: 'image',
      tags: ['world', 'party'],
      visualId: 'vis-eiffel',
      prompt:
        'Ova pariška ikona ljeti zbog širenja željeza na suncu naraste za koliko otprilike centimetara?',
      options: [
        { label: 'Oko 15 cm' },
        { label: 'Oko 2 metra' },
        { label: 'Oko 1 milimetar' },
        { label: 'Ne mijenja visinu' },
      ],
      correctIndex: 0,
      hints: [
        'Riječ je o toplinskom rastezanju metala na ljetnim vrućinama.',
        'Otprilike duljina jedne veće olovke.',
      ],
      explanation:
        'Eiffelov toranj ljeti može biti i do 15 centimetara viši nego usred zime.',
    },
    {
      id: 'q-vis-9',
      topicId: 'vizualno',
      kind: 'image',
      tags: ['world', 'history', 'party'],
      visualId: 'vis-pisa',
      prompt:
        'Zašto se poznati kosi toranj sa slike počeo naginjati već tijekom same gradnje u 12. stoljeću?',
      options: [
        { label: 'Mekano i nestabilno tlo ispod plitkih temelja' },
        { label: 'Namjerna ideja arhitekta da privuče putnike' },
        { label: 'Snažan potres na dan otvaranja' },
        { label: 'Težina prevelikog brončanog zvona' },
      ],
      correctIndex: 0,
      hints: [
        'Problem je bio ispod same zgrade, u glini i pijesku.',
        'Temelji su bili duboki samo tri metra.',
      ],
      explanation:
        'Kosi toranj u Pisi nagnuo se već nakon trećeg kata zbog mekanog tla od gline i pijeska.',
    },
    {
      id: 'q-vis-10',
      topicId: 'vizualno',
      kind: 'image',
      tags: ['world', 'history'],
      visualId: 'vis-pyramids',
      prompt:
        'Ove slavne građevine u Gizi izvorno nisu bile smeđe boje pijeska. Čime su bile obložene kad su sagrađene?',
      options: [
        { label: 'Glatkim bijelim vapnencem koji je bliještao na suncu' },
        { label: 'Plavim keramičkim pločicama' },
        { label: 'Bakrenim pločama' },
        { label: 'Crnim vulkanskim kamenom' },
      ],
      correctIndex: 0,
      hints: [
        'Bile su toliko sjajne da su se vidjele s kilometara udaljenosti.',
        'Sličan svijetli kamen koristi se i na Jadranu.',
      ],
      explanation:
        'Piramide u Gizi izvorno su bile obložene poliranim bijelim vapnencem, a vrh je bio prekriven zlatom i srebrom.',
    },
    {
      id: 'q-vis-11',
      topicId: 'vizualno',
      kind: 'image',
      tags: ['world', 'history'],
      visualId: 'vis-stonehenge',
      prompt:
        'S kojim je astronomskim događajem precizno poravnat ovaj prapovijesni kameni krug u Engleskoj?',
      options: [
        { label: 'S izlaskom sunca na ljetni solsticij' },
        { label: 'S punim mjesecom u siječnju' },
        { label: 'S prolaskom Halleyjeva kometa' },
        { label: 'Sa sjevernim magnetskim polom' },
      ],
      correctIndex: 0,
      hints: [
        'Tisuće ljudi i danas se tamo okupljaju krajem lipnja.',
        'Radi se o najduljem danu u godini.',
      ],
      explanation:
        'Kameni blokovi Stonehengea poravnati su s izlaskom sunca na ljetni solsticij i zalaskom na zimski.',
    },

    // 9. Guinness i bizarne brojke (18)
    {
      id: 'q-gui-1',
      topicId: 'guinness-rekordi',
      kind: 'estimate',
      tags: ['guinness', 'party', 'world'],
      prompt:
        'Koliko je godina trajao najduži zabilježeni napad štucanja u povijesti (Charles Osborne iz SAD-a)?',
      answer: 68,
      unit: 'god.',
      min: 5,
      max: 90,
      hints: [
        'Počeo je štucati 1922. i stao tek godinu dana prije smrti 1990.',
        'Brojka je između 60 i 75 godina.',
      ],
      explanation:
        'Charles Osborne štucao je neprekidno punih 68 godina i procijenjeno je da je štucnuo oko 430 milijuna puta.',
    },
    {
      id: 'q-gui-2',
      topicId: 'guinness-rekordi',
      kind: 'estimate',
      tags: ['guinness', 'party', 'world'],
      prompt:
        'Koliko je sati bez spavanja izdržao Randy Gardner u poznatom eksperimentu 1964., rekordu koji je Guinness kasnije ukinuo?',
      answer: 264,
      unit: 'sati',
      min: 48,
      max: 500,
      hints: [
        'Izdržao je jedanaest dana u komadu bez kave i stimulansa.',
        'Pomnoži 11 dana s 24 sata.',
      ],
      explanation:
        'Randy Gardner ostao je budan točno 264 sata (11 dana i 25 minuta), nakon čega je spavao 14 sati.',
    },
    {
      id: 'q-gui-3',
      topicId: 'guinness-rekordi',
      kind: 'estimate',
      tags: ['guinness', 'party', 'world'],
      prompt:
        'Koliko je centimetara bio visok Robert Wadlow, najviši čovjek u medicinskoj povijesti?',
      answer: 272,
      unit: 'cm',
      min: 210,
      max: 320,
      hints: [
        'Bio je viši od dva i pol metra, a cipele su mu bile broj 75.',
        'Između 265 i 280 centimetara.',
      ],
      explanation:
        'Robert Wadlow iz Illinoisa dosegao je 272 cm i nije prestao rasti do smrti u 22. godini.',
    },
    {
      id: 'q-gui-4',
      topicId: 'guinness-rekordi',
      kind: 'estimate',
      tags: ['guinness', 'party', 'world'],
      prompt:
        'Koliko je hot dogova u 10 minuta pojeo Joey Chestnut za svoj svjetski rekord na Coney Islandu 2021.?',
      answer: 76,
      unit: 'kom.',
      min: 15,
      max: 120,
      hints: [
        'To je više od sedam cijelih hot dogova svake minute.',
        'Brojka je između 70 i 82.',
      ],
      explanation:
        'Joey Chestnut pojeo je 76 hot dogova s pecivom za 10 minuta, umačući peciva u vodu radi brzine.',
    },
    {
      id: 'q-gui-5',
      topicId: 'guinness-rekordi',
      kind: 'estimate',
      tags: ['guinness', 'party', 'world'],
      prompt:
        'Koliko je kilometara na sat išao najbrži izmjereni teniski servis (Sam Groth, 2012.)?',
      answer: 263,
      unit: 'km/h',
      min: 150,
      max: 350,
      hints: [
        'Brže od većine osobnih automobila na autocesti.',
        'Između 250 i 275 km/h.',
      ],
      explanation:
        'Australac Sam Groth opalio je servis brzinom od 263,4 km/h na turniru u Busanu 2012.',
    },
    {
      id: 'q-gui-6',
      topicId: 'guinness-rekordi',
      kind: 'estimate',
      tags: ['guinness', 'spicy', 'party', 'world'],
      prompt:
        'Koliko je punih sati bez prekida trajao najduži poljubac upisan u Guinnessovu knjigu rekorda (Tajland, 2013.)?',
      answer: 58,
      unit: 'sati',
      min: 6,
      max: 120,
      hints: [
        'Par je stajao više od dva puna dana i čak je išao zajedno na WC bez odvajanja usana.',
        'Između 50 i 65 sati.',
      ],
      explanation:
        'Ekkachai i Laksana Tiranarat iz Tajlanda ljubili su se 58 sati, 35 minuta i 58 sekundi bez prekida.',
    },
    {
      id: 'q-gui-7',
      topicId: 'guinness-rekordi',
      kind: 'choice',
      tags: ['guinness', 'party', 'world'],
      prompt:
        'Koju je kategoriju Guinnessova knjiga rekorda službeno ukinula jer je bila preopasna za zdravlje?',
      options: [
        'Najduže nespavanje',
        'Najbrže slaganje Rubikove kocke',
        'Najviše pojedenih ljutih papričica',
        'Najduže stajanje na jednoj nozi',
      ],
      correctIndex: 0,
      hints: [
        'Već nakon nekoliko dana bez toga javljaju se halucinacije.',
        'Povezano je s noćnim odmorom.',
      ],
      explanation:
        'Guinness od 1997. više ne prati rekorde u nespavanju zbog ozbiljnog rizika za ljudski organizam.',
    },
    {
      id: 'q-gui-8',
      topicId: 'guinness-rekordi',
      kind: 'choice',
      tags: ['guinness', 'world'],
      prompt:
        'Koliko je godina živjela Francuskinja Jeanne Calment, najstarija službeno potvrđena osoba u povijesti?',
      options: ['114 godina', '122 godine', '128 godina', '131 godinu'],
      correctIndex: 1,
      hints: [
        'Prešla je 120 godina i osobno je kao djevojčica upoznala Vincenta van Gogha.',
        'Umrla je 1997. u dobi od 122 godine i 164 dana.',
      ],
      explanation:
        'Jeanne Calment živjela je 122 godine i čak nadživjela odvjetnika koji joj je plaćao doživotnu rentu za stan.',
    },
    {
      id: 'q-gui-9',
      topicId: 'guinness-rekordi',
      kind: 'choice',
      tags: ['guinness', 'party', 'history', 'world'],
      prompt: 'Zašto je 1955. uopće nastala prva Guinnessova knjiga rekorda?',
      options: [
        'Da riješi svađe u pubovima oko oklada poput toga koja je ptica najbrža',
        'Kao službeni priručnik za britanske olimpijske suce',
        'Kao studentski projekt na sveučilištu Oxford',
        'Kao katalog neobičnih predmeta iz londonskog muzeja',
      ],
      correctIndex: 0,
      hints: [
        'Ideju je dobio direktor slavne irske pivovare nakon rasprave u lovu.',
        'Prve primjerke dijelili su besplatno po pubovima.',
      ],
      explanation:
        'Direktor pivovare Guinness Hugh Beaver želio je knjigu koja će za šankom rješavati oklade i rasprave.',
    },
    {
      id: 'q-gui-10',
      topicId: 'guinness-rekordi',
      kind: 'two_lies',
      tags: ['guinness', 'party', 'world'],
      prompt:
        'Koja je jedina stvarna kategorija upisana u Guinnessovu knjigu rekorda?',
      options: [
        'Najviše žlica balansiranih na ljudskom tijelu odjednom (85 komada)',
        'Najduže gledanje u zid bez treptanja (19 sati u komadu)',
        'Najbrže guljenje 100 kilograma krumpira zubima',
      ],
      correctIndex: 0,
      hints: [
        'Koristi se običan kuhinjski pribor koji se lijepi po koži.',
        'Rekorder je iz Irana i na sebi je držao desetke metalnih komada.',
      ],
      explanation:
        'Abolfazl Saber Mokhtari iz Irana 2021. je na svom tijelu istovremeno balansirao čak 85 žlica.',
    },
    {
      id: 'q-gui-11',
      topicId: 'guinness-rekordi',
      kind: 'two_lies',
      tags: ['guinness', 'party', 'world'],
      prompt: 'Koji je od ovih svjetskih rekorda u hrani i piću stvaran?',
      options: [
        'Najveća pizza ikad ispečena zauzimala je gotovo 1.300 kvadratnih metara',
        'Najveća čaša piva na svijetu imala je kapacitet od pola milijuna litara',
        'Najduži ćevap u povijesti bio je dug 14 kilometara',
      ],
      correctIndex: 0,
      hints: [
        'Ispečena je 2023. u velikoj kongresnoj dvorani u Los Angelesu.',
        'Potrošeno je više od 6 tona tijesta i podijeljeno 68.000 kriški.',
      ],
      explanation:
        'Najveća pizza na svijetu imala je 1.299 m² i nakon mjerenja podijeljena je lokalnim pučkim kuhinjama.',
    },
    {
      id: 'q-gui-12',
      topicId: 'guinness-rekordi',
      kind: 'choice',
      tags: ['guinness', 'party', 'world'],
      prompt:
        'Koliko otprilike traje najkraći redovni komercijalni let avionom na svijetu, između škotskih otoka Westray i Papa Westray?',
      options: [
        'Oko 90 sekundi',
        'Oko 7 minuta',
        'Oko 14 minuta',
        'Oko 22 minute',
      ],
      correctIndex: 0,
      hints: [
        'Udaljenost je tek 2,7 kilometara, kraće od piste velikih aerodroma.',
        'Kad puše povoljan vjetar, sleti za manje od minute.',
      ],
      explanation:
        'Let Loganaira između Westraya i Papa Westraya obično traje minutu i pol, a rekord s vjetrom je 53 sekunde.',
    },
    {
      id: 'q-gui-13',
      topicId: 'guinness-rekordi',
      kind: 'estimate',
      tags: ['guinness', 'party', 'world'],
      prompt:
        'Koliko je metara dubok najdublji bazen na svijetu (Deep Dive Dubai), u kojem se na dnu nalazi cijeli potopljeni grad?',
      answer: 60,
      unit: 'm',
      min: 10,
      max: 150,
      hints: [
        'Dublji je od zgrade od 18 katova.',
        'Okrugla brojka između 50 i 70 metara.',
      ],
      explanation:
        'Deep Dive Dubai dubok je 60,02 metra i prima oko 14 milijuna litara vode.',
    },
    {
      id: 'q-gui-14',
      topicId: 'guinness-rekordi',
      kind: 'type',
      tags: ['guinness', 'world'],
      prompt:
        'Koji grad ima najmnogoljudnije metropolitansko područje na svijetu, s oko 37 milijuna stanovnika?',
      accepted: ['tokio', 'tokyo'],
      displayAnswer: 'Tokio',
      hints: [
        'Nalazi se u istočnoj Aziji i poznat je po najprometnijem pješačkom prijelazu Shibuya.',
        'Glavni grad Japana.',
      ],
      explanation:
        'Šire područje Tokija dom je za oko 37 milijuna ljudi, više nego cijela Kanada.',
    },
    {
      id: 'q-gui-15',
      topicId: 'guinness-rekordi',
      kind: 'choice',
      tags: ['guinness', 'party', 'world'],
      prompt:
        'Koliko je puta američki rendžer Roy Sullivan preživio udar groma, čime je ušao u Guinnessovu knjigu rekorda?',
      options: ['3 puta', '5 puta', '7 puta', '11 puta'],
      correctIndex: 2,
      hints: [
        'Prvi put ga je udario 1942., a zadnji put dok je pecao 1977.',
        'Sretan broj iz bajki, između 6 i 8.',
      ],
      explanation:
        'Roy Sullivan preživio je čak 7 udara groma, pa je dobio nadimak "Ljudski gromobran".',
    },
    {
      id: 'q-gui-16',
      topicId: 'guinness-rekordi',
      kind: 'estimate',
      tags: ['guinness', 'party', 'world'],
      prompt:
        'Koliko je punih sati trajao najduži teniski meč u povijesti (Isner protiv Mahuta na Wimbledonu 2010., razvučen kroz tri dana)?',
      answer: 11,
      unit: 'sati',
      min: 3,
      max: 24,
      hints: [
        'Peti set sam za sebe završio je nevjerojatnih 70:68.',
        'Nešto više od 10 sati igre.',
      ],
      explanation:
        'Meč Johna Isnera i Nicolasa Mahuta trajao je 11 sati i 5 minuta, nakon čega je Wimbledon kasnije uveo tie-break u petom setu.',
    },
    {
      id: 'q-gui-17',
      topicId: 'guinness-rekordi',
      kind: 'two_lies',
      tags: ['guinness', 'party', 'world'],
      prompt: 'Jedna od ovih životinjskih činjenica je stvarna. Koja?',
      options: [
        'Srce plavetnog kita teži oko 180 kilograma, otprilike kao manji motor.',
        'Gepard može trčati preko 200 km/h punih deset minuta bez odmora.',
        'Kornjače s Galapagosa žive u prosjeku preko 600 godina.',
      ],
      correctIndex: 0,
      hints: [
        'Riječ je o najvećoj životinji koja je ikad živjela na Zemlji.',
        'Otkucaji tog srca mogu se čuti sonarom na više od tri kilometra.',
      ],
      explanation:
        'Srce plavetnog kita teško je oko 180 kg i kuca samo 4 do 8 puta u minuti kad zaroni.',
    },
    {
      id: 'q-gui-18',
      topicId: 'guinness-rekordi',
      kind: 'choice',
      tags: ['guinness', 'croatia', 'party'],
      prompt:
        'Koliko je otprilike minuta hrvatski ronilac Budimir Šobat 2021. u Sisku izdržao bez daha pod vodom (uz prethodni čisti kisik) za Guinnessov rekord?',
      options: ['9 minuta', '16 minuta', '24 minute', '38 minuta'],
      correctIndex: 2,
      hints: [
        'Prešao je granicu od 20 minuta bez ikakvog udaha.',
        'Točno vrijeme bilo je 24 minute i 37 sekundi.',
      ],
      explanation:
        'Budimir Šobat izdržao je 24 minute i 37 sekundi pod vodom i srušio svjetski rekord u Sisku.',
    },

    // 10. Papreno, dejtanje i noćne priče (18)
    {
      id: 'q-pap-1',
      topicId: 'papreno-party',
      kind: 'estimate',
      tags: ['spicy', 'party', 'world'],
      prompt:
        'Koliko milijuna bakterija dvoje ljudi u prosjeku razmijeni u jednom desetosekundnom francuskom poljupcu (nizozemska studija)?',
      answer: 80,
      unit: 'mil.',
      min: 1,
      max: 200,
      hints: [
        'Parovi koji se ljube barem 9 puta dnevno na kraju dijele gotovo istu oralnu floru.',
        'Brojka je između 70 i 95 milijuna.',
      ],
      explanation:
        'Istraživanje u Nizozemskoj izmjerilo je da jedan desetosekundni poljubac prenese oko 80 milijuna bakterija.',
    },
    {
      id: 'q-pap-2',
      topicId: 'papreno-party',
      kind: 'choice',
      tags: ['spicy', 'party', 'world'],
      prompt:
        'Što se prema istraživanjima o spavanju događa s našim osjetilom mirisa dok čvrsto spavamo?',
      options: [
        'Praktički se gasi, pa nas sam miris dima ne može probuditi',
        'Postaje dvostruko osjetljivije nego danju',
        'Radi samo za slatke mirise',
        'Pojačava se samo u REM fazi',
      ],
      correctIndex: 0,
      hints: [
        'Upravo zato protupožarni alarmi moraju biti glasni, a ne mirisni.',
        'Mozak filtrira mirise dok zvukovi i dalje prolaze.',
      ],
      explanation:
        'Tijekom dubokog sna osjetilo mirisa se gasi, zbog čega dim bez zvučnog alarma rijetko budi spavače.',
    },
    {
      id: 'q-pap-3',
      topicId: 'papreno-party',
      kind: 'choice',
      tags: ['spicy', 'party', 'world'],
      prompt:
        'Kako se u psihologiji zove fenomen kad nam se ljudi u klubu čine sve privlačniji što je bliže zatvaranje lokala?',
      options: [
        'Efekt zatvaranja (Closing Time Effect)',
        'Sindrom zadnje runde',
        'Ponoćna iluzija',
        'Zakon šanka',
      ],
      correctIndex: 0,
      hints: [
        'Psiholozi su fenomen doslovno istraživali u pravim barovima u 21h, 22:30h i ponoć.',
        'Ime ima veze s vremenom zatvaranja lokala.',
      ],
      explanation:
        'Studija iz 1979. potvrdila je da gosti ocjenjuju ljude u baru sve privlačnijima što se bliži fajront, neovisno o alkoholu.',
    },
    {
      id: 'q-pap-4',
      topicId: 'papreno-party',
      kind: 'two_lies',
      tags: ['spicy', 'party', 'history', 'world'],
      prompt:
        'Dvije priče o starim ljubavnim običajima su izmišljene, a jedna je istinita. Koja?',
      options: [
        'U staroj Grčkoj bacanje jabuke nekome bio je jasan znak udvaranja i bračne ponude.',
        'U 18. stoljeću u Francuskoj je zakonom bilo zabranjeno ljubiti se utorkom.',
        'Kava je izvorno izmišljena u Veneciji kao ljubavni napitak za maskenbal.',
      ],
      correctIndex: 0,
      hints: [
        'Ako bi osoba uhvatila plod, to je značilo da prihvaća udvaranje.',
        'Voće je bilo posvećeno božici ljubavi Afroditi.',
      ],
      explanation:
        'U antičkoj Grčkoj baciti jabuku simpatiji značilo je "volim te", a hvatanje je bilo pristanak.',
    },
    {
      id: 'q-pap-5',
      topicId: 'papreno-party',
      kind: 'estimate',
      tags: ['spicy', 'party', 'world'],
      prompt:
        'Koliko posto ljudi u promatranjima naginje glavu udesno kad se ide poljubiti?',
      answer: 65,
      unit: '%',
      min: 10,
      max: 100,
      hints: [
        'Većina ljudi ide udesno, vjerojatno još iz navike položaja glave u trbuhu prije rođenja.',
        'Otprilike dvije trećine ljudi.',
      ],
      explanation:
        'Znanstvenik Onur Güntürkün promatrao je stotine parova na javnim mjestima i izmjerio da 64,5% naginje glavu udesno.',
    },
    {
      id: 'q-pap-6',
      topicId: 'papreno-party',
      kind: 'choice',
      tags: ['spicy', 'party', 'world'],
      prompt:
        'Koju boju odjeće oba spola u istraživanjima o dejtanju nesvjesno ocjenjuju kao najprivlačniju na prvu?',
      options: ['Crvenu', 'Zelenu', 'Žutu', 'Sivu'],
      correctIndex: 0,
      hints: [
        'U psihologiji se efekt zove po boji ruža i ruža za usne.',
        'Ista boja na profilnim fotkama dobiva više klikova.',
      ],
      explanation:
        'Studije pokazuju "efekt romantične crvene": ista osoba u crvenom dobiva više ocjene privlačnosti nego u drugim bojama.',
    },
    {
      id: 'q-pap-7',
      topicId: 'papreno-party',
      kind: 'choice',
      tags: ['spicy', 'party', 'history', 'world'],
      prompt:
        'Što su stari Rimljani masovno koristili za izbjeljivanje zubi i pranje bijele odjeće?',
      options: [
        'Ljudski urin',
        'Zdrobjene školjke i maslinovo ulje',
        'Pepeo vinove loze i med',
        'Morsku pjenu',
      ],
      correctIndex: 0,
      hints: [
        'Sadrži amonijak koji stvarno čisti mrlje, a car Vespazijan je na to čak uveo porez.',
        'Otud dolazi čuvena izreka "Novac ne smrdi".',
      ],
      explanation:
        'Rimljani su skupljali urin iz javnih nužnika za praonice i izbjeljivanje zubi, a najskuplji je bio uvozni iz Portugala.',
    },
    {
      id: 'q-pap-8',
      topicId: 'papreno-party',
      kind: 'type',
      tags: ['spicy', 'party', 'world'],
      prompt:
        'Kako se u modernom dejting žargonu zove nagli prekid komunikacije bez objašnjenja, kad netko jednostavno nestane kao duh?',
      accepted: ['ghosting', 'gosting', 'ghostanje', 'gostanje'],
      displayAnswer: 'Ghosting',
      hints: [
        'Dolazi od engleske riječi za duha.',
        'Počinje na G i završava na -ing.',
      ],
      explanation:
        'Ghosting opisuje situaciju kad se osoba nakon dejtanja odjednom prestane javljati na sve poruke.',
    },
    {
      id: 'q-pap-9',
      topicId: 'papreno-party',
      kind: 'choice',
      tags: ['spicy', 'party', 'world'],
      prompt:
        'Koliko je vremena mozgu dovoljno u prvom susretu da procijeni je li nam netko fizički privlačan?',
      options: [
        'Manje od jedne sekunde',
        'Oko 4 minute',
        'Oko 15 minuta',
        'Tek nakon prvog dužeg razgovora',
      ],
      correctIndex: 0,
      hints: [
        'Odluka padne prije nego druga osoba uopće kaže "Bok".',
        'Mjeri se u stotinkama sekunde.',
      ],
      explanation:
        'Istraživanja pokazuju da mozak prvu procjenu privlačnosti donese za svega 100 do 500 milisekundi.',
    },
    {
      id: 'q-pap-10',
      topicId: 'papreno-party',
      kind: 'two_lies',
      tags: ['spicy', 'party', 'world'],
      prompt: 'Koja je jedina istinita tvrdnja o ljubavi, seksu i biologiji?',
      options: [
        'Zaljubljeni mozak na snimkama aktivira iste centre za nagradu kao i kokain.',
        'Ljudi su jedini sisavci na Zemlji koji imaju spolne odnose iz užitka.',
        'Prosječan poljubac troši više kalorija nego sprint od 100 metara.',
      ],
      correctIndex: 0,
      hints: [
        'Antropologinja Helen Fisher snimala je mozgove svježe zaljubljenih ljudi dok gledaju sliku partnera.',
        'Dopaminski sustav radi punom parom kao kod jake ovisnosti.',
      ],
      explanation:
        'Snimke fMRI pokazuju da svježa zaljubljenost pali iste dopaminske centre u mozgu kao kokain, dok iz užitka imaju odnose i bonobo majmuni i dupini.',
    },
    {
      id: 'q-pap-11',
      topicId: 'papreno-party',
      kind: 'choice',
      tags: ['spicy', 'party', 'history', 'world'],
      prompt:
        'Koji je poznati predmet za odrasle u 19. stoljeću izvorno reklamiran u katalozima kao medicinski aparat za "opuštanje živaca"?',
      options: ['Vibrator', 'Lisice', 'Korzet', 'Vodeni krevet'],
      correctIndex: 0,
      hints: [
        'Izumljen je čak prije električnog usisavača i glačala.',
        'Prodavao se kao kućni masažer na struju ili paru.',
      ],
      explanation:
        'Elektromehanički vibratori iz 1880-ih desetljećima su se u katalozima prodavali kao "uređaji za masažu i živce".',
    },
    {
      id: 'q-pap-12',
      topicId: 'papreno-party',
      kind: 'choice',
      tags: ['spicy', 'party', 'world'],
      prompt:
        'U kojem je gradu pokrenuta tradicija "No Pants Subway Ride", godišnja vožnja metroom bez hlača u siječnju?',
      options: ['New York', 'Vatikan', 'Reykjavik', 'Dubai'],
      correctIndex: 0,
      hints: [
        'Sve je krenulo 2002. kao šala sedmorice komičara usred zime.',
        'Grad Velike Jabuke.',
      ],
      explanation:
        'Skupina Improv Everywhere započela je akciju u njujorškom metrou 2002., a tradicija se proširila u preko 60 gradova.',
    },
    {
      id: 'q-pap-13',
      topicId: 'papreno-party',
      kind: 'estimate',
      tags: ['spicy', 'party', 'history', 'world'],
      prompt:
        'Koliko je godina imao Hugh Hefner kad je 1953. u svom stanu pokrenuo prvi broj časopisa Playboy s Marilyn Monroe na naslovnici?',
      answer: 27,
      unit: 'god.',
      min: 18,
      max: 60,
      hints: [
        'Bio je još u dvadesetima i digao kredit na namještaj da pokrene časopis.',
        'Brojka je između 24 i 31.',
      ],
      explanation:
        'Hugh Hefner imao je 27 godina kad je u prosincu 1953. izdao prvi Playboy i prodao preko 50.000 primjeraka.',
    },
    {
      id: 'q-pap-14',
      topicId: 'papreno-party',
      kind: 'choice',
      tags: ['spicy', 'party', 'history', 'world'],
      prompt:
        'Što je u antičkoj Grčkoj ponekad bilo utisnuto čavlićima na potplate sandala kurtizana kako bi ostavljale trag u prašini?',
      options: [
        'Poruka "Slijedi me"',
        'Cijena u srebrnjacima',
        'Ime vlasnika taverne',
        'Crtež srca i strijele',
      ],
      correctIndex: 0,
      hints: [
        'Radilo se o kratkoj uputi od dvije riječi za svakoga tko hoda iza nje.',
        'Bio je to jedan od najstarijih primjera gerilskog marketinga.',
      ],
      explanation:
        'Arheolozi su našli dokaze o sandalama s utisnutim natpisom "Akolouthei" ("Slijedi me") koji je ostajao u pijesku.',
    },
    {
      id: 'q-pap-15',
      topicId: 'papreno-party',
      kind: 'two_lies',
      tags: ['spicy', 'party', 'world'],
      prompt:
        'Koja je od ove tri tvrdnje o alkoholu i mamurluku stvarna znanstvena činjenica?',
      options: [
        'Tamna pića poput burbona i crnog vina u pravilu daju teži mamurluk od votke zbog više kongenera.',
        'Miješanje piva i vina u želucu kemijski stvara potpuno novi spoj.',
        'Hladan tuš i jaka crna kava dokazano duplo brže ruše promile u krvi.',
      ],
      correctIndex: 0,
      hints: [
        'Čista bistra pića imaju znatno manje nusproizvoda fermentacije.',
        'Jetra alkohol razgrađuje stalnom brzinom bez obzira na kavu.',
      ],
      explanation:
        'Kongeneri koji tamnim pićima daju boju i aromu dokazano pojačavaju glavobolju i mučninu sljedećeg jutra.',
    },
    {
      id: 'q-pap-16',
      topicId: 'papreno-party',
      kind: 'choice',
      tags: ['spicy', 'party', 'world'],
      prompt:
        'Što u tijelu zapravo stvara osjećaj "leptirića u trbuhu" pred simpatijom?',
      options: [
        'Adrenalin koji preusmjerava krv iz želuca prema mišićima',
        'Nagli skok šećera u krvi',
        'Zrak koji progutamo od uzbuđenja',
        'Povećana razina melatonina',
      ],
      correctIndex: 0,
      hints: [
        'Radi se o istom refleksu "bori se ili bježi" kao kad te nešto uplaši.',
        'Stisnu se krvne žile u trbuhu jer tijelo šalje krv u noge i ruke.',
      ],
      explanation:
        'Adrenalin sužava krvne žile oko želuca i usporava probavu, što živci u trbuhu osjećaju kao lagano treperenje.',
    },
    {
      id: 'q-pap-17',
      topicId: 'papreno-party',
      kind: 'choice',
      tags: ['spicy', 'party', 'world'],
      prompt:
        'Koja je životinja poznata po tome da gotovo svaku svađu u grupi rješava seksom umjesto tučnjavom?',
      options: [
        'Bonobo čimpanza',
        'Sivi vuk',
        'Kraljevski pingvin',
        'Afrički slon',
      ],
      correctIndex: 0,
      hints: [
        'Jedan od najbližih genetskih rođaka čovjeka, živi u Kongu.',
        'Biolozi ih zovu "hipi majmunima".',
      ],
      explanation:
        'Bonobo majmuni koriste nježnost i seks kao glavni način pomirenja, pozdrava i smirivanja napetosti u skupini.',
    },
    {
      id: 'q-pap-18',
      topicId: 'papreno-party',
      kind: 'type',
      tags: ['spicy', 'party', 'world'],
      prompt:
        'Kako se zove hormon koji se luči pri zagrljaju, poljupcu i intimnosti, pa ga zovu "hormon ljubavi"?',
      accepted: ['oksitocin', 'oxytocin', 'oksitocina'],
      displayAnswer: 'Oksitocin',
      hints: [
        'Počinje na slovo O i ima 9 slova.',
        'Luči se i kad pomaziš psa ili držiš dragu osobu za ruku.',
      ],
      explanation:
        'Oksitocin jača povjerenje, bliskost i osjećaj privrženosti kod ljudi i mnogih sisavaca.',
    },

    // 11. Svijet, povijest i opća kultura (18)
    {
      id: 'q-svi-1',
      topicId: 'svijet-povijest',
      kind: 'choice',
      tags: ['world', 'history', 'party'],
      prompt:
        'Protiv koga je australska vojska 1932. poslala vojnike sa strojnicama i na kraju neslavno izgubila "rat"?',
      options: [
        'Protiv ptica emua',
        'Protiv divljih klokana',
        'Protiv koza na obali',
        'Protiv gusara',
      ],
      correctIndex: 0,
      hints: [
        'Neprijatelj je bio brz, visok skoro dva metra i nije znao letjeti.',
        'Ptice su farmerima uništavale usjeve pšenice.',
      ],
      explanation:
        'U "Velikom ratu protiv emua" 1932. tisuće ptica jednostavno su se razbježale u malim grupama i nadmudrile vojnike.',
    },
    {
      id: 'q-svi-2',
      topicId: 'svijet-povijest',
      kind: 'estimate',
      tags: ['world', 'history', 'guinness', 'party'],
      prompt:
        'Koliko je minuta trajao najkraći rat u povijesti, Anglo-zanzibarski rat 1896. godine?',
      answer: 38,
      unit: 'min',
      min: 5,
      max: 180,
      hints: [
        'Kraće od jednog poluvremena nogometne utakmice.',
        'Između 30 i 45 minuta.',
      ],
      explanation:
        'Britanski ratni brodovi bombardirali su palaču u Zanzibaru i rat je završio predajom nakon svega 38 minuta.',
    },
    {
      id: 'q-svi-3',
      topicId: 'svijet-povijest',
      kind: 'two_lies',
      tags: ['world', 'history', 'party'],
      prompt: 'Koja je jedina istinita tvrdnja iz svjetske povijesti?',
      options: [
        'Kleopatra je živjela vremenski bliže izumu iPhonea nego izgradnji Velike piramide u Gizi.',
        'Napoleon Bonaparte bio je visok samo 152 centimetra.',
        'Vikinzi su u bitkama redovito nosili kacige s velikim kravljim rogovima.',
      ],
      correctIndex: 0,
      hints: [
        'Velika piramida već je imala preko 2.500 godina kad se Kleopatra rodila.',
        'Napoleon je zapravo bio prosječne visine za svoje doba, a rogove su Vikinzima izmislili kostimografi u 19. stoljeću.',
      ],
      explanation:
        'Od Velike piramide do Kleopatre prošlo je oko 2.530 godina, a od Kleopatre do prvog iPhonea tek 2.037 godina.',
    },
    {
      id: 'q-svi-4',
      topicId: 'svijet-povijest',
      kind: 'choice',
      tags: ['world', 'history'],
      prompt:
        'Koje je jedino od Sedam svjetskih čuda starog vijeka koje još uvijek postoji?',
      options: [
        'Velika piramida u Gizi',
        'Viseći vrtovi Babilona',
        'Kolos s Roda',
        'Svjetionik u Aleksandriji',
      ],
      correctIndex: 0,
      hints: [
        'Ujedno je i najstarije od svih sedam čuda.',
        'Nalazi se na rubu Kaira u Egiptu.',
      ],
      explanation:
        'Keopsova (Velika) piramida u Gizi jedino je antičko svjetsko čudo koje je preživjelo do danas.',
    },
    {
      id: 'q-svi-5',
      topicId: 'svijet-povijest',
      kind: 'choice',
      tags: ['world', 'history', 'party'],
      prompt:
        'Koga je rimski car Kaligula navodno planirao proglasiti konzulom i sagradio mu mramornu štalu?',
      options: [
        'Svog omiljenog konja Incitatusa',
        'Svog dvorskog kuhara',
        'Svoju majmunicu iz Egipta',
        'Glavnog gladijatora iz Rima',
      ],
      correctIndex: 0,
      hints: [
        'Životinja je imala vlastite sluge i jasle od bjelokosti.',
        'Pobjeđivao je u utrkama dvokolica.',
      ],
      explanation:
        'Povjesničari Svetonije i Kasije Dion zabilježili su da je Kaligula htio svog trkaćeg konja Incitatusa imenovati konzulom.',
    },
    {
      id: 'q-svi-6',
      topicId: 'svijet-povijest',
      kind: 'type',
      tags: ['world'],
      prompt:
        'Koja je jedina država na svijetu koja zauzima cijeli jedan kontinent?',
      accepted: ['australija', 'australia'],
      displayAnswer: 'Australija',
      hints: [
        'Glavni grad joj nije Sydney, nego Canberra.',
        'Zemlja klokana i koala.',
      ],
      explanation:
        'Australija je jedina država koja ujedno čini cijeli kontinent.',
    },
    {
      id: 'q-svi-7',
      topicId: 'svijet-povijest',
      kind: 'estimate',
      tags: ['world', 'party'],
      prompt:
        'Koliko vremenskih zona ukupno ima Francuska (uključujući prekomorske teritorije, najviše na svijetu)?',
      answer: 12,
      unit: 'zona',
      min: 1,
      max: 24,
      hints: [
        'Ima čak jednu više od Rusije zbog otoka po Pacifiku, Karibima i Indijskom oceanu.',
        'Između 10 i 14.',
      ],
      explanation:
        'Francuska pokriva 12 vremenskih zona (Rusija ima 11) zahvaljujući prekomorskim teritorijima diljem svijeta.',
    },
    {
      id: 'q-svi-8',
      topicId: 'svijet-povijest',
      kind: 'choice',
      tags: ['world', 'history'],
      prompt:
        'Koja je velika sila 1867. godine prodala Aljasku Sjedinjenim Američkim Državama za 7,2 milijuna dolara?',
      options: ['Rusija', 'Španjolska', 'Velika Britanija', 'Danska'],
      correctIndex: 0,
      hints: [
        'Bojala se da ju u ratu ionako neće moći obraniti od Britanaca.',
        'Od Aljaske ju dijeli samo uski Beringov prolaz.',
      ],
      explanation:
        'Rusko Carstvo prodalo je Aljasku za manje od dva centa po hektaru, a zlato i nafta pronađeni su tek kasnije.',
    },
    {
      id: 'q-svi-9',
      topicId: 'svijet-povijest',
      kind: 'choice',
      tags: ['world', 'party'],
      prompt:
        'Koja država na svijetu ima više drevnih piramida nego Egipat (preko 200 komada)?',
      options: ['Sudan', 'Meksiko', 'Peru', 'Kina'],
      correctIndex: 0,
      hints: [
        'Nalazi se odmah južno od Egipta, uz rijeku Nil.',
        'Sagrađene su u starom Nubijskom kraljevstvu.',
      ],
      explanation:
        'Sudan ima više od 200 manjih, strmijih nubijskih piramida, gotovo dvostruko više nego Egipat.',
    },
    {
      id: 'q-svi-10',
      topicId: 'svijet-povijest',
      kind: 'two_lies',
      tags: ['world', 'history', 'party'],
      prompt: 'Koja je jedina istinita tvrdnja o povijesti i slavnim ljudima?',
      options: [
        'Sveučilište Oxford starije je od Astečkog carstva.',
        'Albert Einstein je pao matematiku u osnovnoj školi.',
        'Isaac Newton je otkrio gravitaciju tek u 70. godini života.',
      ],
      correctIndex: 0,
      hints: [
        'Nastava u tom engleskom gradu počela je već oko 1096. godine.',
        'Astečki glavni grad Tenochtitlan osnovan je tek 1325.',
      ],
      explanation:
        'Na Oxfordu se predavalo više od 200 godina prije osnutka Tenochtitlana, a Einstein je zapravo bio briljantan matematičar od djetinjstva.',
    },
    {
      id: 'q-svi-11',
      topicId: 'svijet-povijest',
      kind: 'estimate',
      tags: ['world', 'history'],
      prompt: 'Koje je godine pao Berlinski zid?',
      answer: 1989,
      unit: 'god.',
      min: 1960,
      max: 2010,
      hints: [
        'Dogodilo se u studenom, na samom kraju osamdesetih.',
        'Iste godine kad je grupa Riva pobijedila na Eurosongu.',
      ],
      explanation:
        'Berlinski zid otvoren je u noći 9. studenog 1989., nakon 28 godina podjele grada.',
    },
    {
      id: 'q-svi-12',
      topicId: 'svijet-povijest',
      kind: 'choice',
      tags: ['world', 'party'],
      prompt:
        'Na kojem planetu Sunčevog sustava jedan dan (okret oko vlastite osi) traje dulje od jedne godine (obilazak oko Sunca)?',
      options: ['Veneri', 'Marsu', 'Jupiteru', 'Saturnu'],
      correctIndex: 0,
      hints: [
        'Najtopliji je planet u našem sustavu i okreće se unatrag u odnosu na Zemlju.',
        'Nosi ime po rimskoj božici ljubavi.',
      ],
      explanation:
        'Veneri treba 243 zemaljska dana za jedan okret oko sebe, a samo 225 dana da obiđe Sunce.',
    },
    {
      id: 'q-svi-13',
      topicId: 'svijet-povijest',
      kind: 'choice',
      tags: ['world', 'history', 'party'],
      prompt:
        'Koji je slavni gazirani napitak 1886. osmislio ljekarnik John Pemberton u Atlanti kao tonik protiv umora i glavobolje?',
      options: ['Coca-Cola', 'Fanta', 'Sprite', 'Red Bull'],
      correctIndex: 0,
      hints: [
        'U početku se prodavao u ljekarnama na čaše po pet centi.',
        'U prvim godinama sadržavao je ekstrakt lišća koke i oraha kole.',
      ],
      explanation:
        'John Pemberton stvorio je sirup Coca-Cole 1886. u ljekarni Jacobs’ Pharmacy u Atlanti.',
    },
    {
      id: 'q-svi-14',
      topicId: 'svijet-povijest',
      kind: 'type',
      tags: ['world', 'history'],
      prompt:
        'Kako se zvao slavni putnički brod koji je 1912. potonuo na svom prvom putovanju nakon sudara sa santom leda?',
      accepted: ['titanic', 'titanik', 'rms titanic'],
      displayAnswer: 'Titanic',
      hints: [
        'Krenuo je iz Southamptona prema New Yorku.',
        'Po njemu je James Cameron 1997. snimio film s Leonardom DiCaprijem.',
      ],
      explanation:
        'RMS Titanic potonuo je u sjevernom Atlantiku u noći s 14. na 15. travnja 1912.',
    },
    {
      id: 'q-svi-15',
      topicId: 'svijet-povijest',
      kind: 'choice',
      tags: ['world', 'party'],
      prompt: 'Koliko srca ima obična hobotnica?',
      options: ['1 srce', '2 srca', '3 srca', '5 srca'],
      correctIndex: 2,
      hints: [
        'Dva pumpaju krv kroz škrge, a jedno kroz ostatak tijela.',
        'Uz to ima i plavu krv na bazi bakra.',
      ],
      explanation:
        'Hobotnica ima tri srca, a ono glavno nakratko prestane kucati kad brzo pliva, zbog čega radije puže po dnu.',
    },
    {
      id: 'q-svi-16',
      topicId: 'svijet-povijest',
      kind: 'choice',
      tags: ['world', 'history', 'party'],
      prompt:
        'Koji je kućanski aparat nastao 1945. slučajno kad se inženjeru Percyju Spenceru otopila čokoladica u džepu kraj radara?',
      options: [
        'Mikrovalna pećnica',
        'Fen za kosu',
        'Indukcijska ploča',
        'Toster',
      ],
      correctIndex: 0,
      hints: [
        'Nakon čokoladice odmah je kraj magnetrona isprobao kokice i jaje koje je eksplodiralo.',
        'Danas stoji u skoro svakoj kuhinji i grije hranu za minutu.',
      ],
      explanation:
        'Percy Spencer otkrio je grijanje mikrovalovima u tvrtki Raytheon 1945., a prvi model bio je visok skoro dva metra.',
    },
    {
      id: 'q-svi-17',
      topicId: 'svijet-povijest',
      kind: 'estimate',
      tags: ['world', 'party'],
      prompt: 'Koliko otprilike kilometara iznosi opseg Zemlje na ekvatoru?',
      answer: 40075,
      unit: 'km',
      min: 10000,
      max: 80000,
      hints: [
        'Vrlo blizu okrugle brojke od četrdeset tisuća.',
        'Između 38.000 i 42.000 kilometara.',
      ],
      explanation:
        'Opseg Zemlje na ekvatoru iznosi 40.075 kilometara, tek malo više nego preko polova.',
    },
    {
      id: 'q-svi-18',
      topicId: 'svijet-povijest',
      kind: 'choice',
      tags: ['world'],
      prompt:
        'Koja država na svijetu ima više prirodnih jezera nego sve ostale zemlje zajedno?',
      options: ['Kanada', 'Finska', 'Rusija', 'Brazil'],
      correctIndex: 0,
      hints: [
        'Zauzima sjeverni dio Sjeverne Amerike.',
        'Na zastavi ima crveni javorov list.',
      ],
      explanation:
        'Kanada ima više od polovice svih prirodnih jezera na planetu, nastalih povlačenjem ledenjaka.',
    },
    ...QUIZ_QUESTIONS_HR_HARD,
  ],
}
