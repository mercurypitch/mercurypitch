// Cloud's words, for the CLOUD OFF check in assert-bundle.mjs, in English
// and in each language a catalog is written in (CLOUD_WORDS_BY_LANGUAGE).
//
// A build without Cloud (KARAOKE_IMPORT off) says none of these words in any
// string its chunks carry: Cloud's name, its offer and padlock, and the
// words that point a singer at the import, at an upload of a song or at the
// server's GPU. The list came from a sweep of a Cloud-off bundle's strings
// by meaning (11 Dec 2026), and from the studio's Guide, whose first steps
// it had let through; a new Cloud string almost always holds one of them.
// CLOUD_WORDS_ALLOWED names the strings that hold a word and are not about
// Cloud, or never show in a native build, each with its reason. Both lists
// change only in a diff someone reviews.

import { parseAst } from 'vite'

export const CLOUD_WORDS = [
  /\bCloud\b/u,
  /\bPremium\b/u,
  /\bSubscribe\b/u,
  /\bsubscriptions?\b/iu,
  /\brestore purchases?\b/iu,
  /\bRevenueCat\b/iu,
  /\bfree (?:runs?|warm-up)\b/iu,
  /\bsongs? left\b/iu,
  /\buses? (?:a|no) songs?\b/iu,
  // A song again from the server: the import queue's, and the results'.
  /\bSeparate again\b/u,
  /\bseparation server\b/iu,
  // A song, not a MIDI or Guitar Pro file: those imports are not Cloud's.
  /\bimport (?:a |your (?:own )?)?songs?\b|\bimport one\b/iu,
  /\bsongs you import\b/iu,
  /\bsplit (?:a|your) songs?\b/iu,
  /\bseparate (?:a|your) songs?\b/iu,
  /\b(?:your|my) own songs\b|\bsongs of your own\b/iu,
  /\bsongs? of yours\b/iu,
  /\bfrom Files\b/u,
  /\bOur servers\b/u,
  /(?:€|£|\$)\s?\d+[.,]\d\d\b|\b\d+[.,]\d\d\s?(?:€|£)/u,
  // The web's Upload tab and its box by name, and a song uploaded by any of
  // its names: a song, its audio, music, a track, an MP3. Not every upload:
  // a lyrics file, an admin's picture and a voiceprint are uploaded too, and
  // none of those is Cloud's.
  /\bOpen Upload\b|\bUpload tab\b|\bupload box\b/iu,
  /\bupload(?:s|ing|ed)? (?:(?:a|an|any|the|this|that|your|more|another|some|new) )?(?:(?:own|new|first) )?(?:songs?|audio|music|tracks?|mp3s?|one)\b/iu,
  /\bbring your own\b/iu,
  // The server's GPU by either of its names: Cloud's own word catches it
  // only with a capital.
  /\b(?:studio|cloud) GPU\b/iu,
  // The onboarding's song door, where Cloud is in the build.
  /\bthe voice taken out\b/iu,
  // A song the singer separates, or has separated.
  /\bsongs? you(?:['\u2019]ve| have)? separated?\b/iu,
]

/**
 * Cloud's words in each language a catalog is written in, read by the same
 * scan: a Cloud sentence a translator put in a shared surface's catalog by
 * mistake, which a build without Cloud would carry in that language. Cloud's
 * name stays English in every language, so `\bCloud\b` above already finds
 * it, and the price pattern takes a decimal comma and the narrow space
 * French puts before the euro sign. The pull request that translates a Cloud
 * catalog adds that catalog's own phrases in its language, reviewed as
 * CLOUD_WORDS is.
 */
export const CLOUD_WORDS_BY_LANGUAGE = {
  es: [
    /\bsuscri(?:pci[oó]n|bir)/iu,
    /\bsuscr[ií]be/iu,
    /\brestaurar (?:las )?compras\b/iu,
    /\bimporta(?:r)? (?:una|la|tu|tus) canci[oó]n/iu,
    /\bcanciones que (?:importas|has importado)\b/iu,
    // The month's songs, and what is left of them and of the free runs.
    /\bcanci(?:[oó]n|ones) al mes\b/iu,
    /\bcanciones (?:de )?este mes\b/iu,
    /\bquedan canciones\b/iu,
    /\bquedan? (?:\{n\}|\d+) (?:gratis|(?:de (?:\{total\} )?)?canci(?:[oó]n|ones))\b/iu,
    // What an import uses, and that nothing was used.
    /\bus(?:a|ar|ado) (?:una|ninguna) canci[oó]n\b/iu,
    // The free song, the free warm-up and free runs, and the launch gift.
    /\bcanci(?:[oó]n|ones) (?:de karaoke )?gratis\b/iu,
    /\bcalentamiento gratis\b|\brondas? gratis\b/iu,
    /\bregalo de lanzamiento\b/iu,
    // A song the singer separates, or has, and one of their own.
    /\bsepara(?:r)? (?:una|otra|la|tu|tus|esta) canci[oó]n/iu,
    /\bseparar(?:la|las)? otra vez\b/iu,
    /\bcanci(?:[oó]n|ones) que has separado\b/iu,
    /\bcanciones propias\b|\bpropias canciones\b/iu,
    // The onboarding's song door, where Cloud is in the build.
    /\bsin la voz original\b/iu,
    // Files, by the name an iPhone set to Spanish gives it.
    /\bde Archivos\b/u,
    /\bnuestros? servidor(?:es)?\b/iu,
  ],
  de: [
    /\bAbo(?:nnement)?s?\b/u,
    /\babonnier/iu,
    /\bKäufe (?:nicht )?wiederherstellen\b/iu,
    /\bSongs? importieren\b/iu,
    /\bSongs, die du importier|\bimportierten Songs\b/iu,
    // The month's songs, and what is left of them.
    /\bSongs? im Monat\b/iu,
    /\bSongs? (?:diesen|in diesem) Monat\b/iu,
    /\bNoch (?:\{n\}|\d+) (?:von (?:\{total\}|\d+) )?Songs?\b/iu,
    /\bSongs? mehr übrig\b/iu,
    // What an import uses, and that nothing was used.
    /\bverbraucht (?:einen|keinen) Song\b|\bSongs? verbraucht\b/iu,
    /\bverbraucht (?:\{n\}|\d+) von deinen\b/iu,
    // The free song, the free warm-up and free runs, and the launch gift.
    /\bkostenlose[nrs]? (?:Karaoke-)?Songs?\b/iu,
    /\bGratisrunden?\b|\bkostenloses Einsingen\b/iu,
    /\bGeschenk zum Start\b/iu,
    // A song the singer separates, and one of their own.
    /\bSongs? trennen\b|\bNoch mal trennen\b/iu,
    /\beigenen Songs?\b|\beigenen Songdatei\b/iu,
    // The onboarding's song door, where Cloud is in the build.
    /\bohne Originalgesang\b/iu,
    // Files, by the name an iPhone set to German gives it.
    /\baus „Dateien“/u,
    /\bunser(?:e[mnrs]?)? Servern?\b/iu,
  ],
  fr: [
    /\babonn/iu,
    /\brestaurer (?:les|tes) achats\b/iu,
    /\bimporte[rsz]?(?: plutôt| à nouveau)? (?:une|la|ta|tes|des) chansons?\b/iu,
    /\bimportes?-en une\b/iu,
    /\bchansons? que tu (?:importes|as importées?)\b/iu,
    // The month's songs, and what is left of them.
    /\bchansons? (?:par|du) mois\b/iu,
    /\breste (?:(?:\{n\}|\d+)(?: de)?|aucune|pas assez de) chansons?\b/iu,
    // What an import uses, and that nothing was used.
    /\bdécompt(?:é|er)/iu,
    // The free song, the free warm-up and free runs, and the launch gift.
    /\bchansons? (?:de karaoké )?gratuites?\b/iu,
    /\bséances? gratuites?\b|échauffement gratuit\b/iu,
    /\bcadeau de lancement\b/iu,
    // A song the singer separates, or has, and one of their own. A number of
    // songs is not here: two badges are earned by separating 5 and 25.
    /\bsépare[rs]? (?:d’abord )?(?:une|cette|la|ta|tes|des|\{n\}(?: de)?) chansons?\b/iu,
    /\bsépare[rs]? à nouveau\b/iu,
    /\bchansons? dont tu as séparé/iu,
    /\bpropres chansons\b/iu,
    // The onboarding's song door, where Cloud is in the build.
    /\bchansons sans la voix d’origine\b/iu,
    // Files, by the name an iPhone set to French gives it.
    /\b(?:dans|depuis|de) « Fichiers »/u,
    /\bnotre serveur\b|\bnos serveurs\b/iu,
  ],
  it: [
    /\babbon(?:ament|at[oi]\b|arsi\b)/iu,
    /\bripristin(?:a|are|ato|o) (?:gli )?acquisti\b/iu,
    /\bimporta(?:re)?(?: di nuovo)? (?:una|la|la tua|le tue) canzon/iu,
    /\bimportane una\b|\bimportala di nuovo\b/iu,
    /\bcanzoni che (?:importi|hai importato)\b/iu,
    // The month's songs, and what is left of them.
    /\bcanzon[ei] (?:al|del) mese\b/iu,
    /\bcanzoni di questo mese\b|\bcanzoni questo mese\b/iu,
    /\bresta(?:no)? (?:(?:\{n\}|\d+)(?: di)?|abbastanza) canzon[ei]\b/iu,
    // What an import uses, and that nothing was used.
    /\buserai\b[^.]*\bcanzon[ei]\b/iu,
    /\bnessuna canzone usata\b/iu,
    // The free song, the free warm-up and free runs, and the launch gift.
    /\bcanzon[ei] (?:karaoke )?gratuit[ae]\b/iu,
    /\bsession[ei] gratuit[ae]\b|\briscaldamento gratuito\b/iu,
    /\bregalo di lancio\b/iu,
    // A song the singer separates, or has, and one of their own. A number of
    // songs is not here: two badges are earned by separating 5 and 25.
    /\bsepar(?:a|are) (?:prima )?(?:una|questa|ogni|la|la tua|le tue|\{n\}(?: di)?) canzon[ei]\b/iu,
    /\bsepar(?:a|are|i) di nuovo\b/iu,
    /\bcanzon[ei] che hai separato\b/iu,
    /\bcanta le tue canzoni\b|\buna delle tue canzoni\b/iu,
    // The onboarding's song door, where Cloud is in the build.
    /\bsenza la voce originale\b/iu,
    // Files, by the name an iPhone set to Italian gives it.
    /\bda “File”/u,
    /\bnostr[oi] server\b/iu,
  ],
  // JavaScript's \b knows no č, ć, đ, š or ž, so an end beside one of them is
  // written (?!\p{L}).
  hr: [
    /\bpretplat/iu,
    /\bobnovi(?:ti)? kupnj/iu,
    // Importing a song. The songs a phone already holds, `uvezene pjesme`, are
    // Storage's and the song sheet's, and those are in every build.
    /\buv(?:ezi|ezite|esti|ozi|oziti) (?:(?:ponovo|jednu|svoj[ue]|tvoj[ue]|tu|ovu) )*pjesm/iu,
    /\bpjesm[aue] koj[ue] uvezeš(?!\p{L})/iu,
    // Songs a month, how many are left, and what an import takes. What still
    // waits to be sent to another device is not Cloud's.
    /\bpjes(?:mu|me|ama) mjesečno\b/iu,
    /\bpjes(?:mu|me|ama) za ovaj mjesec\b/iu,
    /\bjoš (?:\{n\}|\d+)(?: od (?:\{total\}|\d+))? pjes(?:mu|ma|me|ama)\b(?! ček)/iu,
    /\bostal[aeo] (?:je|su) (?:\{n\}|\d+) pjes/iu,
    /\bovaj mjesec (?:nije ostalo dovoljno|nema više) pjesama\b/iu,
    /\biskoristit ćeš(?!\p{L})/iu,
    /\bnijedna pjesma nije iskorištena\b/iu,
    // The free song, the free warm-up and free runs, and the launch gift.
    /\bbesplatn(?:a|u|e|ih) (?:karaoke )?pjes/iu,
    /\bbesplat(?:an|ni|na|nih|nog) krug|\bbesplatno upjevavanje\b/iu,
    /\bpoklon dobrodošlice\b/iu,
    // A song the singer separates, or has, and songs of their own. A number of
    // songs is not here: two badges are earned by separating 5 and 25.
    /\brazdvoji(?:ti)? (?:prvo )?(?:(?:jednu|ovu|tu|svoj[ue]|tvoj[ue]|\{n\}) )?pjes(?:mu|me|ama)\b/iu,
    /\brazdvoji ponovo\b|\bponovo razdvoji/iu,
    /\bpjesm[aue] koj[ue] razdvojiš(?!\p{L})/iu,
    /\bsvoje pjesme\b|\bsvojih pjesama\b|\bpjesmu iz vlastite datoteke\b/iu,
    // The onboarding's song door, where Cloud is in the build.
    /\bbez izvornog vokala\b/iu,
    /\bpjesm\p{L}* iz datoteka\b/iu,
    /\bnaš(?:i|eg|em|ih|im)? poslužitelj/iu,
  ],
}

/** Every word the scan looks for: CLOUD_WORDS, then each language's. */
export const ALL_CLOUD_WORDS = [
  ...CLOUD_WORDS,
  ...Object.values(CLOUD_WORDS_BY_LANGUAGE).flat(),
]

const SEPARATION =
  "the web's separation (UvrPanel.tsx and its kin), which a native build never starts: the studio's header and Upload view are behind !IS_NATIVE_BUILD, and a song chosen in the studio goes to the room"
const WALKTHROUGH =
  "the web's walkthrough (walkthrough-content-extended.ts), whose control App.tsx draws behind !IS_NATIVE_BUILD"
const WHATS_NEW =
  "What's New (whats-new-content.tsx), which a native build never shows (use-whats-new.ts)"
const ADMIN =
  "the admin console's supporter perks (AdminContentStudio), which only the web's #/admin address opens"
const ADMIN_AUDIO =
  "the admin console's exercise examples (AdminContentStudio), a recording an admin uploads, which only the web's #/admin address opens"
const UPLOAD_VIEW =
  "the web's Upload view (UvrPanel.tsx), drawn behind !IS_NATIVE_BUILD: "
const NO_TOURS =
  'a native build runs no tour (TOURS_AVAILABLE in app-store.ts, which hasPageTour and startTour both read)'
const GUITAR_SONGS =
  "the More sheet's Guitar row (more.messages.ts): the MIDI files a singer imported for the Guitar and Piano rooms, which every build has, not a song for Cloud to split"

/**
 * Each entry is a part of a string, taken out wherever it appears, or a
 * regular expression for a whole string too short to name by a part.
 */
export const CLOUD_WORDS_ALLOWED = [
  ['Cloud processing hit an unexpected error', SEPARATION],
  ['or switch to Cloud Server mode', SEPARATION],
  ['Cloud GPU upload limit', SEPARATION],
  ['Processing: Cloud GPU, studio quality', SEPARATION],
  [
    'Credits pay for separating songs on the Cloud GPU',
    "the web Settings tab's tour (PAGE_TOURS, app-store.ts): no native bundle carries the web Settings panel (the SETTINGS check)",
  ],
  ['Split a song into stems, then sing along', WALKTHROUGH],
  ['## Separate a song', WALKTHROUGH],
  ['Separate a song or two first', WHATS_NEW],
  ['Ear drills on your own songs', WHATS_NEW],
  [
    'Sing into the mic above, or separate a song in',
    "the web's Analysis tab (TakePicker.tsx), which the native rail, alley and More sheet never open",
  ],
  ['Premium perks', ADMIN],
  ['Premium Perks', ADMIN],
  ['Premium Jam background', ADMIN],
  [
    'Premium backgrounds',
    "the Jam room's backgrounds for supporters (background-catalog-store.ts), the web's perk: no native build opens the Jam room",
  ],
  [
    'First note forgets what it found in your own songs',
    'the Developer screen, in test builds only (FirstNoteReadPanel.tsx)',
  ],
  // A count's two forms, each a whole message.
  [/^\{n\} song of yours$/u, GUITAR_SONGS],
  [/^\{n\} songs of yours$/u, GUITAR_SONGS],
  // A song uploaded and the server's GPU, as the web says them.
  ['<h4>Upload Audio', UPLOAD_VIEW + SEPARATION],
  [
    'Upload a song to split it into stems you can sing over',
    UPLOAD_VIEW + SEPARATION,
  ],
  [
    'Studio-quality cloud GPU separation',
    "the web's upload queue (UvrUploadQueue.tsx), in the same view: " +
      UPLOAD_VIEW +
      SEPARATION,
  ],
  [
    'Studio-quality separation runs on a cloud GPU',
    "the web header's cost hint (UvrPanel.tsx headerExtras): " + SEPARATION,
  ],
  [
    'Sign in to use cloud GPU processing',
    'what a separation sent to the server answers signed out (UvrPanel.tsx requireServerAuth, uvr-api.ts processAudio): ' +
      SEPARATION,
  ],
  [
    'This file is over the cloud GPU upload limit',
    "the web's second run of a song the browser separated (UvrPanel.tsx, offered behind !IS_NATIVE_BUILD in UvrSessionActions.tsx): " +
      SEPARATION,
  ],
  [
    'the studio GPU for a credit',
    "the web Settings tab's tour (PAGE_TOURS, app-store.ts): no native bundle carries the web Settings panel (the SETTINGS check)",
  ],
  [
    'Upload an audio file and the vocal separator splits it into **vocal** and **instrumental** stems',
    WALKTHROUGH,
  ],
  [
    'Upload an audio file to separate it into vocal + instrumental stems',
    "a step's line in " + WALKTHROUGH,
  ],
  [/^Upload a song$/u, "a step's button in " + WALKTHROUGH],
  [
    'No songs yet. Upload one to get started',
    "the web sidebar's song groups (KaraokeGroupsPanel.tsx): the sidebar unmounts under IS_NATIVE_BUILD (App.tsx)",
  ],
  [
    '<input hidden type=file aria-label="Upload audio">',
    "the web's Studio tab (StudioWorkspace.tsx), which the native rail, alley and More sheet never open",
  ],
  [/^Uploaded audio$/u, ADMIN_AUDIO],
  [/^Uploading audio$/u, ADMIN_AUDIO],
  ['before uploading audio', ADMIN_AUDIO],
  ['beside the upload box here', WHATS_NEW],
  ['bring your own e-kit', 'a drum kit, not a song, in ' + WHATS_NEW],
  [
    'your mic right now, songs you separated in Karaoke, and past practice sessions',
    "the web Analysis tab's tour (PAGE_TOURS, app-store.ts): " + NO_TOURS,
  ],
]

/**
 * Every string a chunk carries: its string literals and the text parts of
 * its template literals, read from the syntax tree, so a word in a name, a
 * comment or a regular expression is not a word the app says.
 *
 * @param {string} code
 * @returns {string[]}
 */
export function bundleLiterals(code) {
  const out = []
  const stack = [parseAst(code)]
  while (stack.length > 0) {
    const node = stack.pop()
    if (Array.isArray(node)) {
      for (let i = node.length - 1; i >= 0; i -= 1) stack.push(node[i])
      continue
    }
    if (node === null || typeof node !== 'object') continue
    if (node.type === 'Literal' && typeof node.value === 'string') {
      out.push(node.value)
    } else if (node.type === 'TemplateElement') {
      out.push(node.value.cooked ?? node.value.raw)
    }
    for (const key of Object.keys(node).reverse()) {
      if (key !== 'type') stack.push(node[key])
    }
  }
  return out
}

/**
 * A string as it is read. A translation holds words together with no-break
 * spaces, and says where a word may part with marks that take no room; the
 * words above are written without either.
 *
 * @param {string} literal
 * @returns {string}
 */
export function asRead(literal) {
  return literal
    .replace(/[\u00a0\u202f]/gu, ' ')
    .replace(/[\u00ad\u200b\u2060]/gu, '')
}

/** A string short enough to read in a log, around the word it says. */
function aroundWord(left, at) {
  if (left.length <= 140) return left
  const start = Math.max(0, at - 60)
  return `${start > 0 ? '…' : ''}${left.slice(start, at + 80)}…`
}

/**
 * The strings of `literals` that say a word of Cloud once their allowed
 * parts are out, each as `file: "string"`, and how many strings were read.
 * Taking the allowed part out, not the whole string, means a string that
 * also says something new still fails.
 *
 * @param {Iterable<{ file: string, literal: string }>} literals
 * @param {[string | RegExp, string][]} [allowed]
 * @returns {{ said: string[], read: number }}
 */
export function cloudWordsIn(literals, allowed = CLOUD_WORDS_ALLOWED) {
  const said = new Set()
  let read = 0
  for (const { file, literal } of literals) {
    read += 1
    let left = asRead(literal)
    for (const [part] of allowed) {
      left =
        typeof part === 'string'
          ? left.split(part).join(' ')
          : left.replace(part, ' ')
    }
    for (const word of ALL_CLOUD_WORDS) {
      const match = word.exec(left)
      if (match === null) continue
      said.add(`${file}: ${JSON.stringify(aroundWord(left, match.index))}`)
      break
    }
  }
  return { said: [...said], read }
}
