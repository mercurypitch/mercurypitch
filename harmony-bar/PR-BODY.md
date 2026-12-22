## Why

Harmony's bar holds two pills (how you sing, and the level) and "?" beside the room's name. At 390 px
wide that left the name 1.9 px short, so it read "Harmo…"; at 375 px it was 16.9 px short, at 360 px
31.9 and at 320 px 71.9. Under 360 px the other rooms' names lost letters as well.

## What changes

All in two stylesheets, for the bars of the nine singing exercises:

- The padding at the end of a room's name is only the soft shade behind it. It may now lie under the
  gap and the edge of the control after it, so the name has 12 px more.
- Where three controls share the bar (Harmony's alone), they stand 5 px apart and the name stands closer
  to Back.
- Two pills side by side are narrower, with a smaller arrow. On a phone under 390 px wide their arrows
  go, before a letter of the name does.
- Under 360 px wide every room's bar does the same with its one pill.

Every button is still 44 px high, and "?" still ends 12 px from the edge.

## What it looks like

Both store builds, before and after, at each width:

| Width | Harmony before | Harmony after | First note and Long note |
| --- | --- | --- | --- |
| 390 px | 1.9 px short | whole | the same to the pixel |
| 375 px | 16.9 px short | whole | the same to the pixel |
| 360 px | 31.9 px short | whole | the same to the pixel |
| 320 px | 71.9 px short | 1.9 px short | changed on purpose: no arrow |

With the longest level name, "Professional", every room with one pill keeps its whole name from 320 px
up. Harmony keeps its name from 360 px up in every pair but the widest, "Together" beside
"Professional", which is 17.9 px short at 390 px (59.9 px before).

## Proof

- The root: `pnpm check` exits 0 (no errors, the same 13 warnings as before), the metrics check passes,
  and so do the tests of the room kit, Harmony and the singing exercises.
- The app: `pnpm check` exits 0, and its 312 test files with 3,251 tests pass. Four of those tests are
  new: they hold the name's room under the control after it, the closer spacing beside three controls, and
  the widths at which the arrows go.
- The store's build passes its bundle check, and the bars above were measured in it, before and after.
