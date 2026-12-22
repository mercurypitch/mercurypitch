## Why

On small phones some of the Ear Lab's answer keys could not be used, on the website as well as in the app.

- **Gravity's twelve keys stood in one row**, 17 to 21 px wide, on every phone narrower than about 384 px: the iPhone
  SE and mini (375 px) and most Android phones (360 px). A rule meant to break the row asked the width of the keys' own
  box, and a container query never styles the container itself.
- **Echo's and Span's keys ran off the screen** at 320 px, which is an iPhone with Display Zoom on, and on a small
  phone turned on its side. There Leap's names ran out of their keys too.
- **Legend's room lost pieces of itself** at 320 px: the calendar beside the closing line shrank, "Sign in" on a result
  was 14 px high, and "Back to the Legend" ran out of its button.

## What changes

| The narrowest key, in px | 320 wide | 360 wide | 375 wide | on its side, 667 x 375 |
| --- | --- | --- | --- | --- |
| Gravity | 17, now 68 | 20, now 44 | 21, now 46 | 18, now 71 |
| Echo, Span | off the screen, now 68 | 44 | 44 | off the screen, now 71 |
| Home, Bassline | 39, now 68 | 44 | 46 | 41, now 71 |
| Leap | 66 and five names cut, now 69 | 76 | 80 | 69 and two names cut, now 72 |

- The keys ask the console's width. Gravity's twelve stand in two rows of six from 360 px up. At 320 px, and on such a
  phone on its side, seven or eight keys stand in two rows of four and twelve in three.
- An interval's key grows where its name takes two lines ("Perfect 5th").
- A station's card on the bench says its count of drills in full, on a second line where one is too short ("The Field
  Book" at 375 px). At 320 px its icon stands over its name. In Spanish the plus stays with its number.
- On a phone on its side Merc's row keeps its height, so the first line of a longer sentence is no longer cut at the
  console's top.
- In Legend's room a result too long for the phone scrolls, a button alone in its row takes the whole row, and a note
  over the buttons starts where the ground is solid.

## How it was checked

