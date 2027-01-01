// ============================================================
// The Cloud offer, in Italian (it-IT): what a singer reads before paying
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md), and
// the lines the store listing has too say it as the listing does.
//
// A store without a name is `lo store`. The singer has a subscription, and no
// line says `Sei abbonato`, which would be a man.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { CloudOfferMessages } from './cloud-offer.cloud.messages'

export const MESSAGES = registerCatalog(
  'i18n:cloud-offer.it',
  {
    // ── The top of the sheet ──
    notNow: 'Non ora',
    title: 'Canta le tue canzoni',
    roomTitle: 'Continua con Merc',
    roomRuns: select({
      one: 'Hai usato la tua sessione gratuita in “{room}”.',
      more: 'Hai usato le tue sessioni gratuite in “{room}”.',
    }),
    roomWarmUp: 'Hai usato il tuo riscaldamento gratuito.',
    // MONEY.
    roomOpens:
      'Tutte le stanze di Merc, quante volte vuoi, e le tue canzoni da\u00a0cantare.',

    // ── The three steps, numbered on screen ──
    // Each title and each line under it stands on one row of a phone 320 px
    // wide (252 px, in 600 at 16 px and in 400 at 13.5 px).
    pickFromFiles: 'Scegli una canzone da\u00a0“File”',
    pickFromDevice: select({
      phone: 'Scegli una canzone dal telefono',
      iPad: 'Scegli una canzone dall’iPad',
      tablet: 'Scegli una canzone dal tablet',
    }),
    pickDetail: 'MP3, M4A, WAV o FLAC, max 12\u00a0minuti',
    split: 'I nostri server tolgono la\u00a0voce',
    splitDetail: 'Tienila bassa come guida, o\u00a0spegnila',
    // Not `Cantala`: under `la voce` that would be the voice.
    sing: select({
      phone: 'Canta su questo telefono',
      iPad: 'Canta su questo iPad',
      tablet: 'Canta su questo tablet',
    }),
    singDetail: 'Salvata qui: funziona anche\u00a0offline',

    // ── The plan, and its price ──
    // MONEY. The store listing says it in the same sentence.
    staysFree:
      'La stanza Canto, le prove dell’Ear\u00a0Lab e le canzoni di esempio sono gratis senza abbonamento.',
    // MONEY. Under `20 canzoni al mese`, which it takes its noun from.
    carryOver: plural({
      one: 'Quelle non usate si accumulano, fino a\u00a0{n}',
      many: 'Quelle non usate si accumulano, fino a\u00a0{n}',
      other: 'Quelle non usate si accumulano, fino a\u00a0{n}',
    }),
    // MONEY.
    perMonth: 'al mese',
    askingPrice: 'Caricamento del prezzo',
    retry: 'Riprova',

    // ── The line over the Subscribe button ──
    waiting: select({
      store: 'In attesa della conferma dello\u00a0store…',
      appStore: 'In attesa della conferma dell’App\u00a0Store…',
      googlePlay: 'In attesa della conferma di Google\u00a0Play…',
    }),
    stillWaiting: select({
      store:
        'Lo store non ha ancora risposto. Con una connessione lenta ci vuole più tempo; le tue canzoni arrivano appena lo store conferma\u00a0l’acquisto.',
      appStore:
        'L’App Store non ha ancora risposto. Con una connessione lenta ci vuole più tempo; le tue canzoni arrivano appena l’App\u00a0Store conferma\u00a0l’acquisto.',
      googlePlay:
        'Google Play non ha ancora risposto. Con una connessione lenta ci vuole più tempo; le tue canzoni arrivano appena Google\u00a0Play conferma\u00a0l’acquisto.',
    }),
    notAvailable: 'Gli abbonamenti non sono ancora\u00a0disponibili.',
    priceFailed:
      'Il prezzo non si è caricato. Controlla la connessione e\u00a0riprova.',
    offline: 'Sei offline. Connettiti a internet, poi\u00a0riprova.',
    heldElsewhere:
      'Hai già un abbonamento, su un altro account. Tocca “Ripristina acquisti” per trasferire l’abbonamento\u00a0qui.',
    heldElsewhereSignIn:
      'Hai già un abbonamento, su un altro account. Accedi a quell’account per usare le tue canzoni, oppure tocca “Ripristina acquisti” per trasferire l’abbonamento\u00a0qui.',
    pending:
      'L’acquisto è in attesa di approvazione. Le canzoni arrivano appena viene\u00a0approvato.',
    purchaseFailed:
      'Lo store non ha potuto completare l’acquisto. Riprova tra un\u00a0momento.',
    noServer:
      'I nostri server non rispondono, quindi non è stato acquistato nulla. Riprova tra un\u00a0momento.',

    // ── The buttons, and the small print ──
    subscribe: 'Abbonati',
    // Not `Abbonamento in corso`, which is a subscription one already has.
    subscribing: 'Acquisto in corso…',
    // MONEY. Both conditions, the account and the confirmed address.
    freeAccount:
      'Crea un account e conferma l’email per avere 1\u00a0canzone gratuita al mese',
    // MONEY. It opens as the store listing does: without `L’abbonamento`, what
    // `lo annulli` cancels would be the account of the line above. In two
    // sentences it takes a third row at 320 px.
    terms:
      'L’abbonamento si rinnova ogni mese finché non lo annulli: quando vuoi, nelle impostazioni.',
    restorePurchase: 'Ripristina acquisti',
    restoring: 'Ripristino…',
    termsLink: 'Termini',
    privacyLink: 'Privacy',

    // ── Once it is bought ──
    subscribed: 'Il tuo abbonamento è\u00a0attivo',
    close: 'Chiudi',
    // MONEY.
    songsHere: plural({
      one: 'Ora hai {n}\u00a0canzone al\u00a0mese.',
      many: 'Ora hai {n}\u00a0di canzoni al\u00a0mese.',
      other: 'Ora hai {n}\u00a0canzoni al\u00a0mese.',
    }),
    noneLeft: 'Non ti restano canzoni questo\u00a0mese.',
    songsComing: 'Le tue canzoni sono in arrivo. Ci vuole un\u00a0momento.',
    songsLate: 'Le tue canzoni arrivano entro qualche\u00a0minuto.',
    // MONEY. What is left to use, never the songs already made: those stay on
    // the device that made them.
    keepWithAccount: select({
      phone:
        'Con un account conservi l’abbonamento su un nuovo telefono, insieme alle canzoni che ti restano da\u00a0usare.',
      iPad: 'Con un account conservi l’abbonamento su un nuovo iPad, insieme alle canzoni che ti restano da\u00a0usare.',
      tablet:
        'Con un account conservi l’abbonamento su un nuovo tablet, insieme alle canzoni che ti restano da\u00a0usare.',
    }),
    signIn: 'Accedi',
    later: 'Più tardi',
    done: 'Fine',
    onPhoneSignIn: 'Accedi per usare le tue canzoni.',
    anotherAccount: 'Usa un altro account',
    onPhoneChecking: 'Cerco le tue canzoni…',
    // MONEY.
    onPhoneWithout:
      'Questo account non ha ancora l’abbonamento. “Ripristina acquisti” lo trasferisce qui da qualsiasi\u00a0altro.',
    onPhoneUnheard:
      'I nostri server non rispondono. Riprova tra un\u00a0momento.',
  } satisfies Translation<CloudOfferMessages>,
  { sameAsEnglish: ['privacyLink'] },
)
