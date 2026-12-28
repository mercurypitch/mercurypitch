// ============================================================
// Bez Filtera content pack (HR) — 30 topics, 91 prompts, 20 twists, 25 words
// ============================================================
//
// Structured as a DebateContentPack so English (content-en.ts) or custom decks
// drop straight into the same engine. Written for blind living-room playtesting.

import type { DebateContentPack } from './types'

export const DEBATE_CONTENT_HR: DebateContentPack = {
  locale: 'hr',
  topics: [
    { id: 'hrana', name: 'Hrana i svetinje', enName: 'Food & Sacred Cows' },
    { id: 'kafic', name: 'Kultura kafića', enName: 'Cafe Culture' },
    { id: 'ljeto', name: 'Ljetovanje i Jadran', enName: 'Summer & Adriatic' },
    { id: 'svadbe', name: 'Svadbe i proslave', enName: 'Weddings & Parties' },
    { id: 'obitelj', name: 'Obiteljski ručkovi', enName: 'Family Dinners' },
    {
      id: 'susjedi',
      name: 'Susjedi i zgrada',
      enName: 'Neighbors & Buildings',
    },
    { id: 'promet', name: 'Promet i parkiranje', enName: 'Traffic & Parking' },
    { id: 'posao', name: 'Posao i ured', enName: 'Work & Office' },
    { id: 'birokracija', name: 'Šalteri i država', enName: 'Bureaucracy' },
    { id: 'novac', name: 'Novac i štednja', enName: 'Money & Saving' },
    { id: 'ljubav', name: 'Veze i dejtanje', enName: 'Dating & Relationships' },
    {
      id: 'prijatelji',
      name: 'Ekipa i druženja',
      enName: 'Friends & Hangouts',
    },
    {
      id: 'mobiteli',
      name: 'Mobiteli i mreže',
      enName: 'Phones & Social Media',
    },
    { id: 'ai', name: 'AI i budućnost', enName: 'AI & The Future' },
    { id: 'zdravlje', name: 'Propuh i zdravlje', enName: 'Drafts & Health' },
    {
      id: 'stanovanje',
      name: 'Stanovanje i cimeri',
      enName: 'Living & Roommates',
    },
    {
      id: 'sport',
      name: 'Sport i kauč-izbornici',
      enName: 'Sports & Armchair Coaches',
    },
    { id: 'glazba', name: 'Glazba i izlasci', enName: 'Music & Nightlife' },
    {
      id: 'putovanja',
      name: 'Putovanja i turisti',
      enName: 'Travel & Tourists',
    },
    { id: 'skola', name: 'Škola i faks', enName: 'School & College' },
    { id: 'ljubimci', name: 'Kućni ljubimci', enName: 'Pets' },
    { id: 'moda', name: 'Moda i izgled', enName: 'Fashion & Looks' },
    { id: 'filmovi', name: 'Filmovi i serije', enName: 'Movies & TV' },
    { id: 'kupovina', name: 'Kupovina i akcije', enName: 'Shopping & Deals' },
    { id: 'praznici', name: 'Blagdani i darovi', enName: 'Holidays & Gifts' },
    {
      id: 'bonton',
      name: 'Bonton i neugodnosti',
      enName: 'Etiquette & Awkwardness',
    },
    { id: 'kuhanje', name: 'Kuhanje i dostava', enName: 'Cooking & Delivery' },
    { id: 'supermoci', name: 'Apsurdne dileme', enName: 'Absurd Dilemmas' },
    { id: 'zivot', name: 'Životne istine', enName: 'Life Truths' },
    { id: 'nocni', name: 'Noćne filozofije', enName: '3 AM Philosophy' },
  ],
  prompts: [
    // 1. Hrana
    {
      id: 'hrana-1',
      topicId: 'hrana',
      statement:
        'Burek sa sirom je jedini pravi burek i tko kaže sirnica samo glumi.',
      stanceA: 'Brani burek sa sirom',
      stanceB: 'Samo s mesom je burek',
      hintsA: [
        'U cijeloj pekari piše burek sa sirom, a pekar zna bolje od interneta.',
        'Sir spašava život u 4 ujutro, meso je za nedjeljni ručak.',
        'Jezik se mijenja, nitko ne kaže "kruh s hrenovkom", nego hot dog.',
      ],
      hintsB: [
        'Riječ ima 500 godina tradicije, ne možeš je prepisati jer si gladan.',
        'Ako je burek sa sirom, onda je i štrudla burek s jabukom.',
        'Svaki put kad netko naruči burek sa sirom, jedan pekar u Sarajevu pusti suzu.',
      ],
    },
    {
      id: 'hrana-2',
      topicId: 'hrana',
      statement:
        'Sarma je bolja tek četvrti dan kad više nitko ne zna kad je skuhana.',
      stanceA: 'Četvrti dan je vrhunac',
      stanceB: 'Svježa sarma ili ništa',
      hintsA: [
        'Prvi dan je samo proba, četvrti dan su se okusi konačno dogovorili.',
        'Ako lonac ne živi u hladnjaku barem tjedan dana, nisi kuhao sarmu.',
        'Podgrijavanje je jedina legalna alkemija u hrvatskoj kuhinji.',
      ],
      hintsB: [
        'Četvrti dan to više nije ručak nego biološki eksperiment.',
        'Kupus treba imati karakter, ne teksturu mokre salvete.',
        'Ljudi hvale sarmu četvrtog dana samo jer im je neugodno baciti pun lonac.',
      ],
    },
    {
      id: 'hrana-3',
      topicId: 'hrana',
      statement:
        'Ananas na pizzi treba zabraniti zakonom i kažnjavati prekršajno.',
      stanceA: 'Zabraniti zakonom',
      stanceB: 'Ananas na pizzi je genijalan',
      hintsA: [
        'Toplo voće pored rastopljenog sira je zločin protiv gastronomije.',
        'Sljedeći korak je kečap na tiramisu, negdje moramo povući crtu.',
        'Talijani bi nam zbog ovoga ukinuli trajektne linije.',
      ],
      hintsB: [
        'Slatko i slano je kulinarski klasik: pršut i dinja nikome ne smetaju.',
        'Svi koji ga pljuju potajno pojedu zadnji komad kad ostane u kutiji.',
        'Mrziti ananas na pizzi nije osobnost, nego internetski refleks.',
      ],
    },
    // 2. Kafić
    {
      id: 'kafic-1',
      topicId: 'kafic',
      statement:
        'Tko pije jednu kavu tri sata na terasi zaslužuje da mu konobar ugasi grijalicu.',
      stanceA: 'Tri sata je previše',
      stanceB: 'Kava od tri sata je ljudsko pravo',
      hintsA: [
        'Stol za četvero zauzet jednom praznom šalicom je ekonomska sabotaža.',
        'Ako ti se led u čaši otopio prije dva sata, nisi gost nego stanar.',
        'Naruči barem mineralnu da konobar zna da si živ.',
      ],
      hintsB: [
        'Za 3 eura po kavi kupio sam i stol, i pogled, i pravo na trač.',
        'Kava na Balkanu nije napitak nego poslovni sastanak, terapija i sabor.',
        'Brza kava postoji u Italiji, kod nas je to osobna uvreda.',
      ],
    },
    {
      id: 'kafic-2',
      topicId: 'kafic',
      statement:
        'Tko prvi posegne za računom u kafiću treba platiti bez glumljene borbe.',
      stanceA: 'Bez glumljene borbe',
      stanceB: 'Drama oko računa je sveta',
      hintsA: [
        'Svi znamo da onaj tko viče "nećeš ti!" uopće nije izvadio novčanik.',
        'Dvije minute hrvanja s konobarom samo stvaraju nelagodu cijeloj terasi.',
        'Tko se uhvatio računa, neka ga i plati kao odrasla osoba.',
      ],
      hintsB: [
        'Ako se ne boriš za račun, ispada da si jedva čekao da te netko počasti.',
        'To je nacionalni borilački sport, bez toga kava nije gotova.',
        'Moraš barem dvaput odbiti da se vidi kućni odgoj.',
      ],
    },
    // 3. Ljeto
    {
      id: 'ljeto-1',
      topicId: 'ljeto',
      statement:
        'Ostavljanje ručnika na plaži u 6 ujutro je potpuno legitimna strategija.',
      stanceA: 'Brani rani ručnik',
      stanceB: 'Ručnik treba baciti u more',
      hintsA: [
        'Tko se digao u 5:45 na godišnjem zaslužio je pola metra hlada.',
        'To je slobodno tržište sunca: prvi došao, prvi zauzeo.',
        'Bez ručnika bi se ljudi tukli suncobranima u 10 ujutro.',
      ],
      hintsB: [
        'Ručnik nije vlasnički list, a plaža nije tvoj balkon.',
        'Nema ništa jadnije od 40 praznih ležaljki dok vlasnici doručkuju u apartmanu.',
        'Komunalni redar s kamionom u 7 ujutro je jedino pravedno rješenje.',
      ],
    },
    {
      id: 'ljeto-2',
      topicId: 'ljeto',
      statement:
        'Apartman s bakinim namještajem iz 1982. za 180 eura noć je kulturna baština.',
      stanceA: 'To je autentični šarm',
      stanceB: 'Čista pljačka s pogledom',
      hintsA: [
        'Gdje ćeš drugdje spavati pod goblenom jelena i imati pogled na more?',
        'Retro estetika u Berlinu košta duplo više, samo ovdje dobiješ i smokve.',
        'Nitko ne dolazi na Jadran gledati zidove, bitan je samo klima-uređaj.',
      ],
      hintsB: [
        'Krevet koji škripi na svaki uzdah ne vrijedi 180 eura ni da je na Mjesecu.',
        'Plaćam luksuz, a u kuhinji imam tri rasparene šalice i nož koji ne reže maslac.',
        'Klima koja se naplaćuje 10 eura extra je definicija bezobrazluka.',
      ],
    },
    {
      id: 'ljeto-3',
      topicId: 'ljeto',
      statement:
        'Punjena paprika u plastičnoj posudi na plaži bolja je od svakog restorana.',
      stanceA: 'Ručak iz torbe pobjeđuje',
      stanceB: 'Restoran na rivi bez rasprave',
      hintsA: [
        'Nakon plivanja slani paradajz i pohana piletina imaju Michelin okus.',
        'Uštediš 80 eura i ne čekaš konobara 45 minuta za mlake lignje.',
        'Čim otvoriš kutiju ispod bora, pola plaže ti zavidi.',
      ],
      hintsB: [
        'Pijesak u pohanom mesu nije začin nego kazna.',
        'Na godišnjem si da se odmoriš, ne da nosiš pola hladnjaka po 38 stupnjeva.',
        'Miris toplog kuhanog jajeta na plaži trebao bi biti zabranjen Ženevskom konvencijom.',
      ],
    },
    // 4. Svadbe
    {
      id: 'svadbe-1',
      topicId: 'svadbe',
      statement:
        'Na svadbi treba uvesti javnu ploču tko je koliko stavio u kuvertu.',
      stanceA: 'Javna ploča kuverti',
      stanceB: 'Kuverte moraju ostati tajna',
      hintsA: [
        'Kraj praznih kuverti i rođaka koji pojedu janjetine za troje pa daju 20 eura.',
        'Transparentnost rješava sva ogovaranja idući ponedjeljak.',
        'Tko da najviše dobije pravo naručiti dvije pjesme kod benda.',
      ],
      hintsB: [
        'Svadba je slavlje ljubavi, a ne aukcija na stočnom sajmu.',
        'Pola rodbine bi se potuklo prije juhe kad bi vidjelo tablicu.',
        'Ako te zanima povrat investicije, otvori kiosk a ne svadbu za 300 ljudi.',
      ],
    },
    {
      id: 'svadbe-2',
      topicId: 'svadbe',
      statement:
        'Svadba preko 80 ljudi nije slavlje nego logistička noćna mora.',
      stanceA: 'Mala svadba je spas',
      stanceB: 'Bez 250 ljudi nije svadba',
      hintsA: [
        'Ne znam imena polovice rodbine iz trećeg koljena, zašto im plaćam večeru?',
        'Na maloj svadbi stvarno stigneš popričati sa svakim gostom.',
        'Novac od 200 nepoznatih stolica radije potroši na putovanje života.',
      ],
      hintsB: [
        'Što je veća sala, to je luđi vlakić u 2 ujutro.',
        'Velika svadba je jedino mjesto gdje odjednom riješiš svu rodbinu za 10 godina.',
        'Na svadbi od 30 ljudi svi odu doma u 23:30 kao sa seminara.',
      ],
    },
    // 5. Obitelj
    {
      id: 'obitelj-1',
      topicId: 'obitelj',
      statement:
        'Pitanje "Kad ćeš se ženiti / udati?" treba smjeti odgovoriti pitanjem "A koliko imaš na računu?"',
      stanceA: 'Uzvrati istom mjerom',
      stanceB: 'Baka samo želi najbolje',
      hintsA: [
        'Ako si dovoljno hrabar za moj ljubavni život, budi hrabar i za svoju mirovinu.',
        'Jedno takvo protupitanje kupi ti mir za sljedećih pet Božića.',
        'Osobne granice vrijede i za stolom sa francuskom salatom.',
      ],
      hintsB: [
        'Rodbina jednostavno ne zna drugu temu za small talk osim vjenčanja i vremena.',
        'Svađa nad juhom pokvari ručak svima, samo se nasmij i promijeni temu.',
        'Jednog dana će ti faliti ta naporna pitanja kad stol utihne.',
      ],
    },
    {
      id: 'obitelj-2',
      topicId: 'obitelj',
      statement:
        'Obiteljska WhatsApp grupa smije slati samo hitne vijesti, nikako cvjetiće za dobro jutro.',
      stanceA: 'Zabrana cvjetića i GIF-ova',
      stanceB: 'Cvjetići su čista ljubav',
      hintsA: [
        'U 6:14 ujutro 12 šljokičastih ruža s natpisom "Ugodan utorak" je teror.',
        'Bitna poruka o ručku se zagubi ispod 40 lančanih slika mačića.',
        'Memorija mobitela mi je 80% tuđih kavica i anđelčića.',
      ],
      hintsB: [
        'To je tvojih starijih način da kažu da misle na tebe svaki dan.',
        'Mutiraj grupu i pusti ljude da uživaju u šljokicama.',
        'Kad jednom prestanu stizati ružice u 6 ujutro, bit će ti žao.',
      ],
    },
    // 6. Susjedi
    {
      id: 'susjedi-1',
      topicId: 'susjedi',
      statement:
        'Bušenje zidova u subotu u 8 ujutro je moralno opravdano ako imaš majstora samo tad.',
      stanceA: 'Majstor diktira termin',
      stanceB: 'Subota do 10 je sveta tišina',
      hintsA: [
        'Dobrog majstora čekaš tri mjeseca, kad kaže subota u 8, pališ hilticu.',
        'Kućni red kaže od 7 ili 8, zakon je na mojoj strani.',
        'Dva sata buke sad spašavaju tjedne gnjavaže kasnije.',
      ],
      hintsB: [
        'U subotu u 8 ujutro jedini dozvoljeni zvuk je zujanje aparata za kavu.',
        'Nitko na svijetu ne buši 140 rupa u istom zidu, taj susjed gradi metro.',
        'Ako probudiš cijelu zgradu u subotu, dužan si svakom stanu po kavu.',
      ],
    },
    {
      id: 'susjedi-2',
      topicId: 'susjedi',
      statement:
        'Susjeda koja zna sve o svima u zgradi korisnija je od sigurnosnih kamera.',
      stanceA: 'Živi nadzorni sustav',
      stanceB: 'Nema gore stvari od zabadala',
      hintsA: [
        'Zna kad je došao poštar, tko je ostavio smeće i je li ti pukla cijev.',
        'Radi 24/7 bez pretplate, bez struje i s boljim zumom od 4K kamere.',
        'Lopovi zaobilaze zgradu u kojoj se zavjesa na drugom katu uvijek miče.',
      ],
      hintsB: [
        'Ne možeš donijeti ni vrećicu iz dućana bez potpune revizije sadržaja.',
        'Tri minute nakon što ti dođe gost, pola ulice već bira ime za dijete.',
        'Privatnost vrijedi više od informacije tko je parkirao na žutom.',
      ],
    },
    // 7. Promet
    {
      id: 'promet-1',
      topicId: 'promet',
      statement:
        'Sva četiri žmigavca daju ti legalno pravo stati ispred pekare na "samo dvije minute".',
      stanceA: 'Sva četiri su sveti štit',
      stanceB: 'Pauk bez milosti',
      hintsA: [
        'Zove se "parkiram po burek" i cijeli grad funkcionira na tom prešutnom dogovoru.',
        'Ako nema mjesta u krugu od 2 km, 90 sekundi sa žmigavcima nikog nije ubilo.',
        'Svi to psuju dok sami ne ogladne na putu s posla.',
      ],
      hintsB: [
        'Tvoje "dvije minute" redovito blokiraju tramvaj, autobus i hitnu pomoć.',
        'Sva četiri znače kvar na vozilu, a glad za kroasanom nije kvar.',
        'Prošetaj 150 metara, neće ti otpasti noge.',
      ],
    },
    {
      id: 'promet-2',
      topicId: 'promet',
      statement:
        'Ljudi koji voze 10 ispod ograničenja opasniji su od onih koji voze 10 iznad.',
      stanceA: 'Spori stvaraju kaos',
      stanceB: 'Brzina je uvijek krivac',
      hintsA: [
        'Spori vozač u lijevoj traci tjera 20 živčanih ljudi u rizična pretjecanja.',
        'Tko vozi 35 po praznoj aveniji očito nije siguran ni gdje je kočnica.',
        'Promet teče sigurno kad svi prate ritam, ne kad netko glumi pokretnu prepreku.',
      ],
      hintsB: [
        'Fizika ne mari za tvoje živce, veća brzina znači teži sudar.',
        'Ograničenje je maksimum, ne minimalna brzina na utrci Formule 1.',
        'Ako ti 3 minute kašnjenja unište dan, trebao si krenuti ranije.',
      ],
    },
    {
      id: 'promet-3',
      topicId: 'promet',
      statement: 'Električne romobile treba potpuno maknuti s nogostupa.',
      stanceA: 'Van s nogostupa odmah',
      stanceB: 'Romobili su spas za grad',
      hintsA: [
        'Bešumni projektil od 25 km/h iza leđa pješaka je recept za traumu.',
        'Polovica vozača jednom rukom drži volan, a drugom tipka poruku.',
        'Pješak više ne može napraviti korak u stranu bez retrovizora na glavi.',
      ],
      hintsB: [
        'Jedan romobil znači jedan auto manje u jutarnjoj gužvi.',
        'Problem nisu romobili nego nedostatak biciklističkih staza.',
        'Kad kasniš na spoj ili sastanak, romobil je čudo modernog doba.',
      ],
    },
    // 8. Posao
    {
      id: 'posao-1',
      topicId: 'posao',
      statement:
        'Devedeset posto poslovnih sastanaka moglo je biti jedan kratki mail od tri rečenice.',
      stanceA: 'Skoro sve može u mail',
      stanceB: 'Sastanci spašavaju stvar',
      hintsA: [
        'Sat vremena slušamo ljude kako čitaju slajdove koje smo sami mogli pročitati za minutu.',
        'Sastanak o tome kad ćemo imati sljedeći sastanak je vrhunac korporativnog apsurda.',
        'Dok mi pričamo na Zoomu, pravi posao stoji netaknut.',
      ],
      hintsB: [
        'Mail od tri rečenice završi u 47 reply-all odgovora i nitko ništa ne shvati.',
        'Uživo za 10 minuta riješiš nesporazum koji bi mailom trajao tjedan dana.',
        'Bez sastanaka pola tima nikad ne bi znalo na čemu druga polovica radi.',
      ],
    },
    {
      id: 'posao-2',
      topicId: 'posao',
      statement:
        'Rad od kuće u pidžami čini ljude produktivnijima nego osam sati u uredu.',
      stanceA: 'Rad od kuće pobjeđuje',
      stanceB: 'Ured je nezamjenjiv',
      hintsA: [
        'Uštediš dva sata prometa dnevno i ne glumiš da radiš kad je sve gotovo.',
        'U pidžami i sa svojom kavom odradiš u 4 sata što u uredu razvučeš na 8.',
        'Nema kolege koji ti stoji iznad ramena da pita "imaš minutu?" svakih pola sata.',
      ],
      hintsB: [
        'Rad od kuće znači da u 11 sati pereš veš i buljiš u hladnjak.',
        'Kad živiš i radiš u istoj sobi, nikad zapravo ne odeš s posla.',
        'Najbolje ideje i tračevi nastaju kraj uredskog aparata za kavu.',
      ],
    },
    {
      id: 'posao-3',
      topicId: 'posao',
      statement:
        'Svatko tko na LinkedInu piše "ponizan i počašćen" zapravo samo hvali samog sebe.',
      stanceA: 'Čisto prikriveno hvalisanje',
      stanceB: 'To je samo pravilo mreže',
      hintsA: [
        'Nitko tko je stvarno ponizan ne napiše esej od 600 riječi o vlastitoj nagradi.',
        'Priče tipa "pas mi je pojeo cipelu, evo 5 lekcija o B2B prodaji" su komedija.',
        'Bilo bi iskrenije napisati "gle kako mi dobro ide, zavidite mi".',
      ],
      hintsB: [
        'LinkedIn je životopis uživo: ako se sam ne pohvališ, tko će?',
        'Ljudi dobivaju bolje poslove i klijente zbog tih objava, ma koliko bile slatke.',
        'Svaka mreža ima svoj jezik, na Instagramu glume ljepotu, ovdje uspjeh.',
      ],
    },
    // 9. Birokracija
    {
      id: 'birokracija-1',
      topicId: 'birokracija',
      statement:
        'Pečat na papiru daje dokumentu ozbiljnost koju QR kod nikad neće imati.',
      stanceA: 'Živio plavi pečat',
      stanceB: 'Pečat je relikt kamenog doba',
      hintsA: [
        'Zvuk udarca pečata znači da si preživio šalter i pobijedio sustav.',
        'Papir s pečatom možeš staviti u fascikl, QR kod nestane čim crkne baterija.',
        'Bez pečata svatko u Wordu može isprintati da je vlasnik pola ulice.',
      ],
      hintsB: [
        'Plaćamo 15 eura biljega za komad gume koji svatko napravi za 5 minuta.',
        'Digitalni potpis je kriptografski nemoguće lažirati, pečat napraviš od krumpira.',
        'Zbog pečata uzimamo slobodan dan s posla da bismo stajali u redu.',
      ],
    },
    {
      id: 'birokracija-2',
      topicId: 'birokracija',
      statement:
        'Kad ti na šalteru kažu "fali vam jedan papir", to je karakter-building iskustvo.',
      stanceA: 'Čeliči živce i karakter',
      stanceB: 'Čisto iživljavanje nad narodom',
      hintsA: [
        'Tko preživi hrvatski šalter, može pregovarati i s najtežim klijentima na svijetu.',
        'Naučiš nositi cijelu životnu dokumentaciju u jednoj fascikli kao profesionalac.',
        'To je zadnji oblik analogne avanture i potrage za blagom u 21. stoljeću.',
      ],
      hintsB: [
        'Taj papir ionako već imaju u sustavu, samo im se ne da kliknuti dvaput.',
        'Uvijek ti fali papir za koji nikad nisu napisali na webu da postoji.',
        'Radno vrijeme šaltera od 9 do 11:30 je dizajniran da zaposleni ljudi polude.',
      ],
    },
    // 10. Novac
    {
      id: 'novac-1',
      topicId: 'novac',
      statement:
        'Bolje je potrošiti novac na putovanja i provode nego štedjeti za stan koji nikad nećeš kupiti.',
      stanceA: 'Živi sad, putuj i troši',
      stanceB: 'Štedi za krov nad glavom',
      hintsA: [
        'Dok uštediš za polog, kvadrat je poskupio za još jedan tvoj auto.',
        'S 70 godina se sjećaš Lisabona i koncerata, ne kamatne stope na štednji.',
        'Inflacija ti ionako pojede čarapu, bolje da pojedeš ti dobru večeru.',
      ],
      hintsB: [
        'Uspomene iz Balija ti neće platiti stanarinu kad gazda digne najam 40 posto.',
        'Jednom kad imaš svoj zid, svako buduće putovanje je bez grča u želucu.',
        'Ljudi koji nikad ne štede uvijek se čude kako ih svaka zima iznenadi.',
      ],
    },
    {
      id: 'novac-2',
      topicId: 'novac',
      statement: 'Kava od 4 eura je skroz ok ako je pogled dobar.',
      stanceA: 'Plaćaš pogled i doživljaj',
      stanceB: '4 eura za vodu i zrno je ludost',
      hintsA: [
        'Ne plaćaš 7 grama kave nego prvi red do mora i sat vremena mira.',
        'Kino karta je 10 eura za dva sata sjedenja u mraku, ovdje imaš sunce.',
        'Tko želi jeftinu kavu ima džezvu kod kuće.',
      ],
      hintsB: [
        'U Italiji na trgu iz 15. stoljeća popiješ bolji espresso za euro i pol.',
        'Kad kava košta kao pola kile mljevenog mesa, netko je izgubio kompas.',
        'Nije ni pogled tako dobar ako sjediš pokraj kontejnera na rivi.',
      ],
    },
    // 11. Ljubav
    {
      id: 'ljubav-1',
      topicId: 'ljubav',
      statement:
        'Na prvom spoju račun se uvijek dijeli pola-pola, bez iznimke.',
      stanceA: 'Pola-pola je jedino fer',
      stanceB: 'Tko je zvao, taj plaća',
      hintsA: [
        'Nitko nikome nije ništa dužan i nema neugodnog osjećaja nakon spoja.',
        '2026. je godina, ravnopravnost vrijedi i kad konobar donese terminal.',
        'Odmah vidiš je li druga osoba došla zbog tebe ili besplatne večere.',
      ],
      hintsB: [
        'Ako si nekoga pozvao na večeru, budi domaćin i plati bez kalkulatora.',
        'Vađenje kalkulatora na prvom spoju ubija svaku romantiku u sekundi.',
        'Lijepa gesta ostavlja dojam, drugi spoj plati druga strana.',
      ],
    },
    {
      id: 'ljubav-2',
      topicId: 'ljubav',
      statement:
        'Bolje je biti sam zauvijek nego u vezi u kojoj stalno glumite sretan par na Instagramu.',
      stanceA: 'Bolje sam nego lažno',
      stanceB: 'Parovi se samo vole pohvaliti',
      hintsA: [
        'Što je duži ljubavni opis ispod fotke, to je veća svađa bila pet minuta ranije.',
        'Mir u vlastitom stanu vrijedi više od 140 lajkova s godišnjice.',
        'Ljubav koja treba publiku da bi postojala ionako je na klimavim nogama.',
      ],
      hintsB: [
        'Ljudi dijele lijepe trenutke, nitko normalan ne objavljuje svađu oko suđa.',
        'Solo ljudi često iz ljubomore analiziraju tuđe profile.',
        'Čak i nesavršena veza ima nekoga tko ti donese čaj kad si bolestan.',
      ],
    },
    {
      id: 'ljubav-3',
      topicId: 'ljubav',
      statement:
        'Zajednička lozinka za mobitel je znak povjerenja, ne kontrole.',
      stanceA: 'Partner zna šifru',
      stanceB: 'Mobitel je privatna zona',
      hintsA: [
        'Tko skriva mobitel okrenut licem prema stolu, obično ima razlog.',
        'Super je praktično kad voziš pa ti partner pusti pjesmu ili odgovori mami.',
        'Ako dijelimo krevet i kredit, valjda možemo i PIN od 4 broja.',
      ],
      hintsB: [
        'U mobitelu nisu samo moje tajne nego i povjerljive poruke mojih prijatelja.',
        'Povjerenje znači da NE trebaš provjeravati, ne da imaš stalni nadzor.',
        'Svatko treba mali prostor privatnosti, čak i za glupu povijest pretraživanja.',
      ],
    },
    // 12. Prijatelji
    {
      id: 'prijatelji-1',
      topicId: 'prijatelji',
      statement:
        'Otkazati dogovor u zadnji tren jer ti se jednostavno ne da izlaziti sasvim je u redu.',
      stanceA: 'Iskreno otkazivanje je ok',
      stanceB: 'To je najveća izdaja ekipe',
      hintsA: [
        'Bolje ostati doma nego sjediti u kafiću kao pokisla krpa.',
        'Pravi prijatelji razumiju da su baterije na 2 posto.',
        'Najljepši osjećaj na svijetu je kad i druga osoba prizna da joj se nije dalo.',
      ],
      hintsB: [
        'Već sam se obukao, obuo cipele i organizirao cijelu večer oko tebe.',
        'Ako otkažeš 15 minuta prije, iduća tri puta zovemo te zadnjeg.',
        'Prijateljstvo se održava pojavljivanjem, čak i kad je kauč udoban.',
      ],
    },
    {
      id: 'prijatelji-2',
      topicId: 'prijatelji',
      statement:
        'Prijatelj koji kasni 20 minuta na svaki dogovor zapravo ne poštuje tvoje vrijeme.',
      stanceA: 'Kašnjenje je nepoštovanje',
      stanceB: '20 minuta je akademska toplina',
      hintsA: [
        'Svi imamo isti sat na mobitelu: tko hoće stići na avion, uvijek stigne.',
        'Njegovih "evo me za 5 minuta" znači da tek izlazi iz tuša.',
        'Dok ja čekam sam za stolom, on misli da je njegovo vrijeme važnije od mog.',
      ],
      hintsB: [
        'Neki ljudi su jednostavno vremenski optimisti, nije iz zlobe.',
        'Samo mu reci da je dogovor pola sata ranije i problem zauvijek riješen.',
        'Najzabavniji ljudi u svakoj ekipi uvijek kasne, štreberi dođu 10 min prerano.',
      ],
    },
    // 13. Mobiteli
    {
      id: 'mobiteli-1',
      topicId: 'mobiteli',
      statement:
        'Glasovna poruka duža od 45 sekundi je osobni napad i nitko je ne mora poslušati.',
      stanceA: 'Preko 45s je podcast, ne poruka',
      stanceB: 'Glasovne su brže i toplije',
      hintsA: [
        'Ako traje 4 minute, nazovi me ili napiši tri natuknice.',
        'Ne mogu pretražiti glasovnu kad zaboravim u koliko sati se nalazimo.',
        'Prvih 30 sekundi je ionako "eeee, čekaj, evo, znači, htjedoh reći...".',
      ],
      hintsB: [
        'Dok hodam ili vozim, glasovna je jedini siguran način da odgovorim.',
        'U glasu čuješ ton i šalu, u tekstu sve zvuči pasivno-agresivno.',
        'Imaš gumb 2x brzina — prestani dramiti i stisni play.',
      ],
    },
    {
      id: 'mobiteli-2',
      topicId: 'mobiteli',
      statement:
        'Tko ostavi "seen" i ne odgovori tri dana, nema pravo lajkati tvoj story.',
      stanceA: 'Odgovori prije nego lajkaš',
      stanceB: 'Lajk nije obaveza za razgovor',
      hintsA: [
        'Imaš vremena skrolati sat vremena, a nemaš 4 sekunde za "ne mogu"?',
        'Lajk nakon trodnevnog seena je kao da mi mahneš s druge strane ulice i pobjegneš.',
        'Osnovna digitalna pristojnost: riješi inbox prije nego glumiš podršku.',
      ],
      hintsB: [
        'Lajk je bez mozga u tramvaju, za pravi odgovor treba mir i fokus.',
        'Nitko ti ne duguje instant dostupnost 24 sata dnevno.',
        'Ako pratiš tko ti je kad vidio poruku, problem nije u meni.',
      ],
    },
    // 14. AI
    {
      id: 'ai-1',
      topicId: 'ai',
      statement:
        'Za pet godina umjetna inteligencija će birati partnere bolje nego što mi sami biramo.',
      stanceA: 'AI će birati bolje',
      stanceB: 'Ljubav nije algoritam',
      hintsA: [
        'Pogledaj naše bivše: realno, teže je izabrati gore nego što smo sami birali.',
        'Algoritam bar ne pada na karizmu nekoga tko ima 12 crvenih zastavica.',
        'Usporedi navike spavanja, trošenja i humora prije prvog pića.',
      ],
      hintsB: [
        'Kemija je potpuno iracionalna, najljepše veze nastanu mimo svake logike.',
        'AI će nam spojiti dosadne klonove samih sebe bez imalo iskre.',
        'Ne želim da mi server bira s kim ću dijeliti život i daljinski.',
      ],
    },
    {
      id: 'ai-2',
      topicId: 'ai',
      statement:
        'Ljudi koji govore "hvala" i "molim" ChatGPT-u samo su pametni jer se osiguravaju za budućnost.',
      stanceA: 'Pristojnost prema AI je pametna',
      stanceB: 'Pričaš s kalkulatorom, saberi se',
      hintsA: [
        'Kad roboti preuzmu vlast, bar ću biti na listi pristojnih ljudi.',
        'Pristojnost je navika: ako si grub prema stroju, postaneš grub i prema konobaru.',
        'Ništa me ne košta napisati "molim", a odgovori stvarno djeluju ljepše.',
      ],
      hintsB: [
        'Trošiš električnu energiju podatkovnog centra na toster bez osjećaja.',
        'Govoriš li i mikrovalnoj "hvala draga" kad podgrije grah?',
        'Kratke, jasne naredbe su jedini normalan način korištenja alata.',
      ],
    },
    // 15. Propuh i zdravlje
    {
      id: 'zdravlje-1',
      topicId: 'zdravlje',
      statement:
        'Propuh je stvarna medicinska prijetnja koju samo zapadna medicina odbija priznati.',
      stanceA: 'Propuh je tihi ubojica',
      stanceB: 'Propuh je balkanski mit',
      hintsA: [
        'Otvori dva prozora na 10 minuta i sutra ne možeš okrenuti vrat, slučajnost?',
        'Bake su preživjele sve bez Googlea upravo zato što su zatvarale vrata.',
        'Hladno strujanje zraka na oznojen mišić stvarno ukoči živac.',
      ],
      hintsB: [
        'U Njemačkoj zrače stan svaka dva sata usred zime i svi su živi.',
        'U cijelom ostatku planeta zovu to "svjež zrak", samo kod nas "smrt".',
        'Ukočio si se od sjedenja za kompjuterom 12 sati, ne od otvorenog balkona.',
      ],
    },
    {
      id: 'zdravlje-2',
      topicId: 'zdravlje',
      statement: 'Rakija rješava više kućnih tegoba nego pola ljekarne.',
      stanceA: 'Rakija je univerzalni lijek',
      stanceB: 'Dosta s djedovom medicinom',
      hintsA: [
        'Izvana za obloge, iznutra za želudac, a za dušu odmah nakon posla.',
        'Nema nuspojava napisanih na papiru dugom dva metra.',
        'Tradicija od 400 godina ne može biti potpuno u krivu.',
      ],
      hintsB: [
        'Jedina stvar koju rakija liječi je sram da zapjevaš na stolu.',
        'Stavljati rakiju na temperaturu u 2026. je recept za hitnu.',
        'Zovemo je lijekom samo da nam bude lakše natočiti još jednu u 10 ujutro.',
      ],
    },
    // 16. Stanovanje
    {
      id: 'stanovanje-1',
      topicId: 'stanovanje',
      statement:
        'Gosti se u mom stanu MORAJU izuti, makar došli na pet minuta u svečanim cipelama.',
      stanceA: 'Bez izuvanja nema ulaza',
      stanceB: 'Ne tjeraj goste u čarape',
      hintsA: [
        'Po ulici hodaš po svemu i svačemu, nećeš mi to razmazati po tepihu.',
        'Imam 8 pari gostinskih papuča, nitko neće ozepsti.',
        'Moj pod, moja pravila, moja metla.',
      ],
      hintsB: [
        'Netko se sređivao sat vremena za večeru, a ti mu daš raspale frotirne papuče.',
        'Što ako gost ima rupu na čarapi? Stvaraš mu nepotrebnu traumu.',
        'Pod se obriše za 3 minute kad gosti odu, gostoprimstvo je važnije.',
      ],
    },
    {
      id: 'stanovanje-2',
      topicId: 'stanovanje',
      statement:
        'Klima na 19 stupnjeva ljeti jedini je dokaz da živimo u civilizaciji.',
      stanceA: '19 stupnjeva i deka',
      stanceB: '25 stupnjeva je jedino normalno',
      hintsA: [
        'Nisam kupio klimu da mi u sobi bude mlako kao u čekaonici.',
        'Ljeto je dobro samo kad se u stanu možeš pokriti laganom dekicom.',
        'Tko se žali da je hladno uvijek može obući majicu, ja ne mogu skinuti kožu.',
      ],
      hintsB: [
        'Kad izađeš iz 19 na 37 vani, tijelo ti doživi srčani reset.',
        'Račun za struju na 19 stupnjeva izgleda kao broj mobitela.',
        'Ljudi na 19 u srpnju su isti oni koji zimi griju na 27 u kratkim rukavima.',
      ],
    },
    // 17. Sport
    {
      id: 'sport-1',
      topicId: 'sport',
      statement:
        'Svaki Hrvat s kauča stvarno bi bolje složio prvih 11 reprezentacije od izbornika.',
      stanceA: 'Kauč-izbornici su u pravu',
      stanceB: 'Pustite struku na miru',
      hintsA: [
        'Cijeli kafić u 60. minuti vidi tko ne može više trčati, jedino klupa čeka 88. minutu.',
        'Imamo 3,8 milijuna izbornika i stalno osvajamo medalje, sustav radi.',
        'Kad gledam s piva i čipsa, imam širu sliku terena nego netko uz aut-liniju.',
      ],
      hintsB: [
        'Nisi potrčao od tjelesnog u srednjoj, a objašnjavaš taktiku osvajačima Lige prvaka.',
        'Lako je biti pametan nakon utakmice kad znaš tko je promašio penal.',
        'Da kafić bira postavu, svaku utakmicu bismo igrali s pet napadača i bez obrane.',
      ],
    },
    {
      id: 'sport-2',
      topicId: 'sport',
      statement:
        'Odlazak u teretanu bez da ikome kažeš ili objaviš na storyju se uopće ne računa.',
      stanceA: 'Moraš se pohvaliti treningom',
      stanceB: 'Treniraj u tišini',
      hintsA: [
        'Mučio sam se sat vremena na čučnjevima, zaslužio sam bar 15 vatrica u DM.',
        'Javna objava te drži discipliniranim jer sad svi znaju da si krenuo.',
        'Motiviraš i druge ljude s kauča da se konačno pokrenu.',
      ],
      hintsB: [
        'Više vremena provedeš tražeći dobro svjetlo u ogledalu nego dižući utege.',
        'Rezultati se vide na majici, ne na fotografiji znojnog ručnika.',
        'Najjači ljudi u teretani nikad nemaju mobitel u ruci.',
      ],
    },
    // 18. Glazba
    {
      id: 'glazba-1',
      topicId: 'glazba',
      statement:
        'Nitko ne voli cajke trijezan, ali u 2 ujutro svi znaju svaku riječ.',
      stanceA: 'Istina koju svi skrivaju',
      stanceB: 'Čista kleveta i generalizacija',
      hintsA: [
        'Krene se s indie rockom u 21h, a u 02:15 svi su na stolovima i grle se.',
        'Najglasnije pjevaju upravo oni koji cijelu večer pričaju da slušaju samo jazz.',
        'Dobra zabava ne pita za glazbenu diplomu nego za emociju u refrenu.',
      ],
      hintsB: [
        'Postoje ljudi koji se vrhunski zabave i na rocku, trešu i 80-ima do zore.',
        'To što su ljudi umorni i pijani u 2 ujutro ne znači da je glazba dobra.',
        'Nemoj svoje glazbene grijehe pripisivati svima u sobi.',
      ],
    },
    {
      id: 'glazba-2',
      topicId: 'glazba',
      statement:
        'Na koncertima treba potpuno zabraniti snimanje mobitelom dulje od 10 sekundi.',
      stanceA: 'Spusti mobitel i uživaj',
      stanceB: 'Platio sam kartu, snimam što hoću',
      hintsA: [
        'Platio sam 90 eura da gledam bend uživo, ne 400 tuđih ekrana ispred nosa.',
        'Nitko na svijetu nikad nije pogledao taj svoj mutni video s krčećim basom.',
        'Kad nema mobitela, publika stvarno pleše i energija je deset puta bolja.',
      ],
      hintsB: [
        'Lijepo je za pet godina ponovno vidjeti omiljenu pjesmu sa svog mjesta.',
        'Platio sam istu kartu kao i ti: ako nikoga ne udaram, pusti me na miru.',
        'Zabrane na koncertima pretvaraju zabavu u školsku ekskurziju.',
      ],
    },
    // 19. Putovanja
    {
      id: 'putovanja-1',
      topicId: 'putovanja',
      statement:
        'Pljeskanje pilotu kad avion sleti je lijepa tradicija, ne seljakluk.',
      stanceA: 'Plješći pilotu bez srama',
      stanceB: 'Prestani pljeskati, to mu je posao',
      hintsA: [
        'Čovjek je upravo spustio 80 tona metala s neba u komadu, zaslužio je aplauz.',
        'Tko se boji letenja iskreno osjeti olakšanje i pljesak podigne atmosferu.',
        'Ljudi su postali previše cinični, malo zajedničkog veselja nikom ne šteti.',
      ],
      hintsB: [
        'Plješćeš li i vozaču tramvaja kad stane na Trgu bez da ikog zgazi?',
        'Pilot ionako ne čuje ništa kroz blindirana vrata kokpita.',
        'Nema bržeg načina da cijeli avion zna da letiš prvi put u životu.',
      ],
    },
    {
      id: 'putovanja-2',
      topicId: 'putovanja',
      statement:
        'Ljudi koji ustaju u prolazu aviona čim kotači dotaknu pistu trebaju izaći zadnji.',
      stanceA: 'Kazni ih zadnjim izlazom',
      stanceB: 'Ljudi se samo žele protegnuti',
      hintsA: [
        'Vrata se neće otvoriti brže zato što mi guraš ruksak u uho 12 minuta.',
        'Svi ćemo ionako stajati zajedno na istoj traci za kofere za 10 minuta.',
        'Stajanje pogrbljen ispod pretinca za prtljagu je definicija besmislene žurbe.',
      ],
      hintsB: [
        'Nakon tri sata u sjedalu za hobite, ustajanje spašava koljena i leđa.',
        'Netko ima tijesno presjedanje za 35 minuta i svaka minuta mu znači.',
        'Nikoga ne diram ako stojim na svom mjestu dok čekam red.',
      ],
    },
    // 20. Škola i faks
    {
      id: 'skola-1',
      topicId: 'skola',
      statement:
        'U školama treba ukinuti pola napredne matematike i uvesti poreze, kredite i kuhanje.',
      stanceA: 'Praktični život umjesto integrala',
      stanceB: 'Matematika gradi mozak',
      hintsA: [
        'Znam izračunati sinus kuta, a nemam pojma kako pročitati platnu listu.',
        'Nitko u odraslom životu nije bankrotirao zbog polinoma, ali zbog minusa jest.',
        'Kuhanje tri normalna jela korisnije je od pamćenja 14 godina bitaka napamet.',
      ],
      hintsB: [
        'Matematika te uči logički razmišljati da te nitko ne prevari na tom kreditu.',
        'Porezni zakoni se mijenjaju svake tri godine, matematika je vječna.',
        'Kuhanje i račune te trebaju naučiti roditelji doma, ne škola.',
      ],
    },
    {
      id: 'skola-2',
      topicId: 'skola',
      statement:
        'Studenti koji uče zadnju noć prije ispita snalažljiviji su u životu od štrebera.',
      stanceA: 'Noć prije ispita stvara pobjednike',
      stanceB: 'Redoviti rad uvijek pobjeđuje',
      hintsA: [
        'Tko u 14 sati s dvije kave savlada 300 stranica, spreman je za svaki poslovni rok.',
        'U stvarnom životu ionako sve uvijek gori pet minuta do dvanaest.',
        'Štreber se zaledi čim pitanje nije iz skripte, kampanjac improvizira i prođe.',
      ],
      hintsB: [
        'Znanje iz jedne noći ispari čim izađeš iz predavaonice.',
        'Živjeti u stalnom stresu i srčanom pulsu od 140 nije snalažljivost nego loša organizacija.',
        'Ne želim da me operira kirurg koji je anatomiju učio večer prije.',
      ],
    },
    // 21. Ljubimci
    {
      id: 'ljubimci-1',
      topicId: 'ljubimci',
      statement:
        'Ljudi koji svom psu slave rođendan s tortom i kapicom pretjerali su preko svake mjere.',
      stanceA: 'To je otišlo predaleko',
      stanceB: 'Pas je član obitelji, pusti ih',
      hintsA: [
        'Pas ne zna ni koji je dan u tjednu, a kamoli da puni četiri godine.',
        'Kad pas ima skupljeg frizera od vlasnika, svijet je malo skrenuo.',
        'Zoveš prijatelje na rođendan psa — to je skriveni test našeg strpljenja.',
      ],
      hintsB: [
        'Pas te voli više nego 90 posto ljudi, zaslužio je bar tu mesnu tortu jednom godišnje.',
        'Nikome ne šteti, a fotka psa s kapicom popravi dan cijeloj ekipi.',
        'Ljudi koji to osuđuju obično nikad nisu imali psa.',
      ],
    },
    {
      id: 'ljubimci-2',
      topicId: 'ljubimci',
      statement:
        'Mačke su objektivno bolji ljubimci od pasa za normalnog zaposlenog čovjeka.',
      stanceA: 'Mačke su superiorne',
      stanceB: 'Psi su jedini pravi prijatelji',
      hintsA: [
        'Ne moraš u 6:30 po kiši i buri skupljati toplu vrećicu s travnjaka.',
        'Mačka poštuje osobni prostor i zna se zabaviti sama dok si na poslu.',
        'Kad te mačka izabere za maženje, to je čast, ne automatski refleks.',
      ],
      hintsB: [
        'Pas te dočeka na vratima kao da si se vratio iz rata nakon 15 minuta u dućanu.',
        'Mačka bi te prodala za jednu konzervu tune bez treptaja.',
        'Pas te natjera van na šetnju i upoznaš pola kvarta.',
      ],
    },
    // 22. Moda
    {
      id: 'moda-1',
      topicId: 'moda',
      statement:
        'Čarape na sandale su najudobniji izum ikad i vrijeme je da priznamo da su turisti u pravu.',
      stanceA: 'Brani čarape na sandale',
      stanceB: 'Modni zločin bez oprosta',
      hintsA: [
        'Nema žuljeva, nema znojnih stopala, a navečer ti nije hladno: čista logika.',
        'Svjetski brendovi to već godinama prodaju za 600 eura kao visoku modu.',
        'Svi se smiju Česima i Nijemcima dok sami lijepe flastere na pete.',
      ],
      hintsB: [
        'Ako ti je hladno za prste, obuj tenisice kao normalno ljudsko biće.',
        'Postoje granice estetike koje ne smijemo prijeći čak ni zbog udobnosti.',
        'Bijela sportska čarapa u smeđoj sandali automatski briše sav šarm.',
      ],
    },
    {
      id: 'moda-2',
      topicId: 'moda',
      statement:
        'Plaćati običnu bijelu majicu 150 eura zbog malog loga čisti je porez na naivnost.',
      stanceA: 'Porez na naivnost',
      stanceB: 'Kvaliteta i status imaju cijenu',
      hintsA: [
        'Šiva se u istoj tvornici kao majica od 12 eura, samo platiš 138 eura za konac u kutu.',
        'Jedna kap bolonjeza i tvojih 150 eura postaje pidžama.',
        'Svatko tko plaća logo zapravo besplatno hoda okolo kao reklamni pano.',
      ],
      hintsB: [
        'Dobar pamuk i kroj traju pet godina bez da se izvitopere nakon dva pranja.',
        'Svatko ima svoj gušt: netko da 150 eura za majicu, netko za večer u klubu.',
        'Prvi dojam u poslu i društvu ipak gleda što nosiš na sebi.',
      ],
    },
    // 23. Filmovi i serije
    {
      id: 'filmovi-1',
      topicId: 'filmovi',
      statement:
        'Ako film ili serija ima preko 10 godina, spoileri su potpuno legalni.',
      stanceA: 'Nakon 10 godina nema spoilera',
      stanceB: 'Spoiler je uvijek bezobrazan',
      hintsA: [
        'Imao si cijelo desetljeće da pogledaš, ne mogu cijeli život paziti što pričam.',
        'To je opća kultura, kao da se ljutiš što ti netko kaže da je Titanik potonuo.',
        'Ako nisi pogledao do sad, realno ionako nećeš.',
      ],
      hintsB: [
        'Nisu svi rođeni iste godine, netko tek sad otkriva klasike.',
        'Košta te nula sekundi pitati "jesi gledao?" prije nego uništiš kraj.',
        'Ljudi koji uživaju u spoilanju su isti oni koji pričaju u kinu.',
      ],
    },
    {
      id: 'filmovi-2',
      topicId: 'filmovi',
      statement:
        'Gledati seriju s partnerom i pogledati sljedeću epizodu sam je gore od prevare.',
      stanceA: 'Zločin protiv veze',
      stanceB: 'Tko spava u 21:30, sam si je kriv',
      hintsA: [
        'Zajednička serija je sveti ugovor, a ti si ga prekršio zbog nestrpljivosti.',
        'Najgore je kad sutra glumiš da si iznenađen preokretom koji si već vidio.',
        'Imaš 5000 drugih serija na Netflixu, gledaj nešto svoje.',
      ],
      hintsB: [
        'Ako zaspiš na uvodnoj špici tri večeri zaredom, gubiš pravo veta.',
        'Neću čekati dva mjeseca da saznam tko je ubojica.',
        'Pogledat ću opet s tobom i praviti se da je prvi put, to je žrtva iz ljubavi.',
      ],
    },
    // 24. Kupovina
    {
      id: 'kupovina-1',
      topicId: 'kupovina',
      statement:
        'Kad u dućanu kupiš stvar na 50% popusta koja ti ne treba, nisi uštedio nego izgubio novac.',
      stanceA: 'Čisti gubitak i zamka',
      stanceB: 'Dobra akcija je investicija',
      hintsA: [
        'Potrošio si 40 eura na aparat za vafle koji će dvaput raditi i skupljati prašinu.',
        'Marketing te doslovno uvjerio da si zaradio dok vadiš karticu.',
        'Najveća ušteda je 100 posto, kad ostaviš stvar na polici.',
      ],
      hintsB: [
        'Kad mi zatreba za tri mjeseca, platit ću punu cijenu i plakati.',
        'Dobar ulov na sniženju daje isti dopamin kao mali dobitak na lotu.',
        'Uvijek može poslužiti kao savršen poklon za idući rođendan.',
      ],
    },
    {
      id: 'kupovina-2',
      topicId: 'kupovina',
      statement:
        'Samoposlužne blagajne su prevara u kojoj mi besplatno radimo tuđi posao.',
      stanceA: 'Dajte nam popust kad skeniramo sami',
      stanceB: 'Samoposlužna je raj za introverte',
      hintsA: [
        'Skeniram sam, pakiram sam, a mašina mi svejedno viče "neočekivani artikl" dok čekam radnicu.',
        'Trgovina štedi plaće, a cijene nikad veće.',
        'Ako radim smjenu na blagajni, očekujem bar 5 posto popusta na račun.',
      ],
      hintsB: [
        'Nema reda iza bake koja plaća 47 artikala sitnišem po 5 centi.',
        'Uđem, skeniram tri stvari za 30 sekundi i izađem bez ijedne riječi.',
        'Sam pakiram vrećicu kako spada, ne baci mi nitko banane pod mlijeko.',
      ],
    },
    // 25. Blagdani
    {
      id: 'praznici-1',
      topicId: 'praznici',
      statement:
        'Pokloniti novac u kuverti bolje je i iskrenije od bilo kakvog poklona.',
      stanceA: 'Keš je kralj poklona',
      stanceB: 'Novac je lijen poklon bez duše',
      hintsA: [
        'Nitko nikad nije razočarano pogledao u 50 eura i pitao ima li račun za zamjenu.',
        'Bolje novac nego peti set šalica ili parfem koji nikad nećeš staviti.',
        'Štedi vrijeme meni, a tebi daje točno ono što želiš.',
      ],
      hintsB: [
        'Ako si jedni drugima samo dodajemo iste novčanice u krug, čemu uopće darivanje?',
        'Pravi poklon pokazuje da slušaš osobu cijelu godinu.',
        'Čak i nesavršen poklon s idejom ima priču, novčanica nema nikakvu.',
      ],
    },
    {
      id: 'praznici-2',
      topicId: 'praznici',
      statement: 'Novogodišnja noć je najprecjenjenija večer u cijeloj godini.',
      stanceA: 'Najprecjenjeniji izlazak ikad',
      stanceB: 'Nova godina ima svoju čaroliju',
      hintsA: [
        'Ulaznice triput skuplje, taksi nemoguć, gužva svugdje i svi su pod pritiskom da im bude ludo.',
        'Nasumični petak u travnju uvijek ispadne deset puta bolji od dočeka.',
        'U 00:04 već svi zijevaju i pitaju se kako kući.',
      ],
      hintsB: [
        'Jedina noć kad cijeli planet odbrojava i slavi u istoj sekundi.',
        'Tko kaže da je loša, samo je izabrao lošu ekipu ili loš tulum.',
        'Vatromet, šampanjac i svježi početak su baš ono što zimi treba.',
      ],
    },
    // 26. Bonton
    {
      id: 'bonton-1',
      topicId: 'bonton',
      statement:
        'U potpuno praznom kinu potpuno je legitimno sjesti na bolje mjesto koje nisi platio.',
      stanceA: 'Slobodno mjesto je moje',
      stanceB: 'Sjedi gdje ti piše na karti',
      hintsA: [
        'Dvorana je 90% prazna, nikome ne smetam, a vrat mi ostaje živ.',
        'Kino nije izgubilo ni centa, a iskustvo je duplo bolje.',
        'Čim krenu reklame i nikog nema, sredina reda je slobodan teritorij.',
      ],
      hintsB: [
        'Postoji razlog zašto postoje VIP i obična sjedala, red mora postojati.',
        'Nema veće neugodnosti nego kad u mraku dođe vlasnik karte pa se seliš s kokicama.',
        'Ako želiš bolje mjesto, plati dva eura više kao gospodin.',
      ],
    },
    {
      id: 'bonton-2',
      topicId: 'bonton',
      statement:
        'Na pokretnim stepenicama tko stoji na lijevoj strani zaslužuje lagani pogled prezira.',
      stanceA: 'Desno stojiš, lijevo hodaš',
      stanceB: 'Opusti se, traje 12 sekundi',
      hintsA: [
        'To je osnovni urbani bonton u svakoj metropoli na svijetu.',
        'Netko stvarno trči na vlak ili autobus, a ti blokiraš prolaz s dva kofera.',
        'Korak udesno te košta nula truda i pokazuje da nisi sam na planetu.',
      ],
      hintsB: [
        'Pokretne stepenice su izmišljene da stojiš, ako ti se trči imaš obične stepenice pored.',
        'Dobit ćeš točno 4 sekunde uštede, zbog toga dižeš tlak?',
        'Ljudi su umorni s vrećicama i djecom, nije sve utrka na 100 metara.',
      ],
    },
    // 27. Kuhanje
    {
      id: 'kuhanje-1',
      topicId: 'kuhanje',
      statement:
        'Dostava hrane pet puta tjedno je potpuno razuman životni stil, ne lijenost.',
      stanceA: 'Dostava štedi vrijeme',
      stanceB: 'Nauči kuhati ili bankrotiraj',
      hintsA: [
        'Moj sat vremena vrijedi više od razlike u cijeni između kuhanja i dostave.',
        'Nema kupovine, nema sjeckanja luka i nema planine prljavog suđa u 22 sata.',
        'U gradu imam boljeg kuhara za azijsku, talijansku i grill kuhinju nego što ću ikad biti.',
      ],
      hintsB: [
        'Platiš 16 eura za mlaki burger u kartonu i još 4 eura naknade za loše vrijeme.',
        'Za mjesec dana dostave pojedeš cijelu jednu ratu kredita.',
        'Domaća hrana znaš što je unutra, u dostavi jedeš ulje od prošlog utorka.',
      ],
    },
    {
      id: 'kuhanje-2',
      topicId: 'kuhanje',
      statement:
        'Tko naruči dobro pečeni (well-done) biftek trebao bi dobiti gumenu potplatu besplatno.',
      stanceA: 'Samo medium-rare',
      stanceB: 'Neka svatko jede kako voli',
      hintsA: [
        'Uništiti komad mesa od 35 eura u suhi karton je uvreda za kuhara i kravu.',
        'Za to postoji pileća prsa ili pljeskavica, pusti biftek na miru.',
        'Ako ti treba pola boce kečapa da ga progutaš, pogriješio si narudžbu.',
      ],
      hintsB: [
        'Moj novčanik, moj tanjur, moj želudac: prestani glumiti kulinarsku policiju.',
        'Neki ljudi jednostavno ne vole vidjeti crveni sok na tanjuru i to je ok.',
        'Snobizam oko pečenja mesa je najdosadnija muška tema na svijetu.',
      ],
    },
    // 28. Apsurdne dileme
    {
      id: 'supermoci-1',
      topicId: 'supermoci',
      statement:
        'Bolje je imati moć da te nikad ne uhvati crveno na semaforu nego moć letenja.',
      stanceA: 'Uvijek zeleno svjetlo',
      stanceB: 'Letenje bez razmišljanja',
      hintsA: [
        'Kad letiš, smrzneš se, udari te golub i odmah te ganja protuzračna obrana.',
        'Vječno zeleno svjetlo je tiha supermoć koju koristiš svaki dan bez drame.',
        'Ne moraš nositi tajice ni skrivati identitet, a svugdje stigneš za pola vremena.',
      ],
      hintsB: [
        'Zamijeniš najluđi ljudski san u povijesti za pet minuta uštede u gužvi?!',
        'Kad letiš, semafori ti uopće ne postoje.',
        'Uštediš na avionskim kartama do kraja života i doručkuješ u Rimu.',
      ],
    },
    {
      id: 'supermoci-2',
      topicId: 'supermoci',
      statement:
        'Da životinje sutra progovore ljudski jezik, golubovi bi bili najbezobrazniji na planetu.',
      stanceA: 'Golubovi su čisti bezobrazluk',
      stanceB: 'Mačke ili vrane bi bile gore',
      hintsA: [
        'Gledaju te ravno u oči dok ti hodaju ispred auta i ne pomiču se ni milimetar.',
        'Žive od naših mrvica bureka i svejedno nam gađaju oprane aute s namjerom.',
        'Gradski golub ima energiju šefa kvarta koji se nikog ne boji.',
      ],
      hintsB: [
        'Golubovi su preglupi za uvrede, samo bi vikali "daj kruha, daj kruha".',
        'Mačke žive s nama u stanu i znaju sve naše sramotne tajne, one bi nas ucjenjivale.',
        'Vrane pamte lica godinama i pričale bi kao najgori kvartovski kritičari.',
      ],
    },
    {
      id: 'supermoci-3',
      topicId: 'supermoci',
      statement:
        'Jedan konj veličine patke opasniji je protivnik od sto pataka veličine konja.',
      stanceA: 'Jedan mini-konj je gori',
      stanceB: 'Sto divovskih pataka je kraj',
      hintsA: [
        'Mali konj je brz, tvrdoglav i kopitom ti razbije gležanj dok se okreneš.',
        'Velike patke se ne bi mogle ni kretati od vlastite težine, samo bi gakanjem pale.',
        'Lakše je pobjeći divovskim nespretnim pticama nego džepnom agresivnom poniju.',
      ],
      hintsB: [
        'Sto bića teških pola tone s kljunovima veličine lopate je apokalipsa.',
        'Jednu patku veličine konja ne možeš ni odgurnuti, a kamoli cijelo jato.',
        'Malog konja jednostavno poklopiš kantom za veš i gotovo.',
      ],
    },
    // 29. Životne istine
    {
      id: 'zivot-1',
      topicId: 'zivot',
      statement:
        'Odrasli ljudi uopće ne postoje: svi samo improviziramo i nadamo se da nitko neće primijetiti.',
      stanceA: 'Svi samo improviziramo',
      stanceB: 'Pravi odrasli itekako postoje',
      hintsA: [
        'S 35 godina i dalje guglaš koliko dugo se kuha tvrdo kuhano jaje.',
        'Kad se dogodi nešto ozbiljno, svi u sobi traže "odrasliju" osobu od sebe.',
        'Samo imamo veće račune i skuplje igračke nego kad smo imali 15.',
      ],
      hintsB: [
        'Netko ipak gradi mostove, operira srca i spušta avione svaki dan bez improvizacije.',
        'To govore samo ljudi kojima je lakše ostati vječni student bez odgovornosti.',
        'Zrelost je kad znaš da ne znaš sve, ali svejedno preuzmeš odgovornost.',
      ],
    },
    {
      id: 'zivot-2',
      topicId: 'zivot',
      statement:
        'Svaka osoba koja tvrdi da "ne voli dramu" obično je glavni izvor drame.',
      stanceA: 'Glavni proizvođač drame',
      stanceB: 'Neki ljudi stvarno vole mir',
      hintsA: [
        'Ako to moraš naglasiti u prvih pet minuta poznanstva, spremi kokice.',
        'Ljudi koji stvarno izbjegavaju dramu nikad nemaju potrebu to reklamirati.',
        '"Mrzim tračeve, ali čuj što je napravila..." je najčešća rečenica na kavi.',
      ],
      hintsB: [
        'Ponekad samo jasno postaviš granicu jer ti je dosta toksičnih ljudi.',
        'To što me drama pronađe ne znači da sam je ja naručio.',
        'Kriviti žrtvu loše ekipe je klasično prebacivanje loptice.',
      ],
    },
    // 30. Noćne filozofije
    {
      id: 'nocni-1',
      topicId: 'nocni',
      statement:
        'Da dobiješ milijun eura, ali do kraja života smiješ piti samo mlaku vodu, treba uzeti novac.',
      stanceA: 'Uzimam milijun odmah',
      stanceB: 'Nikad bez kave i vina',
      hintsA: [
        'Milijun eura ti rješava stambeno pitanje i pola života, a voda je ionako najzdravija.',
        'Nakon tri tjedna navikneš se i uštediš tisuće eura u kafićima i restoranima.',
        'S milijunom na računu i mlaka voda ima okus šampanjca.',
      ],
      hintsB: [
        'Život bez jutarnje kave, hladnog piva na moru i čaše vina nije život nego robija.',
        'Milijun eura danas jedva kupi dva stana, a užitak pijenja je svaki dan do kraja života.',
        'Što će ti bogatstvo kad na vlastitoj jahti nazdravljaš mlakom pipovačom?',
      ],
    },
    {
      id: 'nocni-2',
      topicId: 'nocni',
      statement:
        'Ljudi koji spavaju bez čarapa zimi psihički su stabilniji od onih koji spavaju u čarapama.',
      stanceA: 'Bez čarapa je jedino normalno',
      stanceB: 'Čarape u krevetu su genijalne',
      hintsA: [
        'Stopala moraju disati pod poplunom, spavanje u čarapama je kao spavanje u trapericama.',
        'Ako ti je hladno, kupi bolju deku, ne spavaj spreman za maraton.',
        'Nema boljeg osjećaja od hladne strane plahte na golom stopalu.',
      ],
      hintsB: [
        'Znanstveno je dokazano da topla stopala brže uspavljuju mozak.',
        'Tko ima hladne noge kao sante leda, spašava život i sebi i partneru pod dekom.',
        'Mekane čiste čarape zimi su čisti luksuz i zdrav razum.',
      ],
    },
    {
      id: 'nocni-3',
      topicId: 'nocni',
      statement:
        'Tko u 3 ujutro na tulumu počne pričati o smislu života najbolji je gost na zabavi.',
      stanceA: '3 ujutro filozof je duša tuluma',
      stanceB: 'To je znak da je vrijeme za kući',
      hintsA: [
        'Najiskreniji razgovori i najveća prijateljstva rode se u kuhinji u 3:15.',
        'Tad padaju sve maske i ljudi konačno pričaju nešto zanimljivije od posla.',
        'Dobar tulum mora imati bar jedan trenutak gdje rješavate sudbinu svemira.',
      ],
      hintsB: [
        'U 3 ujutro nitko ne govori ništa duboko, samo ponavlja istu rečenicu pet puta.',
        'Sutra se nitko ne sjeća tog "genijalnog otkrića" osim glavobolje.',
        'Kad netko kaže "brate, znaš što sam shvatio...", zovi taksi.',
      ],
    },
    // Dodatni val (24 nova pitanja -> ukupno 91 tvrdnja, min. 3 po svakoj od 30 tema)
    {
      id: 'kafic-3',
      topicId: 'kafic',
      statement:
        'Konobar koji ne zapisuje narudžbu za stol od osam ljudi igra opasan ruski rulet.',
      stanceA: 'Zapiši narudžbu ili riskiraš kaos',
      stanceB: 'Pravi majstor pamti sve iz glave',
      hintsA: [
        'Uvijek netko na kraju dobije bezkofeinsku s bademovim umjesto krigle piva.',
        'Blokić i olovka koštaju euro, a spašavaju ponos cijele terase.',
        'Kad ga vidiš da klima glavom bez papira, odmah znaš da ćeš čekati 20 minuta.',
      ],
      hintsB: [
        'To je stara škola ugostiteljstva i poštuj memoriju koja nadmašuje većinu nas.',
        'Kad sve donese točno bez papira, zaslužio je duplu napojnicu.',
        'Zapisivanje na tablet izgleda kao da si u banci, ne u kvartovskom kafiću.',
      ],
    },
    {
      id: 'svadbe-3',
      topicId: 'svadbe',
      statement:
        'DJ na svadbi bolji je izbor od živog benda koji svira iste četiri pjesme iz 1998.',
      stanceA: 'DJ spašava plesni podij',
      stanceB: 'Bez živog benda nema svadbe',
      hintsA: [
        'DJ pusti originalnu pjesmu u sekundu bez pauze od 40 minuta za večeru benda.',
        'Možeš miksati sve od 80-ih do domaćeg treša bez da pjevač zaboravi tekst.',
        'Košta trećinu cijene benda i ne zauzme pola sale s pojačalima.',
      ],
      hintsB: [
        'Živa glazba diže cijelu salu na noge na način koji laptop nikad ne može.',
        'Harmonike, trube i pjevač koji zna pročitati atmosferu čine svadbu nezaboravnom.',
        'Na DJ-u se u 1 ujutro svi osjećaju kao u klubu, ne na proslavi obitelji.',
      ],
    },
    {
      id: 'obitelj-3',
      topicId: 'obitelj',
      statement:
        'Nedjeljni ručak kod roditelja trebao bi imati zakonsko ograničenje trajanja od dva sata.',
      stanceA: 'Dva sata i bježi kući',
      stanceB: 'Nedjelja je za cjelodnevno druženje',
      hintsA: [
        'Nakon dva sata kreću rasprave o politici, susjedima i tko se udebljao.',
        'Dva sata je točno dovoljno za juhu, pečenje, kolač i ljubazan pozdrav.',
        'Treba nam bar pola nedjelje da se psihički pripremimo za ponedjeljak.',
      ],
      hintsB: [
        'Jednom u tjednu uspori, ugasi mobitel i poslušaj priče koje će ti jednom nedostajati.',
        'Kava nakon ručka i pakiranje ostataka za tjedan vrijede zlata.',
        'Kad si kod kuće s obitelji, nema nigdje bolje ni jeftinije hrane.',
      ],
    },
    {
      id: 'susjedi-3',
      topicId: 'susjedi',
      statement:
        'Anonimne poruke na oglasnoj ploči u liftu najiskreniji su oblik književnosti u gradu.',
      stanceA: 'Oglasna ploča je kulturno blago',
      stanceB: 'Pokucaj na vrata kao čovjek',
      hintsA: [
        'Nigdje nema toliko pasivne agresije i kreativnih metafora kao u poruci o smeću.',
        'Cijeli ulaz odjednom dobije besplatnu seriju s novim nastavkom svaki tjedan.',
        'Ponekad je lakše napisati "Molimo susjeda s 4. kata..." nego se svađati u hodniku.',
      ],
      hintsB: [
        'Pisanje anonimnih pisama s tri uskličnika je kukavički sport.',
        'Jedan normalan razgovor od 30 sekundi riješi problem koji papir u liftu samo zapali.',
        'Ljudi koji ostavljaju poruke u liftu sami najčešće lupaju vratima u ponoć.',
      ],
    },
    {
      id: 'birokracija-3',
      topicId: 'birokracija',
      statement:
        'Svaki državni formular koji traži faks ili isprintanu kopiju treba automatski proglasiti nevažećim.',
      stanceA: 'Ukinuti papire i faks zauvijek',
      stanceB: 'Papir spašava kad padne sustav',
      hintsA: [
        'Živimo u dobu umjetne inteligencije, a mi još tražimo kopiraonu u kvartu.',
        'Kad sve imaš u jednoj aplikaciji, štedi se milijun sati čekanja godišnje.',
        'Faks aparat je muzej na struju koji troši papir bez razloga.',
      ],
      hintsB: [
        'Kad sustav padne u petak u 13 sati, jedino isprintana potvrda dokazuje da postojiš.',
        'Stariji građani ne žele učiti pet novih lozinki za običnu potvrdu.',
        'Haker ne može daljinski izbrisati papir u tvom registratoru.',
      ],
    },
    {
      id: 'novac-3',
      topicId: 'novac',
      statement:
        'Posuđivanje novca prijatelju gotovo uvijek uništi ili prijateljstvo ili novčanik.',
      stanceA: 'Nikad ne posuđuj ekipi',
      stanceB: 'Pravi prijatelj uskoči kad zagusti',
      hintsA: [
        'Čim posudiš, odjednom pratiš što je prijatelj kupio i gdje je otišao na večeru.',
        'Neugodno je pitati vlastiti novac natrag, pa se ljudi jednostavno prestanu javljati.',
        'Postoji stara mudrost: posudi samo iznos koji si spreman zauvijek pokloniti.',
      ],
      hintsB: [
        'Ako ti prijatelj ne može pomoći kad ti crkne auto, kakvo je to prijateljstvo?',
        'Jasni rokovi i iskren dogovor drže sve čistim bez ikakve drame.',
        'Banka te dere kamatama, a krug bliskih ljudi je jedina prava sigurnosna mreža.',
      ],
    },
    {
      id: 'prijatelji-3',
      topicId: 'prijatelji',
      statement:
        'Grupni dogovor za večeru u WhatsApp grupi s više od šest ljudi osuđen je na propast.',
      stanceA: 'Preko 6 ljudi nikad se ne dogovori',
      stanceB: 'Veća ekipa znači bolju večer',
      hintsA: [
        'Tri dana rasprave, 180 poruka, jedna anketa i na kraju odete u isti kafić kao uvijek.',
        'Uvijek postoji netko tko ne jede gluten, netko tko kasni i netko tko šuti do zadnjeg trena.',
        'Jedan vođa kaže "petak u 20 ovdje" i tko dođe, dođe.',
      ],
      hintsB: [
        'Što je puniji stol, to su bolje priče i smijeh se čuje do ulice.',
        'Malo kaosa u grupi je pola zabave prije samog izlaska.',
        'Na večeri za osmero uvijek se spoje ljudi koji se mjesecima nisu vidjeli.',
      ],
    },
    {
      id: 'mobiteli-3',
      topicId: 'mobiteli',
      statement:
        'Slanje deset poruka po dvije riječi umjesto jedne normalne poruke treba kažnjavati mutiranjem.',
      stanceA: 'Piši u jednoj poruci',
      stanceB: 'Kratke poruke su prirodan ritam',
      hintsA: [
        'Mobitel mi vibrira kao bušilica samo da bi netko napisao "Ej / Jesi tu / Htio sam / Pitati".',
        'Kad zapišti osam puta zaredom, mislim da je hitan slučaj, a ono pitanje za kavu.',
        'Skupi misli tri sekunde i pošalji jednu čistu rečenicu.',
      ],
      hintsB: [
        'Tako ljudi zapravo pričaju uživo: u kratkim impulsima, ne u esejima.',
        'Dug blok teksta u chatu izgleda kao opomena iz porezne uprave.',
        'Kratke poruke daju osjećaj da je razgovor živ i opušten.',
      ],
    },
    {
      id: 'ai-3',
      topicId: 'ai',
      statement:
        'Ljudi će za deset godina više vjerovati AI liječniku nego pravom doktoru u ambulanti.',
      stanceA: 'AI dijagnoza će biti preciznija',
      stanceB: 'Pravog liječnika ništa ne zamjenjuje',
      hintsA: [
        'AI pročita milijun studija u sekundi, nije umoran u noćnoj smjeni i sluša bez žurbe.',
        'Ne čekaš šest mjeseci na termin samo da bi dobio 4 minute pregleda.',
        'Već danas ljudi prvo pitaju ekran prije nego nazovu ambulantu.',
      ],
      hintsB: [
        'Algoritam ne može opipati puls, vidjeti strah u očima ni preuzeti ljudsku odgovornost.',
        'Kad AI halucinira dijagnozu, tko ide u zatvor za krivo liječenje?',
        'Liječenje nije samo analiza podataka nego povjerenje između dvoje ljudi.',
      ],
    },
    {
      id: 'zdravlje-3',
      topicId: 'zdravlje',
      statement:
        'Spavanje osam sati svaku noć je mit koji su izmislili ljudi bez društvenog života i djece.',
      stanceA: 'Osam sati sna je bajka',
      stanceB: 'San je najvažnija investicija',
      hintsA: [
        'Posao, večera, serija, mobitel i odjednom je 1:15 ujutro: tko realno spava 8 sati?',
        'Kava ujutro i popodnevni drijemež vikendom drže civilizaciju na nogama.',
        'Najbolji dijelovi dana ionako počinju tek kad padne mrak.',
      ],
      hintsB: [
        'Bez 8 sati sna hodaš kroz život na pola mozga i duplo si živčaniji.',
        'Sve velike greške i loše odluke ljudi donesu kad su kronično neispavani.',
        'Osam sati sna je besplatni superlijek koji svi odbijaju uzeti zbog skrolanja.',
      ],
    },
    {
      id: 'stanovanje-3',
      topicId: 'stanovanje',
      statement:
        'Život u centru grada s bukom tramvaja bolji je od mirne kuće s vrtom na rubu grada.',
      stanceA: 'Centar i sve pješice',
      stanceB: 'Kuća, mir i roštilj u dvorištu',
      hintsA: [
        'U centru izađeš u papučama po kavu, pekaru, kino i bar bez da ikad pališ auto.',
        'Kad živiš na rubu grada, pola života provedeš kao taksist za sebe i druge.',
        'Gradska energija te drži živim, u tišini predgrađa zaspiš u 20:30.',
      ],
      hintsB: [
        'Imaš svoje parkiralište, miris trave, roštilj i nitko ti ne lupa iznad glave.',
        'Za cijenu garsonijere u centru dobiješ prostor gdje možeš normalno disati.',
        'Petnaest minuta vožnje do grada je mala cijena za vlastiti mir.',
      ],
    },
    {
      id: 'sport-3',
      topicId: 'sport',
      statement:
        'Šah i esport jednako su pravi sportovi kao nogomet ili tenis.',
      stanceA: 'Vrhunski mentalni sport je sport',
      stanceB: 'Bez znoja i trčanja nije sport',
      hintsA: [
        'Vrhunski šahisti troše tisuće kalorija u partiji pod ekstremnim stresom i fokusom.',
        'Refleksi i strategija profesionalnih gamera zahtijevaju deset sati treninga dnevno.',
        'Ako su streljaštvo i pikado sport, onda su i šah i esport.',
      ],
      hintsB: [
        'Sport po definiciji znači fizički napor, kondiciju i pokret tijela.',
        'Sjedenje u ergonomskoj stolici šest sati je natjecanje, ne atletika.',
        'Ako sve nazovemo sportom, sutra je i slaganje Excel tablica olimpijska disciplina.',
      ],
    },
    {
      id: 'glazba-3',
      topicId: 'glazba',
      statement:
        'Glazba iz 80-ih i 90-ih objektivno je bolja od svega što danas izlazi na top listama.',
      stanceA: 'Stara glazba je neponovljiva',
      stanceB: 'To je samo nostalgija',
      hintsA: [
        'Nekad su pjesme imale prave instrumente, refrene i pamtile se četrdeset godina.',
        'Današnji hitovi traju 2 minute da stanu u TikTok video i zaborave se za tjedan dana.',
        'Svaki tulum i danas eksplodira tek kad puste klasike od prije 30 godina.',
      ],
      hintsB: [
        'Pamtiš samo top 1 posto hitova iz 80-ih, a zaboravio si 99 posto smeća iz tog doba.',
        'Danas postoji neviđena raznolikost žanrova i produkcije dostupna jednim klikom.',
        'Svaka generacija misli da je glazba umrla točno kad su oni napunili 25 godina.',
      ],
    },
    {
      id: 'putovanja-3',
      topicId: 'putovanja',
      statement:
        'Putovanje s preciznim rasporedom po satima uništava godišnji odmor.',
      stanceA: 'Spontano bez rasporeda',
      stanceB: 'Plan spašava putovanje',
      hintsA: [
        'Na godišnjem ne želim alarm u 7:30 i Excel tablicu za muzeje.',
        'Najbolji trenuci na putovanju uvijek se dogode kad zalutaš u sporednu ulicu.',
        'Ako dođeš doma umorniji nego što si otišao, to nije bio odmor nego maraton.',
      ],
      hintsB: [
        'Bez plana stojiš tri sata u redu za rasprodani muzej i jedeš u najgoroj turističkoj zamci.',
        'Platio si avion i hotel da vidiš grad, ne da pola dana guglaš gdje na ručak.',
        'Dobar plan ti zapravo kupuje slobodu jer ne gubiš vrijeme na logistiku.',
      ],
    },
    {
      id: 'skola-3',
      topicId: 'skola',
      statement:
        'Ocjene iz srednje škole gotovo nemaju nikakve veze s tim koliko će netko uspjeti u životu.',
      stanceA: 'Ocjene ne mjere životni uspjeh',
      stanceB: 'Radne navike iz škole odlučuju',
      hintsA: [
        'Škola nagrađuje pamćenje napamet, a život nagrađuje snalažljivost, komunikaciju i hrabrost.',
        'Pola najboljih poduzetnika i kreativaca u školi je sjedilo u zadnjoj klupi.',
        'Nitko te na razgovoru za posao s 30 godina nije pitao što si imao iz kemije.',
      ],
      hintsB: [
        'Dobre ocjene dokazuju da znaš sjesti, odraditi zadatak i kad ti je dosadno.',
        'Iznimke su glasne na internetu, ali statistički disciplina iz škole otvara bolja vrata.',
        'Bez jakih temelja nema medicine, inženjerstva ni ozbiljnih karijera.',
      ],
    },
    {
      id: 'ljubimci-3',
      topicId: 'ljubimci',
      statement:
        'Pas u krevetu pod istim poplunom potpuno je normalna stvar, a ne nehigijena.',
      stanceA: 'Pas smije u krevet',
      stanceB: 'Pas ima svoj krevetić na podu',
      hintsA: [
        'Njihov život je kratak, a spavanje uz tebe je vrhunac pseće sreće.',
        'Zimi je bolji grijač od bilo kakve deke i smiruje stres bolje od tablete.',
        'Obrišeš mu šape nakon šetnje i čistiji je od polovice ljudi u tramvaju.',
      ],
      hintsB: [
        'Dlaka u ustima u 3 ujutro i pas koji zauzme 70 posto madraca nisu odmor.',
        'Šape koje su gazile gradski asfalt ne pripadaju pokraj mog jastuka.',
        'Zdrave granice vrijede i za najdražeg ljubimca.',
      ],
    },
    {
      id: 'moda-3',
      topicId: 'moda',
      statement:
        'Trenirka je potpuno prihvatljiva odjeća za kavu, dućan i putovanje avionom.',
      stanceA: 'Udobnost je zakon',
      stanceB: 'Obuci se pristojno kad izlaziš',
      hintsA: [
        'U avionu od 5 sati nitko normalan ne želi sjediti u uskim trapericama i sakou.',
        'Moderna kvalitetna trenirka danas izgleda urednije od pola zgužvanih košulja.',
        'Život je prekratak da bi te remen žuljao dok ideš po kruh i kavu.',
      ],
      hintsB: [
        'Kad se potrudiš oko odjeće, osjećaš se bolje i pokazuješ poštovanje mjestu kamo ideš.',
        'Granica između ležernog stila i pidžame na ulici potpuno je nestala.',
        'Malo truda oko izgleda mijenja kako te ljudi doživljavaju u prvih pet sekundi.',
      ],
    },
    {
      id: 'filmovi-3',
      topicId: 'filmovi',
      statement:
        'Gledanje filma kod kuće na dobrom TV-u u potpunosti je pobijedilo odlazak u kino.',
      stanceA: 'Kauč i kućno kino pobjeđuju',
      stanceB: 'Veliko platno nema zamjenu',
      hintsA: [
        'Doma imaš gumb za pauzu za WC, nema nikoga tko šuška kokicama i karta ne košta 15 eura.',
        'Možeš leći u trenirci, jesti pravu večeru i namjestiti zvuk točno kako želiš.',
        'Polovica filmova ionako dođe na streaming mjesec dana nakon premijere.',
      ],
      hintsB: [
        'Doma nakon 15 minuta pola ekipe već gleda u mobitel i izgubi radnju.',
        'Zvuk, mrak i zajednički smijeh ili šok cijele dvorane ne mogu se simulirati na kauču.',
        'Kino je pravi izlazak i ritual koji filmu daje težinu.',
      ],
    },
    {
      id: 'kupovina-3',
      topicId: 'kupovina',
      statement:
        'Online kupovina odjeće je lutrija u kojoj pola stvari završi zaboravljeno jer ti se ne da vraćati paket.',
      stanceA: 'Online odjeća je zamka',
      stanceB: 'Online šoping spašava živce',
      hintsA: [
        'Na modelu izgleda kao modna pista, na meni kao vreća za krumpir, a povrat čeka u hodniku tri tjedna.',
        'U dućanu probaš tri broja za pet minuta i odmah znaš kakav je materijal.',
        'Broj M kod jednog brenda je šator, a kod drugog dječja majica.',
      ],
      hintsB: [
        'Nema znojenja u uskim kabinama s lošim svjetlom i redovima ispred blagajne.',
        'Usporediš cijene u deset trgovina za dvije minute s kauča i dostave ti pred vrata.',
        'Imaš 30 dana za povrat i mirno isprobaš uz ostatak svog ormara doma.',
      ],
    },
    {
      id: 'praznici-3',
      topicId: 'praznici',
      statement:
        'Božićne dekoracije i pjesme u trgovinama prije 1. prosinca treba zabraniti zakonom.',
      stanceA: 'Ništa božićno prije prosinca',
      stanceB: 'Što ranije lampice, to bolje',
      hintsA: [
        'U listopadu još jedemo lubenicu, a u dućanu već svira Mariah Carey na razglasu.',
        'Do samog Božića svima je već muka od lampica jer ih gledamo dva mjeseca.',
        'Blagdan je poseban baš zato što kratko traje.',
      ],
      hintsB: [
        'Studeni je najtmurniji i najkišniji mjesec u godini, lampice doslovno spašavaju raspoloženje.',
        'Ljudi stignu bez panike i gužve kupiti poklone na vrijeme.',
        'Tko ne voli božićni ugođaj slobodno neka gleda u pod do 24. prosinca.',
      ],
    },
    {
      id: 'bonton-3',
      topicId: 'bonton',
      statement:
        'Ostavljanje napojnice u restoranu treba biti isključivo nagrada za vrhunsku uslugu, nikako automatska obaveza.',
      stanceA: 'Napojnica samo za top uslugu',
      stanceB: '10 posto je osnovna kultura',
      hintsA: [
        'Cijena na meniju već postoji, a plaću radniku treba dati poslodavac, ne gost na kraju računa.',
        'Ako me konobar ignorira pola sata i baci tanjur na stol, zašto bih dodavao 15 posto?',
        'Američki model pritiska s ekranom za napojnicu u pekari je čista ludost.',
      ],
      hintsB: [
        'Konobari trče deset sati na nogama i trpe teške goste, deset posto je lijepa gesta zahvale.',
        'Kad si redovit gost koji ostavlja napojnicu, uvijek te čeka najbolji stol i osmijeh.',
        'Ako imaš za večeru u restoranu, imaš i par eura za osobu koja te posluživala.',
      ],
    },
    {
      id: 'kuhanje-3',
      topicId: 'kuhanje',
      statement:
        'Miješanje tjestenine ili pizze s kečapom je kulinarski zločin bez olakotnih okolnosti.',
      stanceA: 'Kečap ne smije blizu pizze',
      stanceB: 'Svatko jede kako mu paše',
      hintsA: [
        'Na pizzi već postoji umak od rajčice, dodavanje slatkog kečapa ubije sir i tijesto.',
        'To je navika iz studentskog doma koju treba ostaviti s 19 godina.',
        'Pravi pizzaiolo dobije srčani udar svaki put kad netko stisne bocu kečapa.',
      ],
      hintsB: [
        'Ako netko voli slatko-kiseli okus na svom komadu, nikome ne kvari njegov tanjur.',
        'Pola Hrvatske je odraslo na pizzi s kečapom i majonezom i bilo im je savršeno.',
        'Hrana služi da uživaš, ne da polažeš ispit pred talijanskom komisijom.',
      ],
    },
    {
      id: 'zivot-3',
      topicId: 'zivot',
      statement:
        'Bolje je zažaliti za nečim ludim što si napravio nego cijeli život razmišljati "što bi bilo da sam probao".',
      stanceA: 'Bolje probati i pogriješiti',
      stanceB: 'Pametnije je dobro promisliti',
      hintsA: [
        'Greške se s vremenom pretvore u najbolje priče za stolom, a propuštene prilike bole zauvijek.',
        'Ljudi u starosti rijetko žale zbog rizika, skoro uvijek žale zbog straha.',
        'Tko nikad ne skoči, nikad ne zna može li stvarno uspjeti.',
      ],
      hintsB: [
        'Reci to ljudima koji su digli kredit za loš biznis ili napravili tetovažu bivšeg imena.',
        'Ponekad je propuštena glupost najbolja stvar koja ti se dogodila u životu.',
        'Hrabrost bez pameti nije avantura nego recept za skupe posljedice.',
      ],
    },
    {
      id: 'skola-4',
      topicId: 'posao',
      statement:
        'Četverodnevni radni tjedan s istom plaćom povećao bi produktivnost u većini firmi.',
      stanceA: 'Četiri dana rada je budućnost',
      stanceB: 'Pet dana je nužan standard',
      hintsA: [
        'Petkom popodne ionako pola ureda samo osvježava mail i čeka 16 sati.',
        'Odmoran čovjek u četiri fokusirana dana napravi više nego iscrpljen u pet.',
        'Pilot-projekti u Europi pokazali su manje bolovanja i jednake ili bolje rezultate.',
      ],
      hintsB: [
        'Klijenti, bolnice, trgovine i rokovi ne staju u četvrtak popodne.',
        'Posao od pet dana samo bi se stisnuo u četiri dana čistog stresa po 11 sati.',
        'Manje radnih sati na kraju uvijek znači sporiju ekonomiju ili veće cijene.',
      ],
    },
  ],
  twists: [
    {
      id: 'twist-svadba',
      title: 'Svadba u 3 ujutro',
      rule: 'Oboje ste na rođakovoj svadbi u 3 ujutro i pokušavate se nadglasati kraj benda.',
    },
    {
      id: 'twist-sapat',
      title: 'Strogo povjerljivo',
      rule: 'Govorite kao da ste u knjižnici ili odajete državnu tajnu: tiho, napeto i dramatično.',
    },
    {
      id: 'twist-sudnica',
      title: 'Vrhovni sud',
      rule: 'Obraćajte se publici isključivo s "Časni sude" i tretirajte protivnika kao glavnog osumnjičenika.',
    },
    {
      id: 'twist-kompliment',
      title: 'Otrovni kompliment',
      rule: 'Svaki argument mora početi iskrenim komplimentom protivniku, pa ga odmah srušiti.',
    },
    {
      id: 'twist-reklama',
      title: 'TV prodaja',
      rule: 'Prodajte svoj stav kao napadni voditelj TV prodaje u 2 ujutro ("Ali ni to nije sve!").',
    },
    {
      id: 'twist-prvi-put',
      title: 'Vanzemaljci u gostima',
      rule: 'Objašnjavajte temu kao da je publika upravo sletjela s Marsa i prvi put čuje za ljude.',
    },
    {
      id: 'twist-trece-lice',
      title: 'U trećem licu',
      rule: 'Cijeli govor pričajte o sebi isključivo u trećem licu, kao velika sportska zvijezda.',
    },
    {
      id: 'twist-baka',
      title: 'Pred bakom',
      rule: 'U sobi sjedi vaša baka koja se lako uvrijedi: budite nevjerojatno pristojni dok uništavate protivnika.',
    },
    {
      id: 'twist-dnevnik',
      title: 'Izvanredne vijesti',
      rule: 'Iznesite argument kao voditelj Dnevnika koji javlja šokantnu izvanrednu vijest s terena.',
    },
    {
      id: 'twist-trener',
      title: 'Svlačionica na poluvremenu',
      rule: 'Gubite 0:2 na poluvremenu: držite motivacijski govor za povratak i pobjedu.',
    },
    {
      id: 'twist-priznanje',
      title: 'Osobna ispovijest',
      rule: 'Ubacite izmišljenu "istinitu" priču kako vam je ova tema osobno promijenila život.',
    },
    {
      id: 'twist-bez-ne',
      title: 'Zabranjena riječ: NE',
      rule: 'Ne smijete izgovoriti riječ "ne" ni "nije": tko se zabuni, publika ga odmah izviždi.',
    },
    {
      id: 'twist-kafana',
      title: 'Zadnja runda',
      rule: 'Konobar zatvara za minutu: ubacite zdravicu publici usred svog argumenta.',
    },
    {
      id: 'twist-djecji',
      title: 'Objasni petogodišnjaku',
      rule: 'Pričajte s protivnikom polako i nježno, kao da objašnjavate djetetu u vrtiću.',
    },
    {
      id: 'twist-politicar',
      title: 'Predizborni skup',
      rule: 'Obećajte publici potpuno nerealne stvari ako glasaju za vaš stav u ovoj rundi.',
    },
    {
      id: 'twist-horor',
      title: 'Priča oko vatre',
      rule: 'Ispričajte što će se dogoditi čovječanstvu ako pobijedi protivnikov stav, kao horor priču.',
    },
    {
      id: 'twist-kulinarski',
      title: 'Kulinarski žiri',
      rule: 'Ocjenjujte protivnikov argument kao strogi chef koji je upravo kušao preslanu juhu.',
    },
    {
      id: 'twist-film',
      title: 'Govor na Oscaru',
      rule: 'Zahvalite se na kraju govora mami, ekipi i svima koji su vjerovali u vas.',
    },
    {
      id: 'twist-brzo',
      title: 'Komentator utakmice',
      rule: 'Komentirajte vlastiti argument brzinom sportskog komentatora u 90. minuti finala.',
    },
    {
      id: 'twist-uloge',
      title: 'Zamjena strana',
      rule: 'U ovoj zadnjoj rundi oboje morate uvjerljivo braniti suprotan stav od svog.',
    },
  ],
  forcedWords: [
    'uhljeb',
    'burek',
    'propuh',
    'šalter',
    'kredit u švicarcima',
    'janjetina',
    'sarma',
    'kuma',
    'jahta',
    'pečat',
    'kruh od jučer',
    'trajekt',
    'čvarci',
    'blagajnica',
    'pauza u 11',
    'susjed s bušilicom',
    'apartman',
    'rakija',
    'rođak iz Njemačke',
    'vegeta',
    'kuverta',
    'akcija u Lidlu',
    'plava koverta',
    'baba',
    'wifi lozinka',
  ],
}
