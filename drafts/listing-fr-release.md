# Mercury Pitch: the French store listing (fr-FR), for the release in French

Each field is a block to paste as it is.

Every count is made by a script from the blocks, never by eye: characters are Python `len()`, bytes are
UTF-8, and a line break counts as one. The limits are in characters, except the keywords, which are in bytes.

The owner's decisions of 15 December are applied: subtitle B with its keyword field, the repository sentence
kept, Cloud in 1.0 (section 3 is the fallback), and Legend without "The". No block has a marker left in it.

## Notes for the owner

This is the text for the day the app itself is in French. Until then December's text stands, with
`L'app est en anglais.` on top. What changed from it, as the glossary asks (`docs/i18n/glossary-fr.md`,
section 10):

- The language line is gone.
- Exercises and stations have the names the app shows: `Note tenue`, `Écho`, `Échauffement`, `Trille de lèvres`,
  `Sirènes ng`, `Note maison`, `Première note`, `Saut`, `Harmonie`; `Finesse`, `Fonction`, `Mélodie`,
  `Couleur`, `Rythme`, `Chansons`. The promotional text says `Chant` for the first tab, as the app does, and
  the room is `la salle de chant`.
- The voice twin is `ta voix jumelle : une voix célèbre à la tessiture voisine`: no gender to pick.
- `Progrès` for the page, `une courbe` for the singer's own line, `gardée` for a saved song.

Two additions of mine that the glossary does not ask for. Say so if you do not want them:

- **`Il parle anglais, sous-titré en français.`** after the sentence that introduces Merc. He speaks English
  in every language, and a buyer should read that before the download rather than hear it after.
- **`(en anglais)`** on the two links: both pages are in English.

Piano and Guitar are left out, as in English: the store build does not open them (#1716).

- **Address.** Informal "tu" throughout.
- **Typography.** A normal space before `:` and `?`, no no-break space anywhere, and straight apostrophes,
  so every block is safe to paste. Accents are the ordinary French ones.
- **Rooms.** "La salle de chant", "La salle Karaoke", "L'Ear Lab", "Les salles de Merc", "chaque salle de
  Merc". The room is "Karaoke" as the app writes it; the ordinary French word keeps its accent, "karaoké"
  (subtitle, short description). Legend takes no article: "Legend, c'est une courte mélodie que tout le
  monde chante à sa hauteur écrite". Its line is "une courte mélodie", not a line of lyrics. Legend is
  never called weekly; only the league's ladder is ("une échelle hebdomadaire").
- **Words chosen with care** (the alternative is in square brackets).
  - take: "prise", the studio word. It does not claim that audio is kept, and the Sing room keeps none.
    ["essai"]
  - take card: "une carte". Not "fiche de prise": "fiche" and "prise" are also the plug and the socket.
  - "not a score": "pas un score". "Note" would read as a musical note.
  - voiceprint: "empreinte vocale". Voice twin: "voix jumelle", "une voix célèbre", as the app says it.
  - range: "tessiture", the word singers use, and "l'étendue parcourue" for what one take covered.
    [strictly, "étendue vocale"]
  - pitch: "la hauteur de ta voix". The Play short description says "ta note" to fit 80.
  - exercises and drills are both "exercices". Stops: "étapes". The bench: "l'établi".
  - top singers: "les meilleures voix", which needs no gender. The board: "le classement". Without
    ranking: "hors classement".
  - calibration: "calibration", the word the app shows. [purists write "étalonnage"]
  - mirror to a TV: "Recopie l'écran", Apple's French term, and "une télé". ["un téléviseur"]
  - the app: "l'app", as Apple's French has it. ["l'application"]
  - cancel: "annulation", from "annuler", the verb both stores use in French, with "dans les réglages de ton
    compte App Store" and "sur Google Play". One sentence says both "until you cancel" and "you can cancel
    any time": "jusqu'à annulation, possible à tout moment". ["résiliation" is the more formal word in
    France]
  - Privacy Notice: "Politique de confidentialité". ["Avis de confidentialité"] Terms of Use:
    "Conditions d'utilisation".
- **What does not translate cleanly.** "Make a sound" became "fais un son". "Feels like home" became "où
  tu te sens chez toi". "Come in on a song's first note" became "Entre sur la première note". "Ear
  training that you sing" became "l'oreille se travaille en chantant". "It plays from there" became "elle
  démarre de là". Subtitle B is "Chant, oreille, karaoké": "ear training" has no short French name
  ("oreille musicale" makes the line 32), so the keyword `musicale` is in the field to complete it.
- **Tightened to fit** in December: a straight translation ran to 4215 characters, and the App Store
  description has to fit 4000 where a console counts each line break as two. No fact or number went. The
  shorter phrasings: "puis t'écoute la reprendre" (listens while you sing it back);
  "À la fin, une carte indique la durée, l'étendue parcourue et ta précision sur les notes" (when you stop,
  a take card shows how long you sang, the range you touched and how close you held the notes); "la
  prochaine" (your next take); "chacun dans sa salle" (each in a room of its own); "Le tout sur six
  stations" (the drills sit at six stations); "Après une calibration" (finish a calibration and); "Les
  paroles défilent avec la chanson" (in time with the song); "Micro activé" (turn the microphone on and); "À
  l'installation" (on a new install); "à la tessiture voisine" (a range like yours); "tes badges" (the
  badges you earn); "et le web" (and to the web); "Celles non utilisées se reportent" (unused songs carry
  over); "à volonté" (as often as you like); "essayer chacune" (try each Merc room); "jusqu'à annulation,
  possible à tout moment" (until you cancel, and you can cancel any time).
- **Canada.** The text reads as it is in Canada: "annulation", "appareil", "téléphone", "télé", "app" and
  "web" are all current there. For a separate French (Canada) listing I would change only the keywords:
  ear training is "formation auditive" there, so `auditive` would take the place of `musicale`.
- **Keywords.** Words a singer in France types: "apprendre à chanter", "cours de chant" and "chanter
  juste" (they read with the subtitle's "Chant"), "coach vocal", "solfège", "paroles", "oreille musicale"
  (the subtitle's "oreille" plus `musicale`). `karaoke` is written without the accent where it appears
  (subtitle A's field), to save a byte. With Cloud, `supprimer` and `remover` say "take the vocals out"
  (they read with "voix" and "vocal"). Without Cloud they give way to `exercice` and `tessiture`. The
  four words added for subtitle B are `juste`, `musicale`, `note` and `ton`. In French only two words
  left the field for the subtitle (`karaoke`, `chant`), not three, so four new ones fit only because
  `exercice` gave way in the Cloud field. If you would sooner keep it, `exercice` fits in place of
  `note,ton` at the same 99 bytes; `tessiture` fits there too, at 100.
- **Subtitle A, the alternative not chosen.**
  - Subtitle: `Chante juste. Forme l'oreille.` (30 of 30 characters, 30 bytes). "Forme ton oreille" is the fuller
    form and makes the line 32.
  - Its keywords with Cloud (98 of 100 bytes): `karaoke,chant,chanter,apprendre,cours,voix,vocal,coach,paroles,solfège,exercice,supprimer,remover`
  - Its keywords without Cloud (97 of 100 bytes): `karaoke,chant,chanter,apprendre,cours,voix,vocal,coach,paroles,solfège,exercice,tessiture,rythme`

## 1. App Store

### Name (limit 30)

```
Mercury Pitch
```

Count: 13 of 30 characters (13 bytes). Unchanged.

### Subtitle (limit 30)

```
Chant, oreille, karaoké
```

Count: 23 of 30 characters (24 bytes). Option B, for "Singing, ear training, karaoke". The same with or without Cloud.

### Promotional text (limit 170)

```
Trois salles : Chant, l'Ear Lab et Karaoke. Vois la hauteur de ta voix quand tu chantes. Merc chante une phrase, puis t'écoute la reprendre. Ta voix reste sur ton iPhone.
```

Count: 170 of 170 characters (171 bytes). The same with or without Cloud.

### Description (limit 4000)

The Cloud paragraph is the block headed "Mercury Pitch Cloud". Nothing else in the text names Cloud, a
subscription or a song of your own.

```
Mercury Pitch est un lieu pour travailler ton chant. Choisis une salle, fais un son et regarde ce que fait ta voix. Merc, le guide, chante une phrase, puis t'écoute la reprendre. Il parle anglais, sous-titré en français.

Ta voix reste sur ton iPhone, où l'app l'écoute et la mesure.

La salle de chant
Quand tu chantes, la hauteur de ta voix trace une courbe. Chante librement, ou charge une mélodie et suis ses notes. À la fin, une carte indique la durée, l'étendue parcourue et ta précision sur les notes, en cents. C'est une prise, pas un score. Garde-la, et la prochaine lui sera comparée.

Les salles de Merc
Neuf exercices, chacun dans sa salle.
Note tenue : tiens une note et remplis la lanterne de lumière.
Écho : Merc chante une phrase. Reprends-la et allume les étoiles.
Échauffement : cinq étapes, environ quatre minutes, puis une chanson.
Trille de lèvres : fais vibrer tes lèvres sur trois vagues et illumine la baie.
Sirènes ng : fredonne en glissant d'une quinte vers le haut et retour, et illumine le pont.
Note maison, Première note, Saut et Harmonie : l'oreille se travaille en chantant. Trouve la note où tu te sens chez toi. Entre sur la première note d'une chanson. Chante le saut que Merc nomme. Chante une tierce au-dessus de lui.

L'Ear Lab
Des exercices qui mesurent ton oreille. Quel son est le plus aigu ? Quel clic était décalé ? Nomme l'intervalle, l'accord, la progression. Reproduis un rythme en tapant. Le tout sur six stations : Finesse, Fonction, Mélodie, Couleur, Rythme et Chansons. La hauteur se lit en cents, le temps en millisecondes. L'établi te donne trois courts exercices par jour. Après une calibration, ton oreille reçoit un nombre de 0 à 1000 : ton Mercury Index.

La salle Karaoke
Trois chansons d'exemple sont incluses et fonctionnent hors ligne. Les paroles défilent avec la chanson. Micro activé, la hauteur de ta voix s'affiche sur les notes. Ajuste la tonalité à ta voix. Garde la voix d'origine en guide discret, ou coupe-la. Quitte l'app et la chanson continue, avec les paroles dans une petite fenêtre. Recopie l'écran de ton iPhone sur une télé et choisis ce qu'elle affiche : la scène, les paroles ou ton iPhone.
Mercury Sing trouve une chanson dans la liste de la salle. Chante ou fredonne un passage, et elle démarre de là.

Ta première note
À l'installation, Merc te demande une note. Environ 20 secondes de chant donnent ta tessiture, ton empreinte vocale et ta voix jumelle : une voix célèbre à la tessiture voisine.

Progrès
La page Progrès montre ta pratique semaine après semaine, ta tessiture et tes badges. Connecte-toi, et tes progrès te suivent sur ton prochain téléphone et le web. Les prises gardées restent sur le téléphone qui les a gardées.

Ensemble
Connecte-toi pour rejoindre une ligue : une échelle hebdomadaire où les meilleures voix de chaque échelon montent. Legend, c'est une courte mélodie que tout le monde chante à sa hauteur écrite. Chante-la pour le classement, ou travaille-la hors classement.

Mercury Pitch Cloud
Cloud est un abonnement mensuel facultatif. Il amène tes propres chansons dans la salle Karaoke : choisis un fichier (MP3, M4A, WAV ou FLAC, jusqu'à 12 minutes), nos serveurs retirent la voix, et la chanson, gardée sur ton iPhone, fonctionne hors ligne. Tu as 20 chansons par mois. Celles non utilisées se reportent, jusqu'à 50. Cloud ouvre aussi chaque salle de Merc à volonté. Sans Cloud, tu peux d'abord essayer chacune. La salle de chant, les exercices de l'Ear Lab et les chansons d'exemple sont gratuits sans abonnement. L'abonnement se renouvelle chaque mois jusqu'à annulation, possible à tout moment dans les réglages de ton compte App Store.

Mercury Pitch est open source : son code est sur github.com/mercurypitch/mercurypitch, sous licence GNU Affero General Public License.

Politique de confidentialité (en anglais) : https://about.mercurypitch.com/privacy/
Conditions d'utilisation (en anglais) : https://about.mercurypitch.com/terms/
```

Count: 3954 of 4000 characters (4027 bytes). With each line break counted as two: 3992.

### Keywords (limit 100 bytes)

```
chanter,apprendre,cours,voix,vocal,coach,paroles,solfège,supprimer,remover,juste,musicale,note,ton
```

Count: 99 of 100 bytes (98 characters). The field that goes with subtitle B. The Cloud keywords are `supprimer` and `remover`. The four words added for B are the last four. No word of the name or the subtitle is in the field.

## 2. Google Play

### App name (limit 30)

```
Mercury Pitch
```

Count: 13 of 30 characters (13 bytes). Unchanged.

### Short description (limit 80)

```
Vois ta note en chantant. Forme ton oreille. Chante en karaoké avec paroles.
```

Count: 76 of 80 characters (77 bytes). The same with or without Cloud.

### Full description (limit 4000)

The App Store text with three changes: "appareil" for "iPhone" and "téléphone", no TV sentence (the TV
chooser is on the iPhone only), and Google Play named where the subscription is cancelled.

```
Mercury Pitch est un lieu pour travailler ton chant. Choisis une salle, fais un son et regarde ce que fait ta voix. Merc, le guide, chante une phrase, puis t'écoute la reprendre. Il parle anglais, sous-titré en français.

Ta voix reste sur ton appareil, où l'app l'écoute et la mesure.

La salle de chant
Quand tu chantes, la hauteur de ta voix trace une courbe. Chante librement, ou charge une mélodie et suis ses notes. À la fin, une carte indique la durée, l'étendue parcourue et ta précision sur les notes, en cents. C'est une prise, pas un score. Garde-la, et la prochaine lui sera comparée.

Les salles de Merc
Neuf exercices, chacun dans sa salle.
Note tenue : tiens une note et remplis la lanterne de lumière.
Écho : Merc chante une phrase. Reprends-la et allume les étoiles.
Échauffement : cinq étapes, environ quatre minutes, puis une chanson.
Trille de lèvres : fais vibrer tes lèvres sur trois vagues et illumine la baie.
Sirènes ng : fredonne en glissant d'une quinte vers le haut et retour, et illumine le pont.
Note maison, Première note, Saut et Harmonie : l'oreille se travaille en chantant. Trouve la note où tu te sens chez toi. Entre sur la première note d'une chanson. Chante le saut que Merc nomme. Chante une tierce au-dessus de lui.

L'Ear Lab
Des exercices qui mesurent ton oreille. Quel son est le plus aigu ? Quel clic était décalé ? Nomme l'intervalle, l'accord, la progression. Reproduis un rythme en tapant. Le tout sur six stations : Finesse, Fonction, Mélodie, Couleur, Rythme et Chansons. La hauteur se lit en cents, le temps en millisecondes. L'établi te donne trois courts exercices par jour. Après une calibration, ton oreille reçoit un nombre de 0 à 1000 : ton Mercury Index.

La salle Karaoke
Trois chansons d'exemple sont incluses et fonctionnent hors ligne. Les paroles défilent avec la chanson. Micro activé, la hauteur de ta voix s'affiche sur les notes. Ajuste la tonalité à ta voix. Garde la voix d'origine en guide discret, ou coupe-la. Quitte l'app et la chanson continue, avec les paroles dans une petite fenêtre.
Mercury Sing trouve une chanson dans la liste de la salle. Chante ou fredonne un passage, et elle démarre de là.

Ta première note
À l'installation, Merc te demande une note. Environ 20 secondes de chant donnent ta tessiture, ton empreinte vocale et ta voix jumelle : une voix célèbre à la tessiture voisine.

Progrès
La page Progrès montre ta pratique semaine après semaine, ta tessiture et tes badges. Connecte-toi, et tes progrès te suivent sur ton prochain appareil et le web. Les prises gardées restent sur l'appareil qui les a gardées.

Ensemble
Connecte-toi pour rejoindre une ligue : une échelle hebdomadaire où les meilleures voix de chaque échelon montent. Legend, c'est une courte mélodie que tout le monde chante à sa hauteur écrite. Chante-la pour le classement, ou travaille-la hors classement.

Mercury Pitch Cloud
Cloud est un abonnement mensuel facultatif. Il amène tes propres chansons dans la salle Karaoke : choisis un fichier (MP3, M4A, WAV ou FLAC, jusqu'à 12 minutes), nos serveurs retirent la voix, et la chanson, gardée sur ton appareil, fonctionne hors ligne. Tu as 20 chansons par mois. Celles non utilisées se reportent, jusqu'à 50. Cloud ouvre aussi chaque salle de Merc à volonté. Sans Cloud, tu peux d'abord essayer chacune. La salle de chant, les exercices de l'Ear Lab et les chansons d'exemple sont gratuits sans abonnement. L'abonnement se renouvelle chaque mois jusqu'à annulation, possible à tout moment sur Google Play.

Mercury Pitch est open source : son code est sur github.com/mercurypitch/mercurypitch, sous licence GNU Affero General Public License.

Politique de confidentialité (en anglais) : https://about.mercurypitch.com/privacy/
Conditions d'utilisation (en anglais) : https://about.mercurypitch.com/terms/
```

Count: 3817 of 4000 characters (3881 bytes). With each line break counted as two: 3855.

## 3. Without Cloud: the fields that change

A fallback only: Cloud ships in 1.0, so the blocks above are the ones that ship. Three fields change: the
App Store description, the App Store keywords and the Play full description. Each description is the text
above with the "Mercury Pitch Cloud" block taken out and nothing else touched.

### App Store description, without Cloud (limit 4000)

```
Mercury Pitch est un lieu pour travailler ton chant. Choisis une salle, fais un son et regarde ce que fait ta voix. Merc, le guide, chante une phrase, puis t'écoute la reprendre. Il parle anglais, sous-titré en français.

Ta voix reste sur ton iPhone, où l'app l'écoute et la mesure.

La salle de chant
Quand tu chantes, la hauteur de ta voix trace une courbe. Chante librement, ou charge une mélodie et suis ses notes. À la fin, une carte indique la durée, l'étendue parcourue et ta précision sur les notes, en cents. C'est une prise, pas un score. Garde-la, et la prochaine lui sera comparée.

Les salles de Merc
Neuf exercices, chacun dans sa salle.
Note tenue : tiens une note et remplis la lanterne de lumière.
Écho : Merc chante une phrase. Reprends-la et allume les étoiles.
Échauffement : cinq étapes, environ quatre minutes, puis une chanson.
Trille de lèvres : fais vibrer tes lèvres sur trois vagues et illumine la baie.
Sirènes ng : fredonne en glissant d'une quinte vers le haut et retour, et illumine le pont.
Note maison, Première note, Saut et Harmonie : l'oreille se travaille en chantant. Trouve la note où tu te sens chez toi. Entre sur la première note d'une chanson. Chante le saut que Merc nomme. Chante une tierce au-dessus de lui.

L'Ear Lab
Des exercices qui mesurent ton oreille. Quel son est le plus aigu ? Quel clic était décalé ? Nomme l'intervalle, l'accord, la progression. Reproduis un rythme en tapant. Le tout sur six stations : Finesse, Fonction, Mélodie, Couleur, Rythme et Chansons. La hauteur se lit en cents, le temps en millisecondes. L'établi te donne trois courts exercices par jour. Après une calibration, ton oreille reçoit un nombre de 0 à 1000 : ton Mercury Index.

La salle Karaoke
Trois chansons d'exemple sont incluses et fonctionnent hors ligne. Les paroles défilent avec la chanson. Micro activé, la hauteur de ta voix s'affiche sur les notes. Ajuste la tonalité à ta voix. Garde la voix d'origine en guide discret, ou coupe-la. Quitte l'app et la chanson continue, avec les paroles dans une petite fenêtre. Recopie l'écran de ton iPhone sur une télé et choisis ce qu'elle affiche : la scène, les paroles ou ton iPhone.
Mercury Sing trouve une chanson dans la liste de la salle. Chante ou fredonne un passage, et elle démarre de là.

Ta première note
À l'installation, Merc te demande une note. Environ 20 secondes de chant donnent ta tessiture, ton empreinte vocale et ta voix jumelle : une voix célèbre à la tessiture voisine.

Progrès
La page Progrès montre ta pratique semaine après semaine, ta tessiture et tes badges. Connecte-toi, et tes progrès te suivent sur ton prochain téléphone et le web. Les prises gardées restent sur le téléphone qui les a gardées.

Ensemble
Connecte-toi pour rejoindre une ligue : une échelle hebdomadaire où les meilleures voix de chaque échelon montent. Legend, c'est une courte mélodie que tout le monde chante à sa hauteur écrite. Chante-la pour le classement, ou travaille-la hors classement.

Mercury Pitch est open source : son code est sur github.com/mercurypitch/mercurypitch, sous licence GNU Affero General Public License.

Politique de confidentialité (en anglais) : https://about.mercurypitch.com/privacy/
Conditions d'utilisation (en anglais) : https://about.mercurypitch.com/terms/
```

Count: 3281 of 4000 characters (3344 bytes). With each line break counted as two: 3316.

### App Store keywords, without Cloud (limit 100 bytes)

```
chanter,apprendre,cours,voix,vocal,coach,paroles,solfège,exercice,tessiture,juste,musicale,note,ton
```

Count: 100 of 100 bytes (99 characters). `supprimer` and `remover` are out; `exercice` and `tessiture` take their place.

### Play full description, without Cloud (limit 4000)

```
Mercury Pitch est un lieu pour travailler ton chant. Choisis une salle, fais un son et regarde ce que fait ta voix. Merc, le guide, chante une phrase, puis t'écoute la reprendre. Il parle anglais, sous-titré en français.

Ta voix reste sur ton appareil, où l'app l'écoute et la mesure.

La salle de chant
Quand tu chantes, la hauteur de ta voix trace une courbe. Chante librement, ou charge une mélodie et suis ses notes. À la fin, une carte indique la durée, l'étendue parcourue et ta précision sur les notes, en cents. C'est une prise, pas un score. Garde-la, et la prochaine lui sera comparée.

Les salles de Merc
Neuf exercices, chacun dans sa salle.
Note tenue : tiens une note et remplis la lanterne de lumière.
Écho : Merc chante une phrase. Reprends-la et allume les étoiles.
Échauffement : cinq étapes, environ quatre minutes, puis une chanson.
Trille de lèvres : fais vibrer tes lèvres sur trois vagues et illumine la baie.
Sirènes ng : fredonne en glissant d'une quinte vers le haut et retour, et illumine le pont.
Note maison, Première note, Saut et Harmonie : l'oreille se travaille en chantant. Trouve la note où tu te sens chez toi. Entre sur la première note d'une chanson. Chante le saut que Merc nomme. Chante une tierce au-dessus de lui.

L'Ear Lab
Des exercices qui mesurent ton oreille. Quel son est le plus aigu ? Quel clic était décalé ? Nomme l'intervalle, l'accord, la progression. Reproduis un rythme en tapant. Le tout sur six stations : Finesse, Fonction, Mélodie, Couleur, Rythme et Chansons. La hauteur se lit en cents, le temps en millisecondes. L'établi te donne trois courts exercices par jour. Après une calibration, ton oreille reçoit un nombre de 0 à 1000 : ton Mercury Index.

La salle Karaoke
Trois chansons d'exemple sont incluses et fonctionnent hors ligne. Les paroles défilent avec la chanson. Micro activé, la hauteur de ta voix s'affiche sur les notes. Ajuste la tonalité à ta voix. Garde la voix d'origine en guide discret, ou coupe-la. Quitte l'app et la chanson continue, avec les paroles dans une petite fenêtre.
Mercury Sing trouve une chanson dans la liste de la salle. Chante ou fredonne un passage, et elle démarre de là.

Ta première note
À l'installation, Merc te demande une note. Environ 20 secondes de chant donnent ta tessiture, ton empreinte vocale et ta voix jumelle : une voix célèbre à la tessiture voisine.

Progrès
La page Progrès montre ta pratique semaine après semaine, ta tessiture et tes badges. Connecte-toi, et tes progrès te suivent sur ton prochain appareil et le web. Les prises gardées restent sur l'appareil qui les a gardées.

Ensemble
Connecte-toi pour rejoindre une ligue : une échelle hebdomadaire où les meilleures voix de chaque échelon montent. Legend, c'est une courte mélodie que tout le monde chante à sa hauteur écrite. Chante-la pour le classement, ou travaille-la hors classement.

Mercury Pitch est open source : son code est sur github.com/mercurypitch/mercurypitch, sous licence GNU Affero General Public License.

Politique de confidentialité (en anglais) : https://about.mercurypitch.com/privacy/
Conditions d'utilisation (en anglais) : https://about.mercurypitch.com/terms/
```

Count: 3168 of 4000 characters (3223 bytes). With each line break counted as two: 3203.
