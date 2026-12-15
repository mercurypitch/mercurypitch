# Mercury Pitch 1.0: the French store listing (fr-FR, draft)

Translated from `listing-en.md`. Each field is a block to paste as it is. Nothing is in a console yet.

Every count is made by a script from the blocks, never by eye: characters are Python `len()`, bytes are
UTF-8, and a line break counts as one. The limits are in characters, except the keywords, which are in bytes.

The owner's decisions of 15 December are applied: subtitle B with its keyword field, the repository sentence
kept, the language line as the first line of every description, Cloud in 1.0 (section 3 is the fallback),
and Legend without "The". No block has a marker left in it. When the app is translated, delete the first
line of each description and the empty line under it.

## Notes for the owner

- **Address.** Informal "tu" throughout.
- **Typography.** A normal space before `:` and `?`, no no-break space anywhere, and straight apostrophes,
  so every block is safe to paste. Accents are the ordinary French ones.
- **Names stay English.** "La salle Sing", "La salle Karaoke", "L'Ear Lab", "Les salles de Merc", "chaque
  salle de Merc". The room is "Karaoke" as the app writes it; the ordinary French word keeps its accent,
  "karaoké" (subtitle, short description). The exercise is "Echo", not "Écho". Legend takes no article:
  "Legend, c'est une courte mélodie que tous chantent à sa hauteur écrite". Its line is "une courte
  mélodie", not a line of lyrics. Legend is never called weekly; only the league's ladder is ("une échelle
  hebdomadaire").
- **Words chosen with care** (the alternative is in square brackets).
  - take: "prise", the studio word. It does not claim that audio is kept, and the Sing room keeps none.
    ["essai"]
  - take card: "une carte". Not "fiche de prise": "fiche" and "prise" are also the plug and the socket.
  - "not a score": "pas un score". "Note" would read as a musical note.
  - voiceprint: "empreinte vocale". Voice twin: "jumeau vocal". "A singer" is "un chanteur ou une
    chanteuse".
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
- **Tightened to fit.** A straight translation ran to 4215 characters. The App Store description is now
  3894, under 3900, so it still fits 4000 where a console counts each line break as two (3934 that way). No
  fact or number went. The shorter phrasings: "puis t'écoute la reprendre" (listens while you sing it back);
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
Trois salles : Sing, l'Ear Lab et Karaoke. Vois la hauteur de ta voix quand tu chantes. Merc chante une phrase, puis t'écoute la reprendre. Ta voix reste sur ton iPhone.
```

Count: 169 of 170 characters (170 bytes). The same with or without Cloud.

### Description (limit 4000)

The Cloud paragraph is the block headed "Mercury Pitch Cloud". Nothing else in the text names Cloud, a
subscription or a song of your own.

```
L'app est en anglais.

Mercury Pitch est un lieu pour travailler ton chant. Choisis une salle, fais un son et regarde ce que fait ta voix. Merc, le guide, chante une phrase, puis t'écoute la reprendre.

Ta voix reste sur ton iPhone, où l'app l'écoute et la mesure.

La salle Sing
Quand tu chantes, la hauteur de ta voix trace une ligne. Chante librement, ou charge une mélodie et suis ses notes. À la fin, une carte indique la durée, l'étendue parcourue et ta précision sur les notes, en cents. C'est une prise, pas un score. Garde-la, et la prochaine lui sera comparée.

Les salles de Merc
Neuf exercices, chacun dans sa salle.
Long note : tiens une note et remplis la lanterne de lumière.
Echo : Merc chante une phrase. Reprends-la et allume les étoiles.
Warm-up : cinq étapes, environ quatre minutes, puis une chanson.
Lip roll : fais vibrer tes lèvres sur trois vagues et illumine la baie.
Ng slides : fredonne en glissant d'une quinte vers le haut et retour, et illumine le pont.
Home note, First note, Leap et Harmony : l'oreille se travaille en chantant. Trouve la note où tu te sens chez toi. Entre sur la première note d'une chanson. Chante le saut que Merc nomme. Chante une tierce au-dessus de lui.

L'Ear Lab
Des exercices qui mesurent ton oreille. Quel son est le plus aigu ? Quel clic était décalé ? Nomme l'intervalle, l'accord, la progression. Reproduis un rythme en tapant. Le tout sur six stations : Resolution, Function, Shape, Color, Time et Wild. La hauteur se lit en cents, le temps en millisecondes. L'établi te donne trois courts exercices par jour. Après une calibration, ton oreille reçoit un nombre de 0 à 1000 : ton Mercury Index.

La salle Karaoke
Trois chansons d'exemple sont incluses et fonctionnent hors ligne. Les paroles défilent avec la chanson. Micro activé, la hauteur de ta voix s'affiche sur les notes. Ajuste la tonalité à ta voix. Garde la voix d'origine en guide discret, ou coupe-la. Quitte l'app et la chanson continue, avec les paroles dans une petite fenêtre. Recopie l'écran de ton iPhone sur une télé et choisis ce qu'elle affiche : la scène, les paroles ou ton iPhone.
Mercury Sing trouve une chanson dans la liste de la salle. Chante ou fredonne un passage, et elle démarre de là.

Ta première note
À l'installation, Merc te demande une note. Environ 20 secondes de chant donnent ta tessiture, ton empreinte vocale et ton jumeau vocal : un chanteur ou une chanteuse à la tessiture voisine.

Progression
La page de progression montre ta pratique semaine après semaine, ta tessiture et tes badges. Connecte-toi, et ta progression te suit sur ton prochain téléphone et le web. Les prises gardées restent sur le téléphone qui les a gardées.

Ensemble
Connecte-toi pour rejoindre une ligue : une échelle hebdomadaire où les meilleures voix de chaque échelon montent. Legend, c'est une courte mélodie que tous chantent à sa hauteur écrite. Chante-la pour le classement, ou travaille-la hors classement.

Mercury Pitch Cloud
Cloud est un abonnement mensuel facultatif. Il amène tes propres chansons dans la salle Karaoke : choisis un fichier (MP3, M4A, WAV ou FLAC, jusqu'à 12 minutes), nos serveurs retirent la voix, et la chanson, enregistrée sur ton iPhone, fonctionne hors ligne. Tu as 20 chansons par mois. Celles non utilisées se reportent, jusqu'à 50. Cloud ouvre aussi chaque salle de Merc à volonté. Sans Cloud, tu peux d'abord essayer chacune. La salle Sing, les exercices de l'Ear Lab et les chansons d'exemple sont gratuits sans abonnement. L'abonnement se renouvelle chaque mois jusqu'à annulation, possible à tout moment dans les réglages de ton compte App Store.

Mercury Pitch est open source : son code est sur github.com/mercurypitch/mercurypitch, sous licence GNU Affero General Public License.

Politique de confidentialité : https://about.mercurypitch.com/privacy/
Conditions d'utilisation : https://about.mercurypitch.com/terms/
```

Count: 3894 of 4000 characters (3954 bytes in UTF-8). With each line break counted as two: 3934. When the language line goes, with the empty line under it: 3871 characters (3931 bytes).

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
L'app est en anglais.

Mercury Pitch est un lieu pour travailler ton chant. Choisis une salle, fais un son et regarde ce que fait ta voix. Merc, le guide, chante une phrase, puis t'écoute la reprendre.

Ta voix reste sur ton appareil, où l'app l'écoute et la mesure.

La salle Sing
Quand tu chantes, la hauteur de ta voix trace une ligne. Chante librement, ou charge une mélodie et suis ses notes. À la fin, une carte indique la durée, l'étendue parcourue et ta précision sur les notes, en cents. C'est une prise, pas un score. Garde-la, et la prochaine lui sera comparée.

Les salles de Merc
Neuf exercices, chacun dans sa salle.
Long note : tiens une note et remplis la lanterne de lumière.
Echo : Merc chante une phrase. Reprends-la et allume les étoiles.
Warm-up : cinq étapes, environ quatre minutes, puis une chanson.
Lip roll : fais vibrer tes lèvres sur trois vagues et illumine la baie.
Ng slides : fredonne en glissant d'une quinte vers le haut et retour, et illumine le pont.
Home note, First note, Leap et Harmony : l'oreille se travaille en chantant. Trouve la note où tu te sens chez toi. Entre sur la première note d'une chanson. Chante le saut que Merc nomme. Chante une tierce au-dessus de lui.

L'Ear Lab
Des exercices qui mesurent ton oreille. Quel son est le plus aigu ? Quel clic était décalé ? Nomme l'intervalle, l'accord, la progression. Reproduis un rythme en tapant. Le tout sur six stations : Resolution, Function, Shape, Color, Time et Wild. La hauteur se lit en cents, le temps en millisecondes. L'établi te donne trois courts exercices par jour. Après une calibration, ton oreille reçoit un nombre de 0 à 1000 : ton Mercury Index.

La salle Karaoke
Trois chansons d'exemple sont incluses et fonctionnent hors ligne. Les paroles défilent avec la chanson. Micro activé, la hauteur de ta voix s'affiche sur les notes. Ajuste la tonalité à ta voix. Garde la voix d'origine en guide discret, ou coupe-la. Quitte l'app et la chanson continue, avec les paroles dans une petite fenêtre.
Mercury Sing trouve une chanson dans la liste de la salle. Chante ou fredonne un passage, et elle démarre de là.

Ta première note
À l'installation, Merc te demande une note. Environ 20 secondes de chant donnent ta tessiture, ton empreinte vocale et ton jumeau vocal : un chanteur ou une chanteuse à la tessiture voisine.

Progression
La page de progression montre ta pratique semaine après semaine, ta tessiture et tes badges. Connecte-toi, et ta progression te suit sur ton prochain appareil et le web. Les prises gardées restent sur l'appareil qui les a gardées.

Ensemble
Connecte-toi pour rejoindre une ligue : une échelle hebdomadaire où les meilleures voix de chaque échelon montent. Legend, c'est une courte mélodie que tous chantent à sa hauteur écrite. Chante-la pour le classement, ou travaille-la hors classement.

Mercury Pitch Cloud
Cloud est un abonnement mensuel facultatif. Il amène tes propres chansons dans la salle Karaoke : choisis un fichier (MP3, M4A, WAV ou FLAC, jusqu'à 12 minutes), nos serveurs retirent la voix, et la chanson, enregistrée sur ton appareil, fonctionne hors ligne. Tu as 20 chansons par mois. Celles non utilisées se reportent, jusqu'à 50. Cloud ouvre aussi chaque salle de Merc à volonté. Sans Cloud, tu peux d'abord essayer chacune. La salle Sing, les exercices de l'Ear Lab et les chansons d'exemple sont gratuits sans abonnement. L'abonnement se renouvelle chaque mois jusqu'à annulation, possible à tout moment sur Google Play.

Mercury Pitch est open source : son code est sur github.com/mercurypitch/mercurypitch, sous licence GNU Affero General Public License.

Politique de confidentialité : https://about.mercurypitch.com/privacy/
Conditions d'utilisation : https://about.mercurypitch.com/terms/
```

Count: 3757 of 4000 characters (3808 bytes in UTF-8). With each line break counted as two: 3797. When the language line goes, with the empty line under it: 3734 characters (3785 bytes).

## 3. Without Cloud: the fields that change

A fallback only: Cloud ships in 1.0, so the blocks above are the ones that ship. Three fields change: the
App Store description, the App Store keywords and the Play full description. Each description is the text
above with the "Mercury Pitch Cloud" block taken out and nothing else touched.

### App Store description, without Cloud (limit 4000)

```
L'app est en anglais.

Mercury Pitch est un lieu pour travailler ton chant. Choisis une salle, fais un son et regarde ce que fait ta voix. Merc, le guide, chante une phrase, puis t'écoute la reprendre.

Ta voix reste sur ton iPhone, où l'app l'écoute et la mesure.

La salle Sing
Quand tu chantes, la hauteur de ta voix trace une ligne. Chante librement, ou charge une mélodie et suis ses notes. À la fin, une carte indique la durée, l'étendue parcourue et ta précision sur les notes, en cents. C'est une prise, pas un score. Garde-la, et la prochaine lui sera comparée.

Les salles de Merc
Neuf exercices, chacun dans sa salle.
Long note : tiens une note et remplis la lanterne de lumière.
Echo : Merc chante une phrase. Reprends-la et allume les étoiles.
Warm-up : cinq étapes, environ quatre minutes, puis une chanson.
Lip roll : fais vibrer tes lèvres sur trois vagues et illumine la baie.
Ng slides : fredonne en glissant d'une quinte vers le haut et retour, et illumine le pont.
Home note, First note, Leap et Harmony : l'oreille se travaille en chantant. Trouve la note où tu te sens chez toi. Entre sur la première note d'une chanson. Chante le saut que Merc nomme. Chante une tierce au-dessus de lui.

L'Ear Lab
Des exercices qui mesurent ton oreille. Quel son est le plus aigu ? Quel clic était décalé ? Nomme l'intervalle, l'accord, la progression. Reproduis un rythme en tapant. Le tout sur six stations : Resolution, Function, Shape, Color, Time et Wild. La hauteur se lit en cents, le temps en millisecondes. L'établi te donne trois courts exercices par jour. Après une calibration, ton oreille reçoit un nombre de 0 à 1000 : ton Mercury Index.

La salle Karaoke
Trois chansons d'exemple sont incluses et fonctionnent hors ligne. Les paroles défilent avec la chanson. Micro activé, la hauteur de ta voix s'affiche sur les notes. Ajuste la tonalité à ta voix. Garde la voix d'origine en guide discret, ou coupe-la. Quitte l'app et la chanson continue, avec les paroles dans une petite fenêtre. Recopie l'écran de ton iPhone sur une télé et choisis ce qu'elle affiche : la scène, les paroles ou ton iPhone.
Mercury Sing trouve une chanson dans la liste de la salle. Chante ou fredonne un passage, et elle démarre de là.

Ta première note
À l'installation, Merc te demande une note. Environ 20 secondes de chant donnent ta tessiture, ton empreinte vocale et ton jumeau vocal : un chanteur ou une chanteuse à la tessiture voisine.

Progression
La page de progression montre ta pratique semaine après semaine, ta tessiture et tes badges. Connecte-toi, et ta progression te suit sur ton prochain téléphone et le web. Les prises gardées restent sur le téléphone qui les a gardées.

Ensemble
Connecte-toi pour rejoindre une ligue : une échelle hebdomadaire où les meilleures voix de chaque échelon montent. Legend, c'est une courte mélodie que tous chantent à sa hauteur écrite. Chante-la pour le classement, ou travaille-la hors classement.

Mercury Pitch est open source : son code est sur github.com/mercurypitch/mercurypitch, sous licence GNU Affero General Public License.

Politique de confidentialité : https://about.mercurypitch.com/privacy/
Conditions d'utilisation : https://about.mercurypitch.com/terms/
```

Count: 3220 of 4000 characters (3270 bytes in UTF-8). With each line break counted as two: 3257. When the language line goes, with the empty line under it: 3197 characters (3247 bytes).

### App Store keywords, without Cloud (limit 100 bytes)

```
chanter,apprendre,cours,voix,vocal,coach,paroles,solfège,exercice,tessiture,juste,musicale,note,ton
```

Count: 100 of 100 bytes (99 characters). `supprimer` and `remover` are out; `exercice` and `tessiture` take their place.

### Play full description, without Cloud (limit 4000)

```
L'app est en anglais.

Mercury Pitch est un lieu pour travailler ton chant. Choisis une salle, fais un son et regarde ce que fait ta voix. Merc, le guide, chante une phrase, puis t'écoute la reprendre.

Ta voix reste sur ton appareil, où l'app l'écoute et la mesure.

La salle Sing
Quand tu chantes, la hauteur de ta voix trace une ligne. Chante librement, ou charge une mélodie et suis ses notes. À la fin, une carte indique la durée, l'étendue parcourue et ta précision sur les notes, en cents. C'est une prise, pas un score. Garde-la, et la prochaine lui sera comparée.

Les salles de Merc
Neuf exercices, chacun dans sa salle.
Long note : tiens une note et remplis la lanterne de lumière.
Echo : Merc chante une phrase. Reprends-la et allume les étoiles.
Warm-up : cinq étapes, environ quatre minutes, puis une chanson.
Lip roll : fais vibrer tes lèvres sur trois vagues et illumine la baie.
Ng slides : fredonne en glissant d'une quinte vers le haut et retour, et illumine le pont.
Home note, First note, Leap et Harmony : l'oreille se travaille en chantant. Trouve la note où tu te sens chez toi. Entre sur la première note d'une chanson. Chante le saut que Merc nomme. Chante une tierce au-dessus de lui.

L'Ear Lab
Des exercices qui mesurent ton oreille. Quel son est le plus aigu ? Quel clic était décalé ? Nomme l'intervalle, l'accord, la progression. Reproduis un rythme en tapant. Le tout sur six stations : Resolution, Function, Shape, Color, Time et Wild. La hauteur se lit en cents, le temps en millisecondes. L'établi te donne trois courts exercices par jour. Après une calibration, ton oreille reçoit un nombre de 0 à 1000 : ton Mercury Index.

La salle Karaoke
Trois chansons d'exemple sont incluses et fonctionnent hors ligne. Les paroles défilent avec la chanson. Micro activé, la hauteur de ta voix s'affiche sur les notes. Ajuste la tonalité à ta voix. Garde la voix d'origine en guide discret, ou coupe-la. Quitte l'app et la chanson continue, avec les paroles dans une petite fenêtre.
Mercury Sing trouve une chanson dans la liste de la salle. Chante ou fredonne un passage, et elle démarre de là.

Ta première note
À l'installation, Merc te demande une note. Environ 20 secondes de chant donnent ta tessiture, ton empreinte vocale et ton jumeau vocal : un chanteur ou une chanteuse à la tessiture voisine.

Progression
La page de progression montre ta pratique semaine après semaine, ta tessiture et tes badges. Connecte-toi, et ta progression te suit sur ton prochain appareil et le web. Les prises gardées restent sur l'appareil qui les a gardées.

Ensemble
Connecte-toi pour rejoindre une ligue : une échelle hebdomadaire où les meilleures voix de chaque échelon montent. Legend, c'est une courte mélodie que tous chantent à sa hauteur écrite. Chante-la pour le classement, ou travaille-la hors classement.

Mercury Pitch est open source : son code est sur github.com/mercurypitch/mercurypitch, sous licence GNU Affero General Public License.

Politique de confidentialité : https://about.mercurypitch.com/privacy/
Conditions d'utilisation : https://about.mercurypitch.com/terms/
```

Count: 3107 of 4000 characters (3149 bytes in UTF-8). With each line break counted as two: 3144. When the language line goes, with the empty line under it: 3084 characters (3126 bytes).
