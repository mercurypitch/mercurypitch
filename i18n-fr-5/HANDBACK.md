# French, part 5 of 5: Progress, Leagues, Legend, badges, the share card, the voice constellation

Written by the lead. All 21 files of the list are written, loaded and committed on `feat/native-v1-i18n-fr-5`. Nothing is pushed as a
pull request yet. 21 surfaces, 975 texts, 21 loaders, 1 limit raised (`unlocks` `mixedBadges` 14 to 19, measured: `19 nouveaux badges et
59 succès` is 229 of 243 px).

| Commit | |
| --- | --- |
| 1 | feat(i18n): The Progress page in French |
| 2 | feat(i18n): A shared moment and its card in French |
| 3 | feat(i18n): Leagues and Legend in French |
| 4 | feat(i18n): Badges and achievements in French |
| 5 | feat(i18n): The voice constellation in French |

Run: the two catalog tests (3 and 4 passed), the spelling check over 944 words, the French rules, the check for one English text said in
two ways. Not run yet: everything else (it comes after the reading and the walk). Every text side by side: `side.md`.

## 1. What is kept, deleted, sent or shown in public

Money: this part has no line about it.

| Key | English | French | Exact? |
| --- | --- | --- | --- |
| `legend-room.consentTitle` | Sing it for the board? | Chanter pour le classement ? | yes |
| `legend-room.consentBody` | A ranked take puts your display name and score on this Legend's public board, and keeps them on its podium after it closes. You can turn public boards off again on the Account screen at any time, and past podiums hide your name when you do. | Une tentative pour le classement affiche le nom de ton compte et ton score dans le classement public de cette mélodie Legend, et les garde sur son podium après la clôture. Tu peux désactiver « Afficher mon nom en public » à tout moment sur la page Compte : les anciens podiums masquent alors ton nom, eux aussi. | yes |
| `legend-room.consentPractice` | Prefer not to? Sing it as practice: nothing is recorded to the board. | Pas envie ? Chante-la pour t’entraîner : rien n’est inscrit au classement. | yes |
| `legend-room.buttonsNote` | Sing it puts one take on the board; practice is never recorded. | « Chanter » inscrit une tentative au classement. Avec « S’entraîner », rien n’est jamais gardé. | yes |
| `legend-room.notRanked` | Your best {best}%. Not on the board: turn on public boards in Account to be ranked. | Ton record : {best} %. Tu n’es pas au classement : pour y entrer, active « Afficher mon nom en public » sur la page Compte. | yes, and it names the switch |
| `legend-room.notSignedIn` | Sign in to post Legend scores: this take was not recorded. | Connecte-toi pour publier tes scores sur Legend : cette tentative n’a pas été gardée. | yes |
| `legend-room.notPosted` | Your score was not posted. Try the line again when you are ready. | Ton score n’a pas été publié. Chante la mélodie à nouveau quand tu veux. | yes |
| `leagues.registeredOnly` | Leagues are for registered singers. | Les ligues demandent un compte. | yes |
| `progress-page.marksUnread` | Earned marks are unavailable. Reconnect to load your saved badges and achievements. Nothing has been removed. | Tes distinctions sont indisponibles. Rétablis la connexion pour charger tes badges et tes succès. Rien n’a été supprimé. | yes |
| `progress-status.failed` | Progress could not load. Your saved practice is unchanged. | Tes progrès n’ont pas pu être chargés. Les séances gardées n’ont pas changé. | yes |
| `progress-share.intro` | Your real practice evidence is pressed into a Mercury Pitch card. Review every included detail before anything leaves this device. | Les vraies données de tes séances deviennent une carte Mercury Pitch. Vérifies-en chaque détail avant qu’elle ne quitte cet appareil. | yes |
| `progress-share.handleOff` | Off by default. Your name stays private. | Désactivé par défaut. Ton nom reste privé. | yes |
| `progress-share.delivery` | Opens your share sheet when available; otherwise saves a PNG. | Le menu de partage s’ouvre s’il est disponible. Sinon, la carte est enregistrée en PNG. | yes |
| `progress-card.ended.dismissed` | Share sheet closed. Nothing was shared or downloaded. | Menu de partage fermé. Rien n’a été partagé ni téléchargé. | yes |
| `what-counts.countedText` | Signed in, your runs are counted across your whole account, on every device you sign in on. Signed out, the app and each browser keep a count of their own. Signing in is what joins them up. | Avec un compte connecté, tes séances s’additionnent dans tout ton compte, sur chaque appareil où tu te connectes. Sans compte connecté, l’app et chaque navigateur comptent de leur côté. C’est en te connectant que tu réunis le tout. | yes |
| `constellation.privacy` | Unmatched portraits are not loaded in this view. Your saved Voice Mirror history, not a new guess, decides what is revealed. | Les portraits mystère ne sont pas chargés dans cette vue. C’est ton historique de Voice Mirror qui décide de ce qui est dévoilé, pas une nouvelle supposition. | yes |

## 2. Lines the writer is not sure of

1. **The badges' and achievements' names** (`badges`, `achievements`). A name may be a play on words, and each was picked for what earns
   it: `Haut la main` (high notes: with ease), `Haut de gamme` (scales: top quality), `Accord parfait` (harmony: the triad), `Dans le
   mille` (pitch), `Du tac au tac` (call and response), `Le feu sacré` (7 days in a row), `Sans relâche` (14 days: a theater's day off
   is its `relâche`), `Pluie d’étoiles` (every bronze badge), `Lever de rideau` (the first run), `En voix` (3 runs), `Et de deux`
   (2 days), `À l’exercice` (the first exercise: what soldiers go to), `Voix à part` (the first song split), `Sur tous les tons` (all
   four kinds of run), `Un sans-faute` (100 %), `Au chant du coq` (before 8 h), `Triplé du jour` (3 runs in a day), `Un groupe à soi`
   (5 songs split), `À la hauteur` (50 runs at 80 %), `C’est en forgeant` (100 exercises), `À toute épreuve` (30 challenges), `L’âme de
   Legend` (20 attempts), `Carton plein` (20 badges). Is one of them ironic, obscure or off?
2. **The nicknames of the famous voices** (`legend-epithets`). France's own where it has one. `Le Kid de Minneapolis` for Prince, `Le
   caméléon du rock` for David Bowie, `La marraine du punk` for Patti Smith, `L’Astre de l’Orient` for Umm Kulthum, `L’homme en noir`
   for Johnny Cash and `Le morse de l’amour` for Barry White are less sure than `Le King` and `La Môme`.
3. **A challenge's lines**: `Un défi dans l’aigu réussi` under a badge that is earned, `Réussis n’importe quel défi dans l’aigu` beside
   the lock.
4. **`Cette place te fait monter en {rung}`** for "On course to move up", and `Les 5 premières places avec des points font monter en
   {rung}.` The glossary asks for a place and not for a person, so that nobody gets a gender.
5. **`Ta voix jumelle : {singer}`** for "You share a range with {singer}", as part 1 wrote it.
6. **`Mélodie Legend réussie`**, `Celle-là est au classement.`, `Ton record passe devant celui de Founder.`: Merc's three lines after a take.
7. **`Le rythme s’installe : un de ces succès devrait tomber presque chaque semaine.`** for "The weekly rhythm: one of these should land
   most weeks."
8. **`Hors de cette édition`** over the singers that the map no longer has; the glossary has `Absent de cette édition`, which would have to
   agree with several of them.

## 3. For the glossary

- `la page Progrès`, `la page Compte`: a page's name stands bare after `la page`.
- `Hors de cette édition` beside `Absent de cette édition`.
- A challenge's kinds: `un défi de base`, `dans l’aigu`, `dans le grave`, `de vitesse`, `de justesse`, `de gammes`, `d’intervalles`,
  `d’harmonie`, `d’agilité`, `de tessiture`, `de nuances`, `de question-réponse`.
- `any` before a kind of thing: `n’importe quel défi de vitesse`.
- `Sans compte connecté` for "signed out" in a sentence; `Sans connexion` would be heard as "without a network".
- A run before eight, after ten: `avant 8 h`, `après 22 h`; `sur 5 jours différents`.

## 4. To look at on the screens

- `Terminer et voir le score` under the Legend's microphone; `Écouter la mélodie` beside `Écouter l’original` (244 px between them).
- `Notes réussies : 9 sur 10` in a row of the history at 320 px.
- The share sheet's two buttons; the badge names on their tiles (152 px, and 118 px on the shelf).
- The Legend's big title and the result's, which balance their rows.
