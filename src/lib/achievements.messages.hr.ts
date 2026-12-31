// ============================================================
// The achievements, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A name says what was done, not who did it, so it gives nobody a gender.
// A run may be tapped, so one is told to `dovršiti` it, and only what is
// always sung to `otpjevati`. A challenge and a week of the Ascent have a
// goal: `svladati`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AchievementsMessages } from './achievements.messages'

export const MESSAGES = registerCatalog('i18n:achievements.hr', {
  // ── Beginnings: the first of each thing ──
  // "The curtain goes up": `Prvi ton` is one of Merc's exercises.
  'First Note': 'Zastor se\u00a0diže',
  'First Note: line': 'Dovrši svoj prvi\u00a0krug',
  // A run-up taken. The glossary keeps the word for warming to the voice, and
  // the Warm-up has no part in this.
  'Warmed Up': 'Uhvaćen zalet',
  'Warmed Up: line': 'Dovrši 3\u00a0kruga',
  // The days need not be in a row, so nothing here says `zaredom`.
  'Two Days Running': 'Već drugi dan',
  'Two Days Running: line': 'Vježbaj u\u00a02\u00a0različita\u00a0dana',
  'Drill Sergeant': 'Prva vježba',
  'Drill Sergeant: line': 'Dovrši svoju prvu\u00a0vježbu',
  // "Challenge accepted".
  Challenger: 'Izazov prihvaćen',
  'Challenger: line': 'Svladaj svoj prvi\u00a0izazov',
  // As the history has it (run-kinds.messages.hr.ts).
  'Legend Attempt': 'Pokušaj za\u00a0Legend',
  'Legend Attempt: line': 'Okušaj se jednom u\u00a0melodiji\u00a0Legend',
  'Voice Print': 'Otisak glasa',
  'Voice Print: line': 'Izmjeri svoj glas\u00a0jednom',
  Composer: 'Prva melodija',
  'Composer: line': 'Skladaj svoju prvu\u00a0melodiju',
  // The evening's program: what a concert is going to play.
  'Set List': 'Program večeri',
  'Set List: line': 'Izradi svoju prvu karaoke\u00a0playlistu',
  'Stage Debut': 'Prvi nastup',
  'Stage Debut: line': 'Otpjevaj svoju prvu karaoke\u00a0pjesmu',
  // At the mixing desk.
  'Sound Engineer': 'Za\u00a0miksetom',
  'Sound Engineer: line': 'Razdvoji svoju prvu pjesmu na vokal i\u00a0matricu',
  'On the Path': 'Početak uspona',
  'On the Path: line': 'Svladaj svoj prvi tjedan u\u00a0vježbi\u00a0„Uspon”',
  // "Let it be heard".
  'Sharing Voice': 'Neka se\u00a0čuje',
  'Sharing Voice: line': 'Podijeli melodiju ili krug u\u00a0zajednici',
  'First Friend': 'Prvo poznanstvo',
  'First Friend: line': 'Počni pratiti jednu\u00a0osobu',
  'Hundred Notes': 'Sto tonova',
  'Hundred Notes: line': 'Otpjevaj 100\u00a0čistih\u00a0tonova',
  'Solid Start': 'Dobar početak',
  'Solid Start: line': 'Dovrši krug s\u00a0najmanje\u00a070\u00a0%',

  // ── Building: a habit, and more of everything ──
  'Ten Days In': 'Već deset dana',
  'Ten Days In: line': 'Vježbaj u\u00a010\u00a0različitih\u00a0dana',
  // "As at home".
  Regular: 'Kao kod\u00a0kuće',
  'Regular: line': 'Vježbaj u\u00a025\u00a0različitih\u00a0dana',
  'Week Runner': 'Cijeli tjedan',
  'Week Runner: line': 'Vježbaj 7\u00a0dana\u00a0zaredom',
  Fortnight: 'Dva puna tjedna',
  'Fortnight: line': 'Vježbaj 14\u00a0dana\u00a0zaredom',
  // It is runs that count, so the name says so.
  '10 Notes': 'Deset krugova',
  '10 Notes: line': 'Dovrši 10\u00a0krugova',
  '50 Sessions': 'Pedeset krugova',
  '50 Sessions: line': 'Dovrši 50\u00a0krugova',
  Dependable: 'Pouzdan glas',
  'Dependable: line':
    'Dovrši 10\u00a0krugova, svaki s\u00a0najmanje\u00a080\u00a0%',
  'Thousand Notes': 'Tisuću tonova',
  'Thousand Notes: line': 'Otpjevaj 1000\u00a0čistih\u00a0tonova',
  'Wide Repertoire': 'Šarolik repertoar',
  'Wide Repertoire: line': 'Dovrši 15\u00a0različitih melodija ili\u00a0vježbi',
  // The four as the history names them.
  'Well Rounded': 'Svega pomalo',
  'Well Rounded: line':
    'Vježbaj na sva četiri načina: slobodno pjevanje, vježba, izazov i\u00a0pokušaj za\u00a0Legend',
  // A run is a `krug`, and this one is a perfect circle too.
  'Perfect Run': 'Savršen krug',
  'Perfect Run: line': 'Dovrši krug sa 100\u00a0%\u00a0točnosti',
  'Drill Habit': 'Dobra navika',
  'Drill Habit: line': 'Dovrši 25\u00a0vježbi',
  // Ten of them on whatever days: a `niz` would be days in a row.
  'Challenge Streak': 'Izazov za\u00a0izazovom',
  'Challenge Streak: line': 'Svladaj 10\u00a0izazova',
  // "Legend is calling again".
  'Legend Regular': 'Legend opet zove',
  'Legend Regular: line': 'Okušaj se 5\u00a0puta u\u00a0melodiji\u00a0Legend',
  // "Ever nearer the top".
  'Two Weeks Up': 'Sve bliže vrhu',
  'Two Weeks Up: line': 'Svladaj 2\u00a0tjedna u\u00a0vježbi\u00a0„Uspon”',
  // The words the Karaoke room has for such an evening.
  'Playlist Night': 'Karaoke večer',
  'Playlist Night: line': 'Otpjevaj karaoke playlistu od početka do\u00a0kraja',
  'Ten Songs Sung': 'Deset pjesama',
  'Ten Songs Sung: line': 'Otpjevaj 10\u00a0karaoke pjesama',
  'Backing Band': 'Prateći bend',
  'Backing Band: line': 'Razdvoji 5\u00a0pjesama na vokal i\u00a0matricu',
  // "From one's own pen".
  Songwriter: 'Iz vlastitog pera',
  'Songwriter: line': 'Skladaj 5\u00a0vlastitih\u00a0melodija',
  // How the proverb of the early riser begins.
  'Early Bird': 'Tko rano rani',
  'Early Bird: line':
    'Vježbaj prije 8\u00a0sati u\u00a05\u00a0različitih\u00a0dana',
  'Night Owl': 'Noćna ptica',
  'Night Owl: line':
    'Vježbaj nakon 22\u00a0sata u\u00a05\u00a0različitih\u00a0dana',
  'Weekend Voice': 'Vikend uz\u00a0pjesmu',
  'Weekend Voice: line':
    'Vježbaj subotom ili nedjeljom, u\u00a05\u00a0različitih\u00a0dana',
  // It takes three, so the name says three.
  'Double Session': 'Tri u\u00a0jednom danu',
  'Double Session: line': 'Dovrši 3\u00a0kruga u\u00a0jednom\u00a0danu',
  'Voice Diary': 'Dnevnik glasa',
  'Voice Diary: line': 'Izmjeri svoj glas 5\u00a0puta',
  // "In good company": a `mali krug` would be a short run.
  'Small Circle': 'U\u00a0dobrom društvu',
  // Five in all, the ones followed already among them.
  'Small Circle: line': 'Prati 5\u00a0osoba',

  // ── Mastery: the long haul ──
  // "A round hundred".
  Century: 'Okrugla stotina',
  'Century: line': 'Dovrši 100\u00a0krugova',
  'Fifty Days': 'Pedeset dana',
  'Fifty Days: line': 'Vježbaj u\u00a050\u00a0različitih\u00a0dana',
  'Hundred Days': 'Sto dana',
  'Hundred Days: line': 'Vježbaj u\u00a0100\u00a0različitih dana',
  'Month Unbroken': 'Cijeli mjesec',
  'Month Unbroken: line': 'Vježbaj 30\u00a0dana\u00a0zaredom',
  'Season Unbroken': 'Cijela sezona',
  'Season Unbroken: line': 'Vježbaj 90\u00a0dana\u00a0zaredom',
  // `Deset tisuća tonova` has 19 characters of 18.
  'Ten Thousand Notes': 'More tonova',
  'Ten Thousand Notes: line': 'Otpjevaj 10\u00a0000\u00a0čistih tonova',
  // "Always up to the mark", and `visina` is a note's pitch.
  Consistent: 'Uvijek na\u00a0visini',
  'Consistent: line':
    'Dovrši 50\u00a0krugova, svaki s\u00a0najmanje\u00a080\u00a0%',
  // "Clear as a tear": `čisto` is in tune.
  Immaculate: 'Čisto kao suza',
  'Immaculate: line':
    'Dovrši 10\u00a0krugova, svaki s\u00a0najmanje\u00a095\u00a0%',
  'Deep Repertoire': 'Bogat repertoar',
  'Deep Repertoire: line': 'Dovrši 50\u00a0različitih melodija ili\u00a0vježbi',
  // "An iron will".
  'Drill Master': 'Željezna volja',
  'Drill Master: line': 'Dovrši 100\u00a0vježbi',
  'Challenge Master': 'Dorasti izazovu',
  'Challenge Master: line': 'Svladaj 30\u00a0izazova',
  'Legend Keeper': 'Vjerno uz\u00a0Legend',
  'Legend Keeper: line': 'Okušaj se 20\u00a0puta u\u00a0melodiji\u00a0Legend',
  // "The view from the top".
  Summit: 'Pogled s\u00a0vrha',
  'Summit: line': 'Svladaj sve tjedne u\u00a0vježbi\u00a0„Uspon”',
  // A full house.
  Headliner: 'Puna dvorana',
  'Headliner: line': 'Otpjevaj 50\u00a0karaoke pjesama',
  // Twenty-five songs fill a double album.
  'Full Production': 'Dvostruki album',
  'Full Production: line': 'Razdvoji 25\u00a0pjesama na vokal i\u00a0matricu',
  // A spring that never runs dry.
  Prolific: 'Nepresušan izvor',
  'Prolific: line': 'Skladaj 20\u00a0vlastitih melodija',
  Collector: 'Zbirka znački',
  'Collector: line': 'Osvoji 10\u00a0znački',
  // "All present and correct".
  'Full Set': 'Sve na\u00a0broju',
  'Full Set: line': 'Osvoji 20\u00a0znački',
} satisfies Translation<AchievementsMessages>)
