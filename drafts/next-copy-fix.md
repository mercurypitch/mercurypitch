# The next small copy fix (after both last Italian parts are on main): one pull request, English and all translations

## 1. Six lines that credit Voice Mirror on a phone, which has none

On a phone the voiceprint comes from the app's own welcome (`saveRangeVoiceprint`), on the website from Voice Mirror. "Voiceprint" is true of both. The same words on both, so no new code.
Files: `src/features/voice-constellation/voice-constellation.messages*.ts`, `src/features/progress/progress-record.messages*.ts` (voiceNoneText). The English transcript stands in
`voice-constellation-english.test.tsx`; check `grep -rn "Voice Mirror print\|saved Voice Mirror"` in tests and browser specs. The website's curtain (`constellation-curtain.restoring`) and the
gallery's text stay: they are the website's.

| Key | en | es | de | fr | it |
| --- | --- | --- | --- | --- | --- |
| emptyText | Your first voiceprint reveals your first personal twin. | Tu primera huella vocal descubre tu primera voz gemela. | Dein erster Stimmabdruck enthüllt deinen ersten Stimmzwilling. | Ta première empreinte vocale dévoile ta première voix⍽jumelle. | La tua prima impronta vocale svela la tua prima voce⍽gemella. |
| privacy (2nd sentence) | Your saved voiceprints, not a new guess, decide what is revealed. | Lo que se muestra lo deciden tus huellas vocales guardadas, no una nueva suposición. | Was enthüllt wird, entscheiden deine gespeicherten Stimmabdrücke, keine neue Vermutung. | Ce sont tes empreintes vocales qui décident de ce qui est dévoilé, pas une nouvelle⍽supposition. | A decidere che cosa si svela sono le tue impronte vocali, non una nuova⍽ipotesi. |
| hidden.unmatched | Revealed when a saved voiceprint matches. | Se descubre con una huella vocal guardada. | Wird enthüllt, wenn ein Stimmabdruck zu diesem Zwilling passt. | Se dévoile avec une empreinte⍽vocale. | Si svela con un’impronta⍽vocale. |
| matchStory.current | This is the match from your latest voiceprint. | Es la voz gemela de tu última huella vocal. | Das ist der Stimmzwilling zu deinem neuesten Stimmabdruck. | C’est la voix jumelle de ta dernière empreinte⍽vocale. | È la voce gemella della tua ultima impronta⍽vocale. |
| matchStory.past | This portrait remains revealed from an earlier voiceprint. | Este retrato sigue a la vista gracias a una huella vocal anterior. | Dieses Porträt bleibt enthüllt, weil ein früherer Stimmabdruck zu diesem Zwilling passte. | Ce portrait reste dévoilé grâce à une empreinte vocale⍽précédente. | Questo ritratto resta svelato grazie a un’impronta vocale⍽precedente. |
| voiceNoneText | A saved voiceprint can place measured range, accuracy, and steadiness beside practice history. | Una huella vocal guardada puede poner, junto a tu historial de práctica, el rango, la precisión y la estabilidad que ha medido. | Mit einem gespeicherten Stimmabdruck können hier Stimmumfang, Genauigkeit und Stabilität neben deinem Verlauf stehen. | Avec une empreinte vocale, ta tessiture, ta précision et ta stabilité peuvent s’afficher à côté de ton⍽historique. | Con un’impronta vocale, la tua estensione, la tua precisione e la tua stabilità possono comparire accanto alla tua⍽cronologia. |

Check before: a voiceprint from the welcome has a range alone (`summarize({ range, accuracy: null, steadiness: null })`), so `voiceNoneText` promises more than the welcome measures: say "can place your range, and with it accuracy and steadiness"? Look at what the tile shows then.

## 2. `progress-record.leagueZone.hold` on the lowest rung

`leagueZoneOf` answers `hold` where nobody can drop (Mercling: `relegateCount` 0). es `Zona de permanencia`?, de, fr, it `Zona salvezza` promise a safety from nothing. A case of its own ("Holding your rung")?

## 3. More, from Italian part 4 and the readers: add here
