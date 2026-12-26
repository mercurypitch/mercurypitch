// ============================================================
// The microphone's latency, in Italian (it-IT): the wizard that measures it
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A run
// is `il test`, and what it gives is `il valore`, the word on the button that
// clears it. The phone's own speaker is `l’altoparlante`, and the one on
// Bluetooth `la cassa`, a box of its own. The test keeps no sound, so the
// microphone hears the clicks and never records them. The iPhone writes
// `Duplica schermo` for Screen Mirroring.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MicLatencyMessages } from './mic-latency.messages'

export const MESSAGES = registerCatalog('i18n:mic-latency.it', {
  group: 'Test della latenza del microfono',
  title: 'Latenza del microfono',
  close: 'Chiudi il test della latenza',

  // ── Before a run ──
  intro: plural({
    one: 'Il tuo dispositivo impiega un attimo a riprodurre un suono e un altro a sentirlo. Per via di questo ritardo, una nota che canti arriva tardi rispetto alla melodia, e il punteggio dà la colpa a te. Questo test fa sentire {n}\u00a0clic dall’altoparlante, lo ascolta e misura il\u00a0ritardo.',
    many: 'Il tuo dispositivo impiega un attimo a riprodurre un suono e un altro a sentirlo. Per via di questo ritardo, una nota che canti arriva tardi rispetto alla melodia, e il punteggio dà la colpa a te. Questo test fa sentire {n}\u00a0di clic dall’altoparlante, li ascolta e misura il\u00a0ritardo.',
    other:
      'Il tuo dispositivo impiega un attimo a riprodurre un suono e un altro a sentirlo. Per via di questo ritardo, una nota che canti arriva tardi rispetto alla melodia, e il punteggio dà la colpa a te. Questo test fa sentire {n}\u00a0clic dall’altoparlante, li ascolta e misura il\u00a0ritardo.',
  }),
  speakers:
    'Usa l’altoparlante, non le cuffie: il microfono deve sentire i clic. Tieni un volume medio e resta in silenzio per i pochi secondi del\u00a0test.',
  tvNote:
    'Con una TV, tieni questo dispositivo vicino all’altoparlante della TV e disattiva il suo volume automatico, se ce\u00a0l’ha: può nascondere i\u00a0clic.',
  current: 'Valore attuale: {latency} per questo\u00a0ingresso.',
  currentOnRoute:
    'Valore attuale: {latency} per questo ingresso con\u00a0{route}.',
  currentNotOnRoute:
    'Valore attuale: {latency} per questo ingresso, non ancora misurato con\u00a0{route}. Se lo misuri adesso, il nuovo valore varrà solo con\u00a0{route}.',
  start: 'Avvia',
  clear: 'Azzera il valore',

  // ── During a run ──
  listening: 'Il microfono ascolta. Resta in\u00a0silenzio.',

  // ── After a run ──
  roundTrip: '{latency} andata e\u00a0ritorno',
  // Alike in all three forms: the clicks stand before the colon.
  matched: plural({
    one: 'Clic riconosciuti: {hits}\u00a0su\u00a0{n}, con una dispersione di {spread}\u00a0ms. Una dispersione ampia vuol dire che c’era rumore e che vale la pena rifare il\u00a0test.',
    many: 'Clic riconosciuti: {hits}\u00a0su\u00a0{n}, con una dispersione di {spread}\u00a0ms. Una dispersione ampia vuol dire che c’era rumore e che vale la pena rifare il\u00a0test.',
    other:
      'Clic riconosciuti: {hits}\u00a0su\u00a0{n}, con una dispersione di {spread}\u00a0ms. Una dispersione ampia vuol dire che c’era rumore e che vale la pena rifare il\u00a0test.',
  }),
  matchedNoSpread: plural({
    one: 'Clic riconosciuti: {hits}\u00a0su\u00a0{n}. Una dispersione ampia vuol dire che c’era rumore e che vale la pena rifare il\u00a0test.',
    many: 'Clic riconosciuti: {hits}\u00a0su\u00a0{n}. Una dispersione ampia vuol dire che c’era rumore e che vale la pena rifare il\u00a0test.',
    other:
      'Clic riconosciuti: {hits}\u00a0su\u00a0{n}. Una dispersione ampia vuol dire che c’era rumore e che vale la pena rifare il\u00a0test.',
  }),
  useThis: 'Usa questo valore',
  measureAgain: 'Misura di nuovo',
  tryAgain: 'Riprova',

  // ── A run that went wrong ──
  nothingRecorded:
    'Il microfono non ha sentito nulla. Controllalo e\u00a0riprova.',
  noMicrophone:
    'Il microfono non si è acceso. Consenti l’accesso al microfono e\u00a0riprova.',
  moved:
    'Dopo quel test il suono è passato a un’altra uscita. Rifallo con l’uscita che userai per\u00a0cantare.',
  notHeard:
    'I clic non sono tornati. Usa l’altoparlante invece delle cuffie, alza il volume e controlla che il microfono non sia\u00a0disattivato.',
  tooFewHits:
    'Dal rumore sono emersi solo pochi clic. Dovrebbe bastare un posto più silenzioso, o un volume un po’ più\u00a0alto.',
  outOfRange:
    'I valori non concordano tra loro: probabilmente un altro rumore è stato preso per un clic. Vale la pena rifare il\u00a0test.',
  noNumber: 'Il test non ha dato un valore che si possa\u00a0usare.',
  notHeardTv:
    'I clic non sono tornati. Controlla che il suono esca dalla TV con il volume alto, tieni questo dispositivo vicino all’altoparlante della TV e\u00a0riprova.',
  notHeardSpeaker:
    'I clic non sono tornati. Controlla che il suono esca dalla cassa con il volume alto e\u00a0riprova.',
  tooFewHitsTv:
    'Dalla TV sono tornati solo pochi clic netti. Tieni questo dispositivo vicino all’altoparlante della TV, disattiva il suo volume automatico (spesso si chiama “Auto Volume” o “AI Sound”) e\u00a0riprova.',
  tooFewHitsSpeaker:
    'Dalla cassa sono tornati solo pochi clic netti. Tieni questo dispositivo vicino alla cassa, alza un po’ il volume e\u00a0riprova.',
  theTv: 'La TV',
  theSpeaker: 'La cassa',
  tooLate: select({
    airplay:
      '{from} riproduce il suono con circa {seconds}\u00a0s di ritardo, troppo per cantarci sopra, quindi nessun valore è stato conservato. Se alla TV arriva solo il suono, usa invece “Duplica schermo”: manda l’immagine insieme al suono, e molto\u00a0prima.',
    hdmi: '{from} riproduce il suono con circa {seconds}\u00a0s di ritardo, troppo per cantarci sopra, quindi nessun valore è stato conservato. Attiva la modalità gioco della TV, se ce\u00a0l’ha, e\u00a0riprova.',
    bluetooth:
      '{from} riproduce il suono con circa {seconds}\u00a0s di ritardo, troppo per cantarci sopra, quindi nessun valore è stato conservato. Usa invece l’altoparlante integrato, o una cassa collegata con un\u00a0cavo.',
  }),

  // ── Notices, once the panel closes ──
  set: 'Latenza del microfono impostata: {number}\u00a0ms per questo\u00a0ingresso.',
  setOnRoute:
    'Latenza del microfono impostata: {number}\u00a0ms per questo ingresso con\u00a0{route}.',
  cleared: 'Compensazione della latenza del microfono\u00a0azzerata.',
  clearedOnRoute:
    'Compensazione della latenza del microfono azzerata per\u00a0{route}.',
} satisfies Translation<MicLatencyMessages>)
