// ============================================================
// Kviz na Eks harder Croatian & pub-quiz pack — 40 sharp questions mixed in
// ============================================================
//
// Tagged with 'hard' plus standard domain tags so they blend seamlessly into
// regular games ('all', 'croatia', 'world_history', 'estimates') and also
// power the dedicated 'Za kvizaše' preset.

import type { QuizQuestion } from './types'

export const QUIZ_QUESTIONS_HR_HARD: readonly QuizQuestion[] = [
  // 1. Hrvatski apsurdi, povijest i zakoni (5)
  {
    id: 'q-hrd-1',
    topicId: 'hr-apsurdi',
    kind: 'choice',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Koji je srednjovjekovni hrvatski pravni zakonik iz 1288. godine pisan glagoljicom i ujedno jedan od najstarijih u slavenskom svijetu?',
    options: [
      'Poljički statut',
      'Vinodolski zakonik',
      'Dubrovački statut',
      'Istarski razvod',
    ],
    correctIndex: 1,
    hints: [
      'Donijet je 6. siječnja 1288. u Novom Vinodolskom za devet gradova te općine.',
      'U nazivu se skriva poznata vinogradarska dolina na Kvarneru.',
    ],
    explanation:
      'Vinodolski zakonik iz 1288. najstariji je cjelovito sačuvani zakonik na hrvatskom jeziku i glagoljici.',
  },
  {
    id: 'q-hrd-2',
    topicId: 'hr-apsurdi',
    kind: 'choice',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Kako se zvala kratkotrajna država na prostoru Hrvatske, Slovenije i BiH koja je krajem 1918. postojala tek mjesec dana prije ujedinjenja u Kraljevinu SHS?',
    options: [
      'Država Slovenaca, Hrvata i Srba',
      'Ilirska Republika',
      'Slobodna Država Rijeka',
      'Banovina Hrvatska',
    ],
    correctIndex: 0,
    hints: [
      'Sjedište Narodnog vijeća bilo je u Zagrebu od 29. listopada do 1. prosinca 1918.',
      'U nazivu je imala "Država", a ne "Kraljevina", s tri naroda po redu.',
    ],
    explanation:
      'Država Slovenaca, Hrvata i Srba osnovana je 29. listopada 1918., a već 1. prosinca ujedinila se s Kraljevinom Srbijom.',
  },
  {
    id: 'q-hrd-3',
    topicId: 'hr-apsurdi',
    kind: 'two_lies',
    tags: ['croatia', 'history', 'party', 'hard'],
    prompt: 'Jedna od ove tri tvrdnje o starom Dubrovniku je istinita. Koja?',
    options: [
      'Dubrovačka Republika je 1416. zabranila trgovinu robljem, stoljećima prije većine europskih sila.',
      'Dubrovački knez birao se doživotno i nije smio napuštati Knežev dvor ni na jedan dan.',
      'Dubrovačka Republika nikad nije imala diplomatske odnose s Osmanskim Carstvom.',
    ],
    correctIndex: 0,
    hints: [
      'Odluku je izglasalo Veliko vijeće u siječnju 1416. velikom većinom glasova.',
      'Dubrovački knez birao se na samo jedan mjesec kako nitko ne bi prigrabio vlast.',
    ],
    explanation:
      'Veliko vijeće Dubrovačke Republike 27. siječnja 1416. zakonom je zabranilo trgovinu robljem kao jedno od prvih u Europi.',
  },
  {
    id: 'q-hrd-4',
    topicId: 'hr-apsurdi',
    kind: 'type',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Kako se zove najstariji poznati pisani spomenik s imenom hrvatskog kralja Zvonimira, pronađen 1851. na otoku Krku?',
    accepted: [
      'bascanska ploca',
      'bašćanska ploča',
      'bascansku plocu',
      'bašćansku ploču',
    ],
    displayAnswer: 'Bašćanska ploča',
    hints: [
      'Pronađena je u crkvici svete Lucije u Jurandvoru kod Baške.',
      'Veliki kameni natpis na glagoljici iz oko 1100. godine.',
    ],
    explanation:
      'Bašćanska ploča nastala je oko 1100. godine i čuva se u zgradi Hrvatske akademije znanosti i umjetnosti u Zagrebu.',
  },
  {
    id: 'q-hrd-5',
    topicId: 'hr-apsurdi',
    kind: 'choice',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Koji je hrvatski grad 1579. projektiran od nule kao renesansna utvrda u obliku pravilne šesterokrake zvijezde?',
    options: ['Karlovac', 'Varaždin', 'Koprivnica', 'Sisak'],
    correctIndex: 0,
    hints: [
      'Nalazi se na susretu četiri rijeke i nosi ime po nadvojvodi Karlu Habsburškom.',
      'Povijesna jezgra i danas se zove Zvijezda.',
    ],
    explanation:
      'Karlovac je 13. srpnja 1579. izgrađen kao idealni renesansni grad-utvrda u obliku pravilne šesterokrake zvijezde.',
  },

  // 2. Hrana, piće i kafana (5)
  {
    id: 'q-hrd-6',
    topicId: 'hrana-pice',
    kind: 'choice',
    tags: ['croatia', 'hard'],
    prompt:
      'Koja je autohtona hrvatska sorta grožđa DNK analizom potvrđena kao genetski identična kalifornijskom Zinfandelu i talijanskom Primitivu?',
    options: [
      'Crljenak kaštelanski (Tribidrag)',
      'Plavac mali',
      'Babić',
      'Teran',
    ],
    correctIndex: 0,
    hints: [
      'Otkrivena je 2001. u vinogradu kod Kaštel Novog, a Plavac mali je zapravo njen potomak.',
      'Starije povijesno ime ove sorte je Tribidrag ili Pribidrag.',
    ],
    explanation:
      'Genetska analiza 2001. dokazala je da su Crljenak kaštelanski (Tribidrag), Primitivo i Zinfandel ista sorta.',
  },
  {
    id: 'q-hrd-7',
    topicId: 'hrana-pice',
    kind: 'choice',
    tags: ['croatia', 'history', 'party', 'hard'],
    prompt:
      'Iz kojeg se dalmatinskog grada stoljećima izvozi slavni liker Maraschino, koji je bio čak i na vinskoj karti broda Titanic?',
    options: ['Zadar', 'Šibenik', 'Split', 'Makarska'],
    correctIndex: 0,
    hints: [
      'Recept su u 16. stoljeću zapisali ljekarnici tamošnjeg dominikanskog samostana.',
      'Radi se od autohtone dalmatinske višnje maraske.',
    ],
    explanation:
      'Zadarski Maraschino pio se na europskim dvorovima, spominjao kod Balzaca i služio u prvoj klasi Titanica.',
  },
  {
    id: 'q-hrd-8',
    topicId: 'hrana-pice',
    kind: 'type',
    tags: ['croatia', 'hard'],
    prompt:
      'Kako se zove tradicionalna sinjska svečana delicija od ručno sjeckane govedine i svinjetine zamotana u listove kiselog kupusa, bez riže?',
    accepted: [
      'arambasici',
      'arambašići',
      'sinjski arambasici',
      'sinjski arambašići',
      'arambasic',
      'arambašić',
    ],
    displayAnswer: 'Sinjski arambašići',
    hints: [
      'Slični su sarmi, ali se meso sjecka nožem i dodaju se limunova korica, cimet i muškatni oraščić.',
      'Naziv dolazi od hajdučkih vođa, harambaša.',
    ],
    explanation:
      'Sinjski arambašići zaštićeno su nematerijalno kulturno dobro i pripremaju se bez riže sa sjeckanim mesom i začinima.',
  },
  {
    id: 'q-hrd-9',
    topicId: 'hrana-pice',
    kind: 'choice',
    tags: ['croatia', 'hard'],
    prompt:
      'Što je točno poljički soparnik, tradicionalno jelo zaštićeno oznakom zemljopisnog podrijetla u EU?',
    options: [
      'Tanka pita od blitve, mladog luka i peršina pečena pod žarom na kominu',
      'Slana riblja juha s bijelim vinom i rižom',
      'Dimljeni ovčji sir dozrijevan u maslinovom ulju',
      'Pečeni kolač od rogača, badema i meda',
    ],
    correctIndex: 0,
    hints: [
      'Nakon pečenja na ognjištu premazuje se maslinovim uljem i sitno sjeckanim češnjakom.',
      'Glavni nadjev je zeleno lisnato povrće iz Dalmacije.',
    ],
    explanation:
      'Poljički soparnik nastao je u nekadašnjoj Poljičkoj Republici između Splita i Omiša kao posno sirotinjsko jelo, a danas je cijenjeni specijalitet.',
  },
  {
    id: 'q-hrd-10',
    topicId: 'hrana-pice',
    kind: 'two_lies',
    tags: ['croatia', 'history', 'party', 'hard'],
    prompt: 'Koja je jedina istinita tvrdnja o hrvatskoj industriji hrane?',
    options: [
      'Prva tvornica čokolade u jugoistočnoj Europi otvorena je 1911. u Zagrebu pod imenom Union, iz koje je nastao Kraš.',
      'Slavonski kulen po tradiciji se puni isključivo u goveđe crijevo i zrije najviše deset dana.',
      'Krašova Bajadera nastala je tek 1996. kao posebno izdanje za Olimpijske igre u Atlanti.',
    ],
    correctIndex: 0,
    hints: [
      'Ta zagrebačka tvornica bila je čak službeni dobavljač bečkog carskog dvora.',
      'Kulen zrije mjesecima, a Bajadera postoji još od 1954. godine.',
    ],
    explanation:
      'Tvornica Union osnovana je u Zagrebu 1911., a 1950. spajanjem s tvornicom Bizjak nastao je današnji Kraš.',
  },

  // 3. Jadran, otoci i gradovi (5)
  {
    id: 'q-hrd-11',
    topicId: 'jadran',
    kind: 'choice',
    tags: ['croatia', 'hard'],
    prompt:
      'Koji je najudaljeniji hrvatski otok na otvorenom moru, smješten bliže talijanskom poluotoku Gargano nego dalmatinskom kopnu?',
    options: ['Palagruža', 'Jabuka', 'Susak', 'Biševo'],
    correctIndex: 0,
    hints: [
      'Na njoj stoji jedan od najvećih jadranskih svjetionika izgrađen 1875.',
      'Nalazi se oko 68 nautičkih milja južno od Splita.',
    ],
    explanation:
      'Palagruža je najjužnija i najudaljenija hrvatska otočna skupina usred Jadrana, nastanjena jedino svjetioničarima.',
  },
  {
    id: 'q-hrd-12',
    topicId: 'jadran',
    kind: 'choice',
    tags: ['croatia', 'hard'],
    prompt:
      'Koji je jedini hrvatski nacionalni park smješten u Gorskom kotaru, a ime nosi po ugroženoj europskoj divljoj mački?',
    options: ['Risnjak', 'Sjeverni Velebit', 'Paklenica', 'Plitvička jezera'],
    correctIndex: 0,
    hints: [
      'Unutar parka izvire rijeka Kupa iz tirkiznog krškog jezerca.',
      'U prvoj polovici imena skriva se naziv te mačke s čupercima na ušima.',
    ],
    explanation:
      'Nacionalni park Risnjak proglašen je 1953. i predstavlja prirodni dom risa, vuka i smeđeg medvjeda.',
  },
  {
    id: 'q-hrd-13',
    topicId: 'jadran',
    kind: 'choice',
    tags: ['croatia', 'hard'],
    prompt:
      'Po čemu je kvarnerski otok Susak geološki jedinstven među gotovo svim hrvatskim otocima?',
    options: [
      'Gornji sloj mu čini debela naslaga žutog pijeska (prapora) umjesto golog krša',
      'Ima jedini aktivni termalni gejzir u Jadranu',
      'Cijeli je nastao od crnog vulkanskog bazalta',
      'Većim dijelom leži ispod razine mora i štite ga nasipi',
    ],
    correctIndex: 0,
    hints: [
      'Poznat je po plitkim pješčanim uvalama i specifičnoj kratkoj ženskoj narodnoj nošnji.',
      'Vjetar je tijekom ledenih doba tamo nanio desetke metara finog žutog prapora.',
    ],
    explanation:
      'Susak prekrivaju naslage lesa (prapora) debele i do 90 metara na vapnenačkoj podlozi, dok su vulkanski otoci Jabuka i Brusnik.',
  },
  {
    id: 'q-hrd-14',
    topicId: 'jadran',
    kind: 'type',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Kako se zove znamenita UNESCO katedrala u Šibeniku koju je Juraj Dalmatinac gradio od kamenih ploča bez ikakvog vezivnog morta?',
    accepted: [
      'katedrala sv jakova',
      'katedrala sv. jakova',
      'sveti jakov',
      'sv jakov',
      'sv. jakov',
      'svetog jakova',
      'katedrala svetog jakova',
    ],
    displayAnswer: 'Katedrala sv. Jakova',
    hints: [
      'Na njenoj vanjskoj apsidi isklesano je preko 70 realističnih kamenih glava građana.',
      'Posvećena je svecu čije ime počinje na J.',
    ],
    explanation:
      'Šibenska katedrala sv. Jakova jedinstvena je u svijetu jer je u cijelosti podignuta od kamena tehnikom utora i pera bez žbuke.',
  },
  {
    id: 'q-hrd-15',
    topicId: 'jadran',
    kind: 'choice',
    tags: ['croatia', 'hard'],
    prompt:
      'Na kojem se malom dalmatinskom otoku nalazi slavna Modra špilja, poznata po podnevnom odsjaju sunca kroz podvodni otvor?',
    options: ['Biševo', 'Hvar', 'Korčula', 'Kornat'],
    correctIndex: 0,
    hints: [
      'Izleti do špilje najčešće kreću brodićima iz Komiže na susjednom otoku Visu.',
      'Ime otoka ima šest slova i počinje na B.',
    ],
    explanation:
      'Modra špilja nalazi se u uvali Balun na otočiću Biševu, tek nekoliko nautičkih milja jugozapadno od Visa.',
  },

  // 4. Glazba, film i kultura (5)
  {
    id: 'q-hrd-16',
    topicId: 'pop-muzika',
    kind: 'choice',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Tko je režirao kultni zagrebački film "Tko pjeva zlo ne misli" iz 1970., snimljen prema dnevniku Vjekoslava Majera?',
    options: ['Krešo Golik', 'Veljko Bulajić', 'Ante Babaja', 'Rajko Grlić'],
    correctIndex: 0,
    hints: [
      'Isti redatelj snimio je i klasike "Imam 2 mame i 2 tate" te seriju "Gruntovčani".',
      'Prezime mu počinje na G.',
    ],
    explanation:
      'Krešo Golik režirao je "Tko pjeva zlo ne misli", koji je u anketi hrvatskih filmskih kritičara izabran za najbolji hrvatski film svih vremena.',
  },
  {
    id: 'q-hrd-17',
    topicId: 'pop-muzika',
    kind: 'choice',
    tags: ['croatia', 'party', 'hard'],
    prompt:
      'Koji je zagrebački rock bend 1981. objavio dvostruki album "Sunčana strana ulice", a iste jeseni u klubu Kulušić snimio legendarni live album "Ravno do dna"?',
    options: ['Azra', 'Haustor', 'Prljavo kazalište', 'Film'],
    correctIndex: 0,
    hints: [
      'Frontmen, gitarist i autor svih pjesama bio je Branimir Johnny Štulić.',
      'Ime benda ima četiri slova i potječe iz Heineove pjesme.',
    ],
    explanation:
      'Azra je u listopadu 1981. održala sedam uzastopnih koncerata u zagrebačkom Kulušiću, s kojih je nastao trostruki live album "Ravno do dna".',
  },
  {
    id: 'q-hrd-18',
    topicId: 'pop-muzika',
    kind: 'type',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Kako se zvao poznati animator Zagrebačke škole crtanog filma koji je nacrtao i osmislio lik Profesora Baltazara?',
    accepted: ['zlatko grgic', 'zlatko grgić', 'grgic', 'grgić'],
    displayAnswer: 'Zlatko Grgić',
    hints: [
      'Lik je stvorio 1967. za film "Izumitelj cipela", a kasnije je nominiran i za Oscara za film "Lutka snova".',
      'Inicijali su mu Z. G.',
    ],
    explanation:
      'Zlatko Grgić stvorio je lik Profesora Baltazara 1967., a serijal se prikazivao u više od 30 zemalja svijeta.',
  },
  {
    id: 'q-hrd-19',
    topicId: 'pop-muzika',
    kind: 'choice',
    tags: ['croatia', 'world', 'hard'],
    prompt:
      'Koji je hrvatski filmski producent rođen u Osijeku osvojio dva Oscara za najbolji film, za "Schindlerovu listu" i "Gladijatora"?',
    options: [
      'Branko Lustig',
      'Krsto Papić',
      'Dušan Vukotić',
      'Rade Šerbedžija',
    ],
    correctIndex: 0,
    hints: [
      'Kao dječak preživio je logore Auschwitz i Bergen-Belsen, a godinama je vodio Festival tolerancije u Zagrebu.',
      'Prezime mu na njemačkom znači "veseo".',
    ],
    explanation:
      'Branko Lustig jedini je hrvatski producent s dva Oscara za najbolji film (1994. i 2001.), a surađivao je sa Spielbergom i Ridleyjem Scottom.',
  },
  {
    id: 'q-hrd-20',
    topicId: 'pop-muzika',
    kind: 'choice',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Tko je skladao prvu hrvatsku operu "Ljubav i zloba", praizvedenu u Zagrebu 1846. godine?',
    options: [
      'Vatroslav Lisinski',
      'Ivan pl. Zajc',
      'Jakov Gotovac',
      'Blagoje Bersa',
    ],
    correctIndex: 0,
    hints: [
      'Danas po njemu nosi ime glavna zagrebačka koncertna dvorana.',
      'Pravo rođeno ime bilo mu je Ignac Fuchs.',
    ],
    explanation:
      'Vatroslav Lisinski skladao je "Ljubav i zlobu" sa svega 26 godina, a opera je premijerno izvedena 28. ožujka 1846.',
  },

  // 5. Sport i navijačke legende (5)
  {
    id: 'q-hrd-21',
    topicId: 'sport-drama',
    kind: 'choice',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Koji je hrvatski boksač 1972. u Münchenu osvojio olimpijsko zlato, a 1978. postao i svjetski profesionalni prvak u poluteškoj kategoriji po WBC-u?',
    options: ['Mate Parlov', 'Željko Mavrović', 'Damir Škaro', 'Filip Hrgović'],
    correctIndex: 0,
    hints: [
      'Odrastao je i živio u Puli, gdje je kasnije držao poznati kafić u centru grada.',
      'Proglašen je najboljim hrvatskim sportašem 20. stoljeća.',
    ],
    explanation:
      'Mate Parlov osvojio je olimpijsko, svjetsko amatersko, europsko i profesionalno WBC svjetsko prvenstvo.',
  },
  {
    id: 'q-hrd-22',
    topicId: 'sport-drama',
    kind: 'choice',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Koliko je puta zaredom splitska košarkaška momčad Jugoplastika (kasnije POP 84) osvojila naslov europskog prvaka između 1989. i 1991.?',
    options: ['3 puta zaredom', '2 puta zaredom', '4 puta zaredom', '1 put'],
    correctIndex: 0,
    hints: [
      'Osvojili su trofeje u Münchenu, Zaragozi i Parizu s Kukočem i Rađom.',
      'FIBA ih je proglasila najboljom europskom momčadi 20. stoljeća.',
    ],
    explanation:
      'Splitski žuti uzeli su tri uzastopna Kupa europskih prvaka (1989., 1990. i 1991.), podvig koji u modernoj Euroligi nitko nije ponovio.',
  },
  {
    id: 'q-hrd-23',
    topicId: 'sport-drama',
    kind: 'choice',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Na kojim je Olimpijskim igrama hrvatska rukometna reprezentacija osvojila prvo olimpijsko zlato za samostalnu Hrvatsku?',
    options: [
      'Atlanta 1996.',
      'Barcelona 1992.',
      'Sydney 2000.',
      'Atena 2004.',
    ],
    correctIndex: 0,
    hints: [
      'U dramatičnom finalu pobijedili su Švedsku 27:26 pod vodstvom Velimira Kljaića.',
      'Održane su u američkoj saveznoj državi Georgiji.',
    ],
    explanation:
      'Rukometaši su u Atlanti 1996. osvojili povijesno prvo olimpijsko zlato za samostalnu Hrvatsku.',
  },
  {
    id: 'q-hrd-24',
    topicId: 'sport-drama',
    kind: 'type',
    tags: ['croatia', 'hard'],
    prompt:
      'Koja su hrvatska braća veslači osvojila olimpijska zlata u Riju, Tokiju i Parizu u čak dvije različite discipline (dvojac na pariće i dvojac bez kormilara)?',
    accepted: [
      'sinkovic',
      'sinković',
      'braca sinkovic',
      'braća sinković',
      'valent i martin sinkovic',
      'valent i martin sinković',
      'martin i valent sinkovic',
      'martin i valent sinković',
    ],
    displayAnswer: 'Braća Sinković',
    hints: [
      'Imena su im Valent i Martin, a uz tri zlata imaju i olimpijsko srebro iz Londona 2012.',
      'Prezime počinje na S.',
    ],
    explanation:
      'Valent i Martin Sinković prvi su veslači u povijesti koji su osvojili olimpijska, svjetska i europska zlata i u dvojcu na pariće i u dvojcu bez kormilara.',
  },
  {
    id: 'q-hrd-25',
    topicId: 'sport-drama',
    kind: 'choice',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Koji je hrvatski nogometaš 1998. u Francuskoj sa 6 pogodaka osvojio Zlatnu kopačku kao najbolji strijelac Svjetskog prvenstva?',
    options: [
      'Davor Šuker',
      'Zvonimir Boban',
      'Robert Prosinečki',
      'Goran Vlaović',
    ],
    correctIndex: 0,
    hints: [
      'Zabio je odlučujući gol za 2:1 protiv Nizozemske u utakmici za broncu.',
      'Osječanin s legendarnom lijevom nogom i brojem 9 na leđima.',
    ],
    explanation:
      'Davor Šuker zabio je 6 golova na SP-u 1998. u Francuskoj i do danas je prvi strijelac u povijesti hrvatske reprezentacije s 45 pogodaka.',
  },

  // 6. Procjene i lude brojke (5 — ALL ESTIMATE)
  {
    id: 'q-hrd-26',
    topicId: 'cijene-brojke',
    kind: 'estimate',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Koje je godine car Leopold I. poveljom osnovao Sveučilište u Zagrebu, najstarije neprekidno djelujuće sveučilište u Hrvatskoj?',
    answer: 1669,
    unit: 'god.',
    min: 1400,
    max: 1900,
    hints: [
      'Dogodilo se u drugoj polovici 17. stoljeća, kad je Isusovačka akademija dobila sveučilišna prava.',
      'Godina je između 1650. i 1690.',
    ],
    explanation:
      'Poveljom od 23. rujna 1669. car Leopold I. dodijelio je Zagrebačkoj akademiji status i povlastice sveučilišta.',
  },
  {
    id: 'q-hrd-27',
    topicId: 'cijene-brojke',
    kind: 'estimate',
    tags: ['croatia', 'hard'],
    prompt:
      'Koliko je metara dug tunel Mala Kapela na autocesti A1, najdulji cestovni tunel u Hrvatskoj?',
    answer: 5821,
    unit: 'm',
    min: 1500,
    max: 10000,
    hints: [
      'Nešto je dulji od tunela Sveti Rok i prelazi granicu od pet kilometara.',
      'Između 5.500 i 6.100 metara.',
    ],
    explanation:
      'Zapadna cijev tunela Mala Kapela duga je 5.821 metar, a istočna 5.780 metara, što ga čini najduljim tunelom u zemlji.',
  },
  {
    id: 'q-hrd-28',
    topicId: 'cijene-brojke',
    kind: 'estimate',
    tags: ['croatia', 'hard'],
    prompt:
      'Koliko je kilometara dugačka ukupna hrvatska obalna crta kad se zbroje kopnena obala i obale svih otoka zajedno?',
    answer: 6278,
    unit: 'km',
    min: 1000,
    max: 12000,
    hints: [
      'Sama kopnena obala ima oko 1.880 km, ali više od 1.200 otoka dodaje još preko četiri tisuće kilometara.',
      'Između 5.800 i 6.600 kilometara.',
    ],
    explanation:
      'Prema Hrvatskom hidrografskom institutu ukupna obalna crta Hrvatske iznosi 6.278 km (1.880 km kopna i 4.398 km otoka).',
  },
  {
    id: 'q-hrd-29',
    topicId: 'cijene-brojke',
    kind: 'estimate',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Koliko je metara bio visok sjeverni toranj Zagrebačke katedrale s križem prije potresa 2020. godine?',
    answer: 108,
    unit: 'm',
    min: 45,
    max: 190,
    hints: [
      'Prešao je okruglu granicu od sto metara i dugo bio najviša građevina u Hrvatskoj.',
      'Brojka je između 100 i 115 metara.',
    ],
    explanation:
      'Sjeverni toranj Zagrebačke katedrale nakon obnove Hermana Bolléa dosezao je 108 metara s križem.',
  },
  {
    id: 'q-hrd-30',
    topicId: 'guinness-rekordi',
    kind: 'estimate',
    tags: ['world', 'guinness', 'hard'],
    prompt:
      'Koliko je metara duboka Marijanska brazda (točka Challenger Deep), najdublje poznato mjesto u svjetskim oceanima?',
    answer: 10935,
    unit: 'm',
    min: 3000,
    max: 18000,
    hints: [
      'Mount Everest bi potonuo u nju i iznad vrha bi ostalo još više od dva kilometra mora.',
      'Malo manje od jedanaest kilometara dubine.',
    ],
    explanation:
      'Challenger Deep u Marijanskoj brazdi u Tihom oceanu dubok je oko 10.935 metara, gdje je tlak preko tisuću puta veći nego na površini.',
  },

  // 7. Izumi i znanost (4)
  {
    id: 'q-hrd-31',
    topicId: 'izumi-svijet',
    kind: 'choice',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Što u geologiji označava "Mohorovičićev diskontinuitet" (Moho sloj), koji je 1909. nakon potresa kod Pokupskog otkrio Andrija Mohorovičić?',
    options: [
      'Granicu između Zemljine kore i Zemljina plašta',
      'Točku na dnu oceana gdje nastaju tsunamiji',
      'Sloj u atmosferi koji odbija radiovalove',
      'Prijelaz između tekuće i čvrste jezgre Zemlje',
    ],
    correctIndex: 0,
    hints: [
      'Otkrio ga je proučavajući kako se valovi potresa naglo ubrzavaju na dubini od pedesetak kilometara.',
      'Razdvaja čvrstu vanjsku koru našeg planeta od dubljeg sloja ispod nje.',
    ],
    explanation:
      'Andrija Mohorovičić 1909. dokazao je postojanje granice između Zemljine kore i plašta, danas u cijelom svijetu poznate kao Moho.',
  },
  {
    id: 'q-hrd-32',
    topicId: 'izumi-svijet',
    kind: 'choice',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Koji je istarski profesor rođen kod Labina 1888. izumio prvi električni brzinomjer (velocimetar), prikazan na Svjetskoj izložbi u Parizu 1889.?',
    options: [
      'Josip Belušić',
      'Slavoljub Penkala',
      'Marcel Kiepach',
      'Ruđer Bošković',
    ],
    correctIndex: 0,
    hints: [
      'Njegov uređaj za kočije bilježio je brzinu, stajanje i broj putnika, pa ga smatraju pretečom tahografa i taksimetra.',
      'Prezime mu počinje na B.',
    ],
    explanation:
      'Josip Belušić iz Županića kod Labina patentirao je 1888. velocimetar, a u Parizu su ga isprobavali na više od sto gradskih kočija.',
  },
  {
    id: 'q-hrd-33',
    topicId: 'izumi-svijet',
    kind: 'choice',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Koji je kemičar rođen u Vukovaru dobio Nobelovu nagradu za kemiju 1939. godine za pionirski rad na polimetilenima i višim terpenima?',
    options: [
      'Lavoslav Ružička',
      'Vladimir Prelog',
      'Franjo Hanaman',
      'Božo Težak',
    ],
    correctIndex: 0,
    hints: [
      'Prvi je hrvatski nobelovac, a Vladimir Prelog koji je bio njegov nasljednik u Zürichu dobio je Nobela 1975.',
      'Ime mu je Lavoslav (Leopold).',
    ],
    explanation:
      'Vukovarac Lavoslav Ružička dobio je 1939. Nobelovu nagradu za kemiju, a njegova rodna kuća danas je muzej.',
  },
  {
    id: 'q-hrd-34',
    topicId: 'izumi-svijet',
    kind: 'type',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Kako se zvao izumitelj iz Zagreba koji je 1897. u Berlinu sagradio prvi metalni (aluminijski) upravljivi zračni brod, čije je nacrte kasnije otkupio grof Zeppelin?',
    accepted: ['david schwarz', 'schwarz', 'david svarc', 'david švarc'],
    displayAnswer: 'David Schwarz',
    hints: [
      'Umro je neposredno prije probnog leta, pa je pokus na Tempelhofu vodila njegova udovica Melanie.',
      'Prezime na njemačkom znači "crn".',
    ],
    explanation:
      'David Schwarz konstruirao je prvi kruti aluminijski zračni brod, a nakon njegove smrti nacrte je od njegove udovice kupio Ferdinand von Zeppelin.',
  },

  // 8. Rekordi, psihologija i svijet/povijest (6)
  {
    id: 'q-hrd-35',
    topicId: 'guinness-rekordi',
    kind: 'choice',
    tags: ['croatia', 'guinness', 'hard'],
    prompt:
      'Kako se zove najdublja jama u Hrvatskoj, smještena na sjevernom Velebitu i duboka preko 1.400 metara?',
    options: ['Lukina jama', 'Jama Baredine', 'Veternica', 'Cerovačke špilje'],
    correctIndex: 0,
    hints: [
      'Spada među dvadeset najdubljih jama na cijelom svijetu i ima najdublju podzemnu vertikalu od preko 500 metara.',
      'Dobila je ime po poginulom speleologu Ozrenu Lukiću Luki.',
    ],
    explanation:
      'Sustav Lukina jama - Trojama na Hajdučkim kukovima dubok je 1.431 metar i dom je rijetke podzemne pijavice.',
  },
  {
    id: 'q-hrd-36',
    topicId: 'papreno-party',
    kind: 'choice',
    tags: ['spicy', 'party', 'world', 'hard'],
    prompt:
      'Kako se zove neobični neurološki fenomen kod kojeg osoba doslovno "vidi" boje dok sluša glazbu ili osjeća okus kad pročita određenu riječ?',
    options: ['Sinestezija', 'Afazija', 'Prozopagnozija', 'Kinetoza'],
    correctIndex: 0,
    hints: [
      'Poznato je da su ju imali slikar Vasilij Kandinski i glazbenici poput Pharrella Williamsa i Billie Eilish.',
      'Grčki korijen znači "zajedničko osjetilo".',
    ],
    explanation:
      'Sinestezija nastaje kad podražaj jednog osjetila automatski i nesvjesno izaziva doživljaj drugog osjetila.',
  },
  {
    id: 'q-hrd-37',
    topicId: 'svijet-povijest',
    kind: 'choice',
    tags: ['croatia', 'world', 'history', 'hard'],
    prompt:
      'Koji je jedini rimski car u povijesti dobrovoljno abdicirao s prijestolja, povukao se na današnju hrvatsku obalu i navodno poručio da bi radije uzgajao kupus nego ponovno vladao?',
    options: ['Dioklecijan', 'Konstantin Veliki', 'Marko Aurelije', 'Hadrijan'],
    correctIndex: 0,
    hints: [
      'Odstupio je 305. godine i preselio se u svoju raskošnu palaču kraj Salone.',
      'Iz njegove palače izrastao je današnji Split.',
    ],
    explanation:
      'Car Dioklecijan dobrovoljno je napustio vlast 305. godine i proveo mirovinu u palači u današnjem Splitu.',
  },
  {
    id: 'q-hrd-38',
    topicId: 'svijet-povijest',
    kind: 'choice',
    tags: ['world', 'hard'],
    prompt:
      'Koja je jedina država u Južnoj Americi u kojoj je službeni jezik nizozemski?',
    options: ['Surinam', 'Gvajana', 'Urugvaj', 'Paragvaj'],
    correctIndex: 0,
    hints: [
      'Smještena je na sjeveroistočnoj obali kontinenta između Gvajane i Francuske Gvajane.',
      'Glavni grad joj je Paramaribo, a donedavno se zvala Nizozemska Gvajana.',
    ],
    explanation:
      'Surinam je stekao neovisnost od Nizozemske 1975. i jedina je država na zapadnoj hemisferi s nizozemskim kao službenim jezikom.',
  },
  {
    id: 'q-hrd-39',
    topicId: 'svijet-povijest',
    kind: 'two_lies',
    tags: ['world', 'party', 'hard'],
    prompt:
      'Dvije tvrdnje iz svjetske geografije su izmišljene, a jedna je potpuno točna. Koja?',
    options: [
      'Grad Reno u američkoj državi Nevadi leži zapadnije od Los Angelesa u Kaliforniji.',
      'Sueski kanal ima ukupno šest golemih brodskih ustava zbog razlike u visini dvaju mora.',
      'Najkraća kopnena granica na svijetu dijeli Španjolsku i Portugal.',
    ],
    correctIndex: 0,
    hints: [
      'Kalifornijska obala naglo se zakreće prema jugoistoku, što potpuno vara osjećaj za kartu.',
      'Sueski kanal uopće nema ustava (ima ih Panamski), a najkraća granica je španjolska enklava u Maroku duga 85 metara.',
    ],
    explanation:
      'Reno leži na 119,8° zapadne dužine, a Los Angeles na 118,2° zapadne dužine, pa je Reno u unutrašnjosti Nevade stvarno zapadnije od LA-a.',
  },
  {
    id: 'q-hrd-40',
    topicId: 'svijet-povijest',
    kind: 'type',
    tags: ['croatia', 'history', 'hard'],
    prompt:
      'Kako se zvao znameniti splitski humanist, zvan "otac hrvatske književnosti", koji je 1501. dovršio prvi umjetnički ep na hrvatskom jeziku "Juditu"?',
    accepted: ['marko marulic', 'marko marulić', 'marulic', 'marulić'],
    displayAnswer: 'Marko Marulić',
    hints: [
      'Njegov je lik godinama bio na novčanici od 500 kuna, a "Judita" je tiskana 1521. u Veneciji.',
      'Inicijali su mu M. M.',
    ],
    explanation:
      'Marko Marulić dovršio je "Juditu" 1501. na splitskoj čakavštini, a na latinskom je bio jedan od najčitanijih europskih pisaca svoga doba.',
  },
]
