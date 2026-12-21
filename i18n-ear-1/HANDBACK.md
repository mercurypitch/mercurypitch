# Hand-back: phase 4b, part 1, the Ear Lab's shell and drill kit (the English move)

STATE (21 Dec): IN PROGRESS. The sources, pins and walks are committed. Left:
three budgets to correct, the docs, the base and final builds, the gates and
the screenshots. This line goes once the work is done.

Branch `feat/native-v1-i18n-ear-1` in `/home/user/wt/i18n-ear-1`, rebased
onto origin/main 76c7ceab0 (Sing part 4) under the repository identity. Not
pushed. Everything named below as `logs/`, `tools/`, `bundles/` or `shots/`
is under `/tmp/claude-0/s/005646870485/scratchpad/i18n-ear-1/`.

## Commits, oldest first

| # | Commit | Subject |
| --- | --- | --- |
| 1 | 4dba666ea | test(ear-lab): Sweep the whole Ear Lab library for em dashes |
| 2 | f34c32134 | test(ear-lab): Pin the English of the drill shells, the kit and a lesson's set |
| 3 | 2baa05cbb | feat(i18n): Move a lesson's set's lines into messages, its counts in words inside them |
| 4 | b5cf01a10 | feat(i18n): Move the Ear Lab drill shells' and kit's English into messages |
| 5 | 0d9c84822 | test(ear-lab): Walk the drill shells, the kit and a lesson's set in the pseudo-language |

## What moved

Six messages modules, none with a catalog yet:

- `src/features/ear-lab/ear-stage.messages.ts` (`EAR_STAGE`, `i18n:ear-stage`)
- `src/features/ear-lab/threshold-drill.messages.ts` (`THRESHOLD_DRILL`, `i18n:ear-threshold-drill`)
- `src/features/ear-lab/identification-drill.messages.ts` (`IDENTIFICATION_DRILL`, `i18n:ear-identification-drill`)
- `src/features/ear-lab/ear-room.messages.ts` (`EAR_ROOM`, `i18n:ear-room`)
- `src/features/ear-lab/merc/lit/lit-chain.messages.ts` (`LIT_CHAIN`, `i18n:ear-lit-chain`)
- `src/lib/ear/subsets.messages.ts` (`EAR_SUBSETS`, `i18n:ear-subsets`)

Pins: `src/lib/ear/subsets-english.test.ts`,
`src/features/ear-lab/drill-shells-english.test.tsx`,
`src/features/ear-lab/ear-kit-english.test.tsx`.
Walks: `src/lib/ear/subsets-pseudo.test.ts`,
`src/features/ear-lab/drill-shells-pseudo.test.tsx`,
`src/features/ear-lab/ear-kit-pseudo.test.tsx`.
