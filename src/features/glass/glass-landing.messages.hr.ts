// ============================================================
// Break glass with your voice, the first page, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md, section
// 4.8). The room is called `Staklo`: `Glass` would be read as `glas`, a voice. The
// glass is never a mirror here, which is another page of the website.
//
// `Lom` is also what light does in water, so the physics is `pucanje stakla`. A
// near miss is what one calls out at one, `zamalo`, and `kliziti glasom` is the
// siren's word in the app.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GlassLandingMessages } from './glass-landing.messages'

export const MESSAGES = registerCatalog('i18n:glass-landing.hr', {
  name: 'Staklo',
  title: 'Razbij staklo glasom',
  lead: 'Ovo staklo titra na tonu pri vrhu {your} raspona glasa. Uhvati taj ton i\u00a0drži ga: staklo titra sve jače dok ne popusti. Prava fizika pucanja stakla, uživo u\u00a0tvom\u00a0pregledniku.',
  your: 'tvog',
  start: 'Počni pjevati',
  how: 'Kako to radi',
  trust:
    'Zvuk s tvog mikrofona uvijek ostaje na ovom uređaju. Snimke nastaju na uređaju i nestaju kad odeš, osim onih za koje izričito odabereš „Spremi”: one ostaju u lokalnoj povijesti snimki.',

  // ── How it works, in three steps ──
  glideTitle: 'Ugodi staklo',
  glideHow:
    'Klizi glasom od dubokih do visokih tonova, kao sirena. Staklo se ugodi malo ispod tvog najvišeg\u00a0tona.',
  hearTitle: 'Pjevaj pa se poslušaj',
  hearHow:
    'Dok ciljaš zlatnu liniju, tvoj glas pleše na staklu. Nakon svakog kruga čuješ svoju snimku. Vježba je upravo to: navići se na vlastiti\u00a0glas.',
  shatterTitle: 'Razbij ga',
  shatterHow:
    'Svako „zamalo” ostavlja pravu pukotinu. Drži ton i staklo će se rasprsnuti u\u00a0stotinu krhotina. Upornost uvijek\u00a0pobjeđuje.',
  back: 'Natrag',
} satisfies Translation<GlassLandingMessages>)
